// Generates the audio the app plays when there is no recorded native audio, with ElevenLabs v4 or Azure Speech:
//  - Albanian: every Quick Talk phrase (standard, Gheg and Prishtina, each fill-in option too) and every lesson word.
//  - Both: Quick Talk reply buttons (read to the person holding the phone).
//  - Turkish: Quick Talk phrases (dashboard card)
//    and every lesson word (the "Learn Turkish" course). Phones' own Turkish voices vary a lot
//    and some Androids have none until it is downloaded.
//  - Both: every form of every dictionary word (listening there is part of Premium). Listed apart in the index.
//
//   npm run audio:generate              (reads .env.local; only new texts)
//   npm run audio:generate -- --prune   (also deletes files no text uses any more)
//   npm run audio:generate -- --dry     (lists what it would generate, calls nothing)
//   npm run audio:generate -- --no-dictionary   (leaves out words only the dictionary uses)
//   npm run audio:generate -- --only=quick-talk,dictionary   (places: quick-talk, dictionary, lessons)
//   npm run audio:generate -- --lang=tr   (one language: sq or tr)
//   npm run audio:generate -- --gheg   (also texts that are only Gheg: since 2026-12-30 they get no new voices, the ones there stay)
//   npm run audio:generate -- --max-chars=500   (ElevenLabs bills by character: stop before this many)
//   npm run audio:generate -- --texts=list.json   (only these: [{"text":"Si jeni?","lang":"sq","variety":"standard"}]; reads no database)
//
// ELEVENLABS_LANGS says which languages ElevenLabs reads (default "tr,sq"; "tr" for Turkish only, "none" for neither);
// Azure reads the rest. Eleven v4 has no Albanian: it refuses the language code "sq", so Albanian is sent without one.
// v4 then guesses the language and mispronounces some short phrases. The owner chose it knowing that (2026-12-24).
// ELEVENLABS_IPA tells v4 how Albanian sounds: words are sent in phonetic spelling (src/lib/pronunciation/albanian.ts), which v4
// reads between slashes. "letters" (default, chosen by the owner by ear: only the words it says wrong, in letters it reads right), "light"
// (those words in IPA), "hard" (every difficult word), "words", "phrase" (whole sentences in one piece) or "off" (the text as it is written). Listen first with `npm run audio:try`, then choose.
// Some of these recordings were corrected by hand (scripts/audio-edited.json): this script lists them and leaves them alone.
// Voices: ELEVENLABS_VOICE (Albanian) and ELEVENLABS_VOICE_TR, both voice IDs. Needs ELEVENLABS_API_KEY.
// The Free plan is non-commercial: before Premium goes on sale, make all files again on a paid plan (README, "Licence").
//
// Needs NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SECRET_KEY (the texts) and, for Azure, TTS_API_KEY + TTS_REGION
// (an Azure "Speech" resource; the free F0 tier is plenty). Voices: TTS_VOICE (Albanian, default
// sq-AL-AnilaNeural; the other is sq-AL-IlirNeural) and TTS_VOICE_TR (default tr-TR-EmelNeural;
// the other is tr-TR-AhmetNeural).
// Writes public/audio/tts/<key>.mp3 (Azure), public/audio/tts/v4/<voice>/<key>.mp3 (ElevenLabs) and index.json; commit all.
// Point it at the production database to cover texts added there in the admin dashboard.

import { createClient } from "@supabase/supabase-js";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { audioKey, normalizeForAudio, type AudioIndex, type AudioLang } from "../src/lib/audio-key.ts";
import { sentenceBefore, toSpokenIpa, type IpaMode, type Variety } from "../src/lib/pronunciation/albanian.ts";
import { ALBANIAN_LETTERS, letterName } from "../src/lib/learn/guide-sounds.ts";

const args = new Set(process.argv.slice(2));
const dry = args.has("--dry");
const prune = args.has("--prune");
const noDictionary = args.has("--no-dictionary");
const option = (name: string) => [...args].find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

/** Where a text is heard, in the order the files are made. */
const PLACES = ["quick-talk", "dictionary", "lessons"] as const;
type Place = (typeof PLACES)[number];
const only = option("only")?.split(",") ?? [...PLACES];
const wrongPlace = only.find((p) => !(PLACES as readonly string[]).includes(p));
if (wrongPlace !== undefined) fail(`Unknown place "${wrongPlace}". Places: ${PLACES.join(", ")}.`);
const onlyLang = option("lang");
if (onlyLang !== undefined && onlyLang !== "sq" && onlyLang !== "tr") fail("--lang is sq or tr.");
const maxChars = Number(option("max-chars") ?? Infinity);
if (!(maxChars > 0)) fail("--max-chars needs a number above 0.");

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

const elevenKey = env("ELEVENLABS_API_KEY");
const elevenLangs = (env("ELEVENLABS_LANGS") || "tr,sq").split(",").map((l) => l.trim());
const wrongLang = elevenLangs.find((l) => !["sq", "tr", "none"].includes(l));
if (wrongLang !== undefined) fail(`ELEVENLABS_LANGS: "${wrongLang}" is not one of sq, tr, none.`);
/** "Sarah", one of the voices every account has (the Free plan can't use the Voice Library through the API). */
const SARAH = "EXAVITQu4vr4xnSDxMaL";
const elevenVoices: Record<AudioLang, string> = { sq: env("ELEVENLABS_VOICE") || SARAH, tr: env("ELEVENLABS_VOICE_TR") || SARAH };
for (const voice of Object.values(elevenVoices)) if (!/^\w+$/.test(voice)) fail(`"${voice}" is not an ElevenLabs voice ID.`);
const usesEleven = (lang: AudioLang) => elevenLangs.includes(lang);
const ipaMode = env("ELEVENLABS_IPA") || "letters";
if (!["off", "light", "letters", "hard", "words", "phrase"].includes(ipaMode)) fail(`ELEVENLABS_IPA: "${ipaMode}" is not one of off, light, letters, hard, words, phrase.`);

const textsFile = option("texts");
if (textsFile && prune) fail("--texts and --prune don't go together: --prune would delete every other sound.");
if (!textsFile && (!url || !secret)) fail("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY.");

const OUT = join(process.cwd(), "public", "audio", "tts");
const V4 = join(OUT, "v4");
/**
 * ElevenLabs recordings with one sound corrected by hand. Reading the text again would change the melody of the whole phrase, so
 * they are not made here. They are in "<voice>_<version>": phones keep sounds by URL and would go on playing the old one.
 */
const EDITED = join(process.cwd(), "scripts", "audio-edited.json");
const edited: Record<string, { text: string; version: number }> = existsSync(EDITED) ? JSON.parse(readFileSync(EDITED, "utf8")) : {};
const elevenFolder = (key: string, lang: AudioLang) => elevenVoices[lang] + (lang === "sq" && edited[key] ? `_${edited[key].version}` : "");
const elevenFile = (key: string, lang: AudioLang) => join(V4, elevenFolder(key, lang), `${key}.mp3`);
const fileFor = (key: string, lang: AudioLang) => (usesEleven(lang) ? elevenFile(key, lang) : join(OUT, `${key}.mp3`));
// Azure F0 allows 20 requests a minute: one every 3.2 s stays under it.
const PAUSE_MS = 3200;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// ---------------------------------------------------------------- Texts

const db = createClient(url || "http://localhost", secret || "none", { auth: { persistSession: false, autoRefreshToken: false } });

type Variant = { lang: string; dialect: string; text: string };
type PhraseRow = {
  slots: { sq: string; tr: string; sqKosovo?: string; sqGheg?: string }[] | null;
  expressions: { variants: Variant[] } | null;
  reply_buttons: { expressions: { variants: Variant[] } | null }[] | null;
};

/** `variety`: which Albanian it is, for the pronunciation. */
type Wanted = { text: string; lang: AudioLang; places: Set<Place>; variety: Variety };
const varietyOf = (dialect: string): Variety => (dialect === "gheg" || dialect === "prishtina" ? dialect : "standard");
/** Lessons in a dialect, by track. */
const TRACK_VARIETY: Record<string, Variety> = { "gheg-albanian": "gheg", "kosovo-speech": "prishtina" };

async function wantedTexts(): Promise<Map<string, Wanted>> {
  const wanted = new Map<string, Wanted>();
  const add = (t: string, lang: AudioLang, place: Place, variety: Variety = "standard") => {
    const text = normalizeForAudio(t);
    if (!text) return;
    const key = audioKey(text, lang);
    const known = wanted.get(key);
    if (known) {
      known.places.add(place);
      if (known.variety === "gheg") known.variety = variety; // also said in another kind of Albanian
    } else wanted.set(key, { text, lang, places: new Set([place]), variety });
  };
  const addVariant = (v: Variant, slots: PhraseRow["slots"]) => {
    if (v.lang !== "sq" && v.lang !== "tr") return;
    const lang = v.lang;
    // Prishtina and Gheg use the options as they are said there.
    const option = (s: NonNullable<PhraseRow["slots"]>[number]) =>
      (v.dialect === "prishtina" && s.sqKosovo) || (v.dialect === "gheg" && s.sqGheg) || s[lang];
    if (v.text.includes("{slot}")) for (const s of slots ?? []) add(v.text.replace("{slot}", option(s)), lang, "quick-talk", varietyOf(v.dialect));
    else add(v.text, lang, "quick-talk", varietyOf(v.dialect));
  };

  if (textsFile) {
    const list = JSON.parse(readFileSync(textsFile, "utf8")) as { text: string; lang: AudioLang; variety?: Variety; place?: Place }[];
    for (const { text, lang, variety, place } of list) add(text, lang, place ?? "quick-talk", variety);
    return wanted;
  }

  const phrases = await db.from("phrases").select("slots, expressions(variants(lang, dialect, text)), reply_buttons(expressions(variants(lang, dialect, text)))");
  if (phrases.error) fail(`Reading phrases failed: ${phrases.error.message}`);
  for (const p of phrases.data as unknown as PhraseRow[]) {
    for (const v of p.expressions?.variants ?? []) addVariant(v, p.slots);
    // Reply buttons: the other person taps one, the person holding the phone hears it in their own language.
    for (const r of p.reply_buttons ?? []) for (const v of r.expressions?.variants ?? []) addVariant(v, null);
  }

  // The database hands out at most 1000 rows at a time.
  for (let from = 0, more = true; more; from += 1000) {
    const items = await db.from("lesson_items").select("sq, tr, lessons(units(courses(slug)))").order("id").range(from, from + 999);
    if (items.error) fail(`Reading lesson words failed: ${items.error.message}`);
    for (const i of items.data as unknown as { sq: string; tr: string; lessons: { units: { courses: { slug: string } | null } | null } | null }[]) {
      add(i.sq, "sq", "lessons", TRACK_VARIETY[i.lessons?.units?.courses?.slug ?? ""]);
      add(i.tr, "tr", "lessons");
    }
    more = items.data.length === 1000;
  }

  // The letters of the alphabet lessons.
  for (const letter of ALBANIAN_LETTERS) add(letterName(letter), "sq", "lessons");

  // The "test the voice" button in Preferences.
  add("Mirëdita, qysh jeni?", "sq", "quick-talk", "prishtina");

  const words = await db.from("expressions").select("variants(lang, dialect, text)").like("category", "slang:%");
  if (words.error) fail(`Reading the dictionary failed: ${words.error.message}`);
  for (const w of words.data as { variants: Variant[] }[]) {
    for (const v of w.variants) if (v.lang === "sq" || v.lang === "tr") add(v.text, v.lang, "dictionary", varietyOf(v.dialect));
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

// ---------------------------------------------------------------- ElevenLabs

/** Thrown when the plan's characters are used up: what was made so far still goes into the index. */
class OutOfCredits extends Error {}

/** What ElevenLabs gets to read. */
function elevenText({ text, lang, variety }: Pick<Wanted, "text" | "lang" | "variety">): string {
  const spoken = spokenText(text);
  return lang === "sq" && ipaMode !== "off" ? toSpokenIpa(spoken, { variety, mode: ipaMode as IpaMode }) : spoken;
}

async function synthesizeEleven(wanted: Wanted): Promise<Buffer> {
  const { lang } = wanted;
  const before = lang === "sq" ? { previous_text: sentenceBefore(spokenText(wanted.text)) } : {};
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elevenVoices[lang]}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: { "xi-api-key": elevenKey, "Content-Type": "application/json" },
      // The seed keeps the voice alike from one short phrase to the next. v4 answers 400 to language_code "sq".
      body: JSON.stringify({ text: elevenText(wanted), model_id: "eleven_v4", seed: 7, ...before, ...(lang === "sq" ? {} : { language_code: lang }) }),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const answer = await res.text();
    if (answer.includes("quota_exceeded")) throw new OutOfCredits();
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      console.log(`  ElevenLabs answered ${res.status}, waiting ${3 * attempt} s…`);
      await sleep(3000 * attempt);
      continue;
    }
    throw new Error(`ElevenLabs answered ${res.status}: ${answer.slice(0, 300)}`);
  }
}

// ---------------------------------------------------------------- Run

const wanted = await wantedTexts();
mkdirSync(OUT, { recursive: true });

const rank = ({ places }: Wanted) => PLACES.findIndex((p) => places.has(p));
const onlyInDictionary = (key: string) => {
  const places = wanted.get(key)?.places;
  return places?.size === 1 && places.has("dictionary");
};
let missing = [...wanted]
  .filter(([, { lang, variety }]) => lang === "tr" || variety !== "gheg" || args.has("--gheg"))
  .filter(([, { lang }]) => !onlyLang || lang === onlyLang)
  .filter(([key, { lang, places }]) => !existsSync(fileFor(key, lang)) && only.some((p) => places.has(p as Place)) && !(noDictionary && onlyInDictionary(key)))
  .sort(([, a], [, b]) => rank(a) - rank(b));

// ElevenLabs bills what it reads aloud: keep within --max-chars.
let chars = 0;
missing = missing.filter(([, w]) => {
  if (!usesEleven(w.lang)) return true;
  const length = elevenText(w).length;
  if (chars + length > maxChars) return false;
  chars += length;
  return true;
});

const count = (lang: AudioLang, list: Iterable<[string, { lang: AudioLang }]>) => [...list].filter(([, v]) => v.lang === lang).length;
for (const lang of ["sq", "tr"] as const) {
  const have = [...wanted].filter(([key, w]) => w.lang === lang && existsSync(fileFor(key, lang))).length;
  const voice = usesEleven(lang) ? `ElevenLabs v4, ${elevenVoices[lang]}` : `Azure, ${voices[lang]}`;
  console.log(`${lang}: ${count(lang, wanted)} texts, ${have} already have audio, ${count(lang, missing)} to generate now (${voice}).`);
}
if (chars) console.log(`ElevenLabs characters needed: ${chars}.`);
if (dry) {
  for (const [, w] of missing) {
    const sent = usesEleven(w.lang) ? elevenText(w) : w.text;
    console.log(`  [${w.lang}] ${w.text}${sent !== w.text ? `   ${sent}` : ""}`);
  }
  process.exit(0);
}

const forEleven = missing.filter(([, w]) => usesEleven(w.lang));
const forAzure = missing.filter(([, w]) => !usesEleven(w.lang));
if (forEleven.length && !elevenKey) fail("Missing ELEVENLABS_API_KEY (or set ELEVENLABS_LANGS=none to use Azure).");
if (forAzure.length && (!ttsKey || !region)) fail("Missing TTS_API_KEY or TTS_REGION (e.g. francecentral).");

let done = 0;
const save = (key: string, { text, lang }: Wanted, audio: Buffer) => {
  mkdirSync(dirname(fileFor(key, lang)), { recursive: true });
  writeFileSync(fileFor(key, lang), audio);
  done++;
  console.log(`  ${done}/${missing.length}  [${lang}] ${text}`);
};

// Two at a time: the smaller ElevenLabs plans allow only a few requests at once.
let problem: string | undefined;
const queue = [...forEleven];
await Promise.all(
  [1, 2].map(async () => {
    for (let next = queue.shift(); next && !problem; next = queue.shift()) {
      const [key, w] = next;
      try {
        save(key, w, await synthesizeEleven(w));
      } catch (error) {
        problem = error instanceof OutOfCredits ? "The ElevenLabs plan has no characters left. The rest keeps the voice it has now." : (error as Error).message;
      }
    }
  }),
);

for (const [i, [key, w]] of forAzure.entries()) {
  if (i > 0) await sleep(PAUSE_MS);
  save(key, w, await synthesize(w.text, w.lang));
}

const keysIn = (folder: string) =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((f) => f.endsWith(".mp3"))
        .map((f) => f.slice(0, -4))
    : [];

if (prune) {
  for (const folder of [OUT, ...(existsSync(V4) ? readdirSync(V4).map((voice) => join(V4, voice)) : [])]) {
    for (const key of keysIn(folder)) {
      if (wanted.has(key)) continue;
      rmSync(join(folder, `${key}.mp3`));
      console.log(`  removed ${key}.mp3`);
    }
  }
}

// The index lists every file on disk, so the app knows what it can play without asking the network.
// Of the ElevenLabs files, only the ones of the voice each language has now (and the corrected one where there is one). Texts this
// database doesn't have (made from the live one, or from the starter content) stay as they were listed.
const INDEX = join(OUT, "index.json");
const before: AudioIndex = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, "utf8")) : {};
const v4: Record<string, string[]> = {};
for (const folder of existsSync(V4) ? readdirSync(V4) : []) {
  const mine = keysIn(join(V4, folder)).filter((key) => {
    const w = wanted.get(key);
    if (w) return usesEleven(w.lang) && elevenFolder(key, w.lang) === folder;
    if (!usesEleven("sq") || !usesEleven("tr")) return false;
    return edited[key] ? elevenFolder(key, "sq") === folder : !!before.v4?.[folder]?.includes(key);
  });
  if (mine.length) v4[folder] = mine.sort();
}
const files = [...new Set([...keysIn(OUT), ...Object.values(v4).flat()])].sort();
const dictionary = files.filter((key) => (wanted.has(key) ? onlyInDictionary(key) : before.dictionary?.includes(key)));
const inDictionary = new Set(dictionary);
const keys = files.filter((key) => !inDictionary.has(key));
writeFileSync(INDEX, JSON.stringify({ voices, keys, dictionary, v4 }) + "\n");
console.log(
  `Done: ${done} new, ${files.length} in public/audio/tts/index.json (${dictionary.length} only for the dictionary, ${Object.values(v4).flat().length} read by ElevenLabs).`,
);
if (problem) fail(problem);
