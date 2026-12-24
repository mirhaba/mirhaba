// Generated audio (Albanian and Turkish) is stored by text, not by database row: one file serves
// Quick Talk (every fill-in option too) and the lessons, and survives an admin re-saving a phrase.
// Shared by the browser (src/components/quick-talk/speak.ts) and scripts/generate-audio.ts,
// so it must stay synchronous and free of imports.

/** Folder in /public with the generated files and their index. */
export const TTS_DIR = "/audio/tts";
export const TTS_INDEX = `${TTS_DIR}/index.json`;

export type AudioLang = "sq" | "tr";

/** Same text, same key: Unicode-normalised, trimmed, inner spaces collapsed. Case and punctuation count (they change the voice). */
export function normalizeForAudio(text: string): string {
  return text.normalize("NFC").trim().replace(/\s+/g, " ");
}

/**
 * Two 32-bit FNV-1a hashes with different seeds: 16 hex characters, safe for file names.
 * Albanian hashes the bare text (the first files were made that way, keep their names);
 * Turkish adds a prefix, so a text that is the same in both languages gets two files.
 */
export function audioKey(text: string, lang: AudioLang = "sq"): string {
  const s = (lang === "tr" ? "tr\u0000" : "") + normalizeForAudio(text);
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x01000193) ^ (b >>> 13);
  }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}

/** How Quick Talk writes these words (the way people say them in Kosovo) and their standard spelling. */
const SPOKEN_FORMS: Record<string, string> = { jom: "jam", kom: "kam", "osht'": "është", boj: "bëj", bojmë: "bëjmë" };

/**
 * The same Albanian sentence in standard spelling: "Jom te dera." → "Jam te dera.". The generated voice
 * speaks standard Albanian anyway, so a file made for the standard spelling can stand in until the
 * spoken form has its own. Whole words only ("kompani" stays as it is).
 */
export function standardSpelling(text: string): string {
  return normalizeForAudio(text).replace(/\p{L}+['’]?/gu, (word) => {
    const standard = SPOKEN_FORMS[word.toLowerCase().replace("’", "'")];
    if (!standard) return word;
    return word[0] === word[0].toUpperCase() ? standard[0].toUpperCase() + standard.slice(1) : standard;
  });
}

/** Files that can say this text, best first: its own, then (Albanian) the one of the standard spelling. */
export const audioKeysFor = (text: string, lang: AudioLang = "sq") =>
  (lang === "sq" ? [text, standardSpelling(text)] : [text]).map((t) => audioKey(t, lang));

export const audioFile = (key: string) => `${TTS_DIR}/${key}.mp3`;

/** ElevenLabs v4 files have a folder per voice: another voice gets other URLs, so no phone keeps playing its saved copy of the old one. */
export const v4File = (voice: string, key: string) => `${TTS_DIR}/v4/${voice}/${key}.mp3`;

/** public/audio/tts/index.json. `keys` + `dictionary`: every text with a file. `v4`: the ones ElevenLabs reads, by voice. */
export type AudioIndex = { keys?: string[]; dictionary?: string[]; v4?: Record<string, string[]> };

/** The file to play for each key: the ElevenLabs one where it exists, otherwise the Azure one. (public/sw.js does the same.) */
export function audioUrls({ keys = [], dictionary = [], v4 = {} }: AudioIndex): Map<string, string> {
  const urls = new Map([...keys, ...dictionary].map((key) => [key, audioFile(key)]));
  for (const [voice, voiceKeys] of Object.entries(v4)) for (const key of voiceKeys) urls.set(key, v4File(voice, key));
  return urls;
}
