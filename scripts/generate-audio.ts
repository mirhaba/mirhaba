// Generates the audio the app plays when there is no recorded native audio, with Azure Speech:
//  - Albanian: every Quick Talk phrase (standard and Kosovar, each fill-in option too) and every lesson word.
//  - Turkish: Quick Talk reply buttons (read to the Turkish user), phrases (dashboard card)
//    and every lesson word (the "Learn Turkish" course). Phones' own Turkish voices vary a lot
//    and some Androids have none until it is downloaded.
//  - Both: every form of every dictionary word (listening there is part of Premium). Listed apart in the
//    index, so phones don't download them in advance for offline use.
//
//   npm run audio:generate              (reads .env.local; only new texts)
//   npm run audio:generate -- --prune   (also deletes files no text uses any more)
//   npm run audio:generate -- --dry     (lists what it would generate, calls nothing)
//   npm run audio:generate -- --no-dictionary   (leaves out words only the dictionary uses)
//
// Needs NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY (the texts) and TTS_API_KEY + TTS_REGION
// (an Azure "Speech" resource; the free F0 tier is plenty). Voices: TTS_VOICE (Albanian, default
// sq-AL-AnilaNeural; the other is sq-AL-IlirNeural) and TTS_VOICE_TR (default tr-TR-EmelNeural;
// the other is tr-TR-AhmetNeural).
// Writes public/audio/tts/<key>.mp3 and public/audio/tts/index.json; commit both.
// Point it at the production database to cover texts added there in the admin dashboard.

import { createClient } from "@supabase/supabase-js";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { audioKey, normalizeForAudio, type AudioLang } from "../src/lib/audio-key.ts";

const args = new Set(process.argv.slice(2));
const dry = args.has("--dry");
const prune = args.has("--prune");
const noDictionary = args.has("--no-dictionary");

const env = (name: string) => (process.env[name] ?? "").trim().replace(/^["']|["']$/g, "");
const url = env("NEXT_PUBLIC_SUPABASE_URL");
const secret = env("SUPABASE_SECRET_KEY");
const ttsKey = env("TTS_API_KEY");
const region = env("TTS_REGION").toLowerCase().replace(/\s+/g, "");
const voices: Record<AudioLang, string> = {
  sq: env("TTS_VOICE") || "sq-AL-AnilaNeural",
  tr: env("TTS_VOICE_TR") || "tr-TR-EmelNeural",
};
const xmlLang: Record<AudioLang, string> = { sq: "sq-AL", tr: "tr-TR" };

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

type Variant = { lang: string; dialect: string; text: string };
type PhraseRow = {
  slots: { sq: string; tr: string; sqKosovo?: string }[] | null;
  expressions: { variants: Variant[] } | null;
  reply_buttons: { expressions: { variants: Variant[] } | null }[] | null;
};

type Wanted = { text: string; lang: AudioLang; dictionary: boolean };

async function wantedTexts(): Promise<Map<string, Wanted>> {
  const wanted = new Map<string, Wanted>();
  /** `dictionary`: only used there. A text that is also a phrase or a lesson word counts as one of those. */
  const add = (t: string, lang: AudioLang, dictionary = false) => {
    const text = normalizeForAudio(t);
    const key = audioKey(text, lang);
    if (text && !(dictionary && wanted.has(key))) wanted.set(key, { text, lang, dictionary });
  };
  const addVariant = (v: Variant, slots: PhraseRow["slots"]) => {
    if (v.lang !== "sq" && v.lang !== "tr") return;
    const lang = v.lang;
    // Kosovar Albanian (dialect "gheg") uses the options as they are said in Kosovo.
    const option = (s: NonNullable<PhraseRow["slots"]>[number]) => (v.dialect === "gheg" && s.sqKosovo) || s[lang];
    if (v.text.includes("{slot}")) for (const s of slots ?? []) add(v.text.replace("{slot}", option(s)), lang);
    else add(v.text, lang);
  };

  const phrases = await db.from("phrases").select("slots, expressions(variants(lang, dialect, text)), reply_buttons(expressions(variants(lang, dialect, text)))");
  if (phrases.error) fail(`Reading phrases failed: ${phrases.error.message}`);
  for (const p of phrases.data as unknown as PhraseRow[]) {
    for (const v of p.expressions?.variants ?? []) addVariant(v, p.slots);
    // Reply buttons: the Kosovan taps one, the Turkish user hears it in Turkish.
    for (const r of p.reply_buttons ?? []) for (const v of r.expressions?.variants ?? []) if (v.lang === "tr") add(v.text, "tr");
  }

  const items = await db.from("lesson_items").select("sq, tr");
  if (items.error) fail(`Reading lesson words failed: ${items.error.message}`);
  for (const i of items.data) {
    add(i.sq, "sq");
    add(i.tr, "tr");
  }

  // The "test the voice" button in Preferences.
  add("Mirëdita, qysh jeni?", "sq");

  const words = await db.from("expressions").select("variants(lang, dialect, text)").like("category", "slang:%");
  if (words.error) fail(`Reading the dictionary failed: ${words.error.message}`);
  for (const w of words.data as { variants: Variant[] }[]) {
    for (const v of w.variants) if (v.lang === "sq" || v.lang === "tr") add(v.text, v.lang, true);
  }
  return wanted;
}

// ---------------------------------------------------------------- Azure

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** What the voice says: notes in brackets are for reading, not for hearing ("bir (1)" → "bir"); "A / B" → "A, B". */
function spokenText(text: string): string {
  return (
    text
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/([?!.])?\s+\/\s+/g, (_, end: string | undefined) => (end ? `${end} ` : ", "))
      .trim() || text
  );
}

async function synthesize(text: string, lang: AudioLang): Promise<Buffer> {
  const ssml = `<speak version="1.0" xml:lang="${xmlLang[lang]}"><voice name="${voices[lang]}">${xml(spokenText(text))}</voice></speak>`;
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

const wanted = await wantedTexts();
mkdirSync(OUT, { recursive: true });
const missing = [...wanted].filter(([key, { dictionary }]) => !existsSync(join(OUT, `${key}.mp3`)) && !(noDictionary && dictionary));

const count = (lang: AudioLang, list: Iterable<[string, { lang: AudioLang }]>) => [...list].filter(([, v]) => v.lang === lang).length;
for (const lang of ["sq", "tr"] as const) {
  const total = count(lang, wanted);
  const todo = count(lang, missing);
  console.log(`${lang}: ${total} texts, ${total - todo} already have audio, ${todo} to generate (voice ${voices[lang]}).`);
}
if (dry) {
  for (const [, { text, lang }] of missing) console.log(`  [${lang}] ${text}`);
  process.exit(0);
}

let done = 0;
for (const [key, { text, lang }] of missing) {
  if (done > 0) await sleep(PAUSE_MS);
  writeFileSync(join(OUT, `${key}.mp3`), await synthesize(text, lang));
  done++;
  console.log(`  ${done}/${missing.length}  [${lang}] ${text}`);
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
const files = readdirSync(OUT)
  .filter((f) => f.endsWith(".mp3"))
  .map((f) => f.slice(0, -4))
  .sort();
const dictionary = files.filter((key) => wanted.get(key)?.dictionary);
const keys = files.filter((key) => !wanted.get(key)?.dictionary);
writeFileSync(join(OUT, "index.json"), JSON.stringify({ voices, keys, dictionary }) + "\n");
console.log(`Done: ${done} new, ${files.length} in public/audio/tts/index.json (${dictionary.length} only for the dictionary).`);
