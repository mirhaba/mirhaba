// Generates the Albanian audio the app plays when a phrase has no recorded native audio:
// every Quick Talk phrase (each fill-in option too) and every lesson word, with Azure Speech.
//
//   npm run audio:generate              (reads .env.local; only new texts)
//   npm run audio:generate -- --prune   (also deletes files no text uses any more)
//   npm run audio:generate -- --dry     (lists what it would generate, calls nothing)
//
// Needs NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY (the texts) and TTS_API_KEY + TTS_REGION
// (an Azure "Speech" resource; the free F0 tier is plenty). TTS_VOICE picks the voice
// (default sq-AL-AnilaNeural; the other Albanian one is sq-AL-IlirNeural).
// Writes public/audio/tts/<key>.mp3 and public/audio/tts/index.json; commit both.
// Point it at the production database to cover texts added there in the admin dashboard.

import { createClient } from "@supabase/supabase-js";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { audioKey, normalizeForAudio } from "../src/lib/audio-key.ts";

const args = new Set(process.argv.slice(2));
const dry = args.has("--dry");
const prune = args.has("--prune");

const env = (name: string) => (process.env[name] ?? "").trim().replace(/^["']|["']$/g, "");
const url = env("NEXT_PUBLIC_SUPABASE_URL");
const secret = env("SUPABASE_SECRET_KEY");
const ttsKey = env("TTS_API_KEY");
const region = env("TTS_REGION").toLowerCase().replace(/\s+/g, "");
const voice = env("TTS_VOICE") || "sq-AL-AnilaNeural";

if (!url || !secret) fail("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY.");
if (!dry && (!ttsKey || !region)) fail("Missing TTS_API_KEY or TTS_REGION (e.g. francecentral).");

const OUT = join(process.cwd(), "public", "audio", "tts");
// Azure F0 allows 20 requests a minute: one every 3.2 s stays under it.
const PAUSE_MS = 3200;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// ---------------------------------------------------------------- Texts

const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

type PhraseRow = { slots: { sq: string }[] | null; expressions: { variants: { lang: string; text: string }[] } | null };

async function albanianTexts(): Promise<string[]> {
  const texts = new Set<string>();
  const add = (t: string) => {
    const n = normalizeForAudio(t);
    if (n) texts.add(n);
  };

  const phrases = await db.from("phrases").select("slots, expressions(variants(lang, text))");
  if (phrases.error) fail(`Reading phrases failed: ${phrases.error.message}`);
  for (const p of phrases.data as unknown as PhraseRow[]) {
    for (const v of p.expressions?.variants ?? []) {
      if (v.lang !== "sq") continue;
      if (v.text.includes("{slot}")) for (const s of p.slots ?? []) add(v.text.replace("{slot}", s.sq));
      else add(v.text);
    }
  }

  const items = await db.from("lesson_items").select("sq");
  if (items.error) fail(`Reading lesson words failed: ${items.error.message}`);
  for (const i of items.data) add(i.sq);

  // The "test the voice" button in Preferences.
  add("Mirëdita, qysh jeni?");
  return [...texts];
}

// ---------------------------------------------------------------- Azure

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function synthesize(text: string): Promise<Buffer> {
  const ssml = `<speak version="1.0" xml:lang="sq-AL"><voice name="${voice}">${xml(text)}</voice></speak>`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": ttsKey,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        "User-Agent": "mirhaba-audio-script",
      },
      body: ssml,
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      const wait = Number(res.headers.get("retry-after")) * 1000 || 15_000 * attempt;
      console.log(`  Azure answered ${res.status}, waiting ${Math.round(wait / 1000)} s…`);
      await sleep(wait);
      continue;
    }
    if (res.status === 401) fail("Azure refused the key (401). Check TTS_API_KEY and that TTS_REGION is the resource's region.");
    fail(`Azure answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}

// ---------------------------------------------------------------- Run

const texts = await albanianTexts();
mkdirSync(OUT, { recursive: true });
const wanted = new Map(texts.map((t) => [audioKey(t), t]));
const missing = [...wanted].filter(([key]) => !existsSync(join(OUT, `${key}.mp3`)));

console.log(`${wanted.size} Albanian texts, ${wanted.size - missing.length} already have audio, ${missing.length} to generate (voice ${voice}).`);
if (dry) {
  for (const [, text] of missing) console.log(`  ${text}`);
  process.exit(0);
}

let done = 0;
for (const [key, text] of missing) {
  if (done > 0) await sleep(PAUSE_MS);
  writeFileSync(join(OUT, `${key}.mp3`), await synthesize(text));
  done++;
  console.log(`  ${done}/${missing.length}  ${text}`);
}

if (prune) {
  for (const file of readdirSync(OUT)) {
    if (file.endsWith(".mp3") && !wanted.has(file.slice(0, -4))) {
      rmSync(join(OUT, file));
      console.log(`  removed ${file}`);
    }
  }
}

// The index lists every file on disk, so the app knows what it can play without asking the network.
const keys = readdirSync(OUT)
  .filter((f) => f.endsWith(".mp3"))
  .map((f) => f.slice(0, -4))
  .sort();
writeFileSync(join(OUT, "index.json"), JSON.stringify({ voice, keys }) + "\n");
console.log(`Done: ${done} new, ${keys.length} in public/audio/tts/index.json.`);
