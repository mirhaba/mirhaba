// npm test: generated audio is found by its text. The browser and scripts/generate-audio.ts
// must compute the same key, and files already committed must keep their names. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { firstTracks } from "../src/content/lessons.ts";
import { firstCategories, firstReplies } from "../src/content/quick-talk.ts";
import { audioFile, audioKey, audioKeysFor, audioUrls, normalizeForAudio, standardSpelling, v4File, type AudioIndex } from "../src/lib/audio-key.ts";

const publicFile = (path: string) => new URL(`../public${path}`, import.meta.url);
const index: AudioIndex & { keys: string[] } = JSON.parse(readFileSync(publicFile("/audio/tts/index.json"), "utf8"));
const generated = new Set([...index.keys, ...(index.dictionary ?? [])]);

test("same text, same key; spacing and Unicode form don't matter", () => {
  assert.equal(audioKey("Mirëdita"), audioKey("  Mirëdita "));
  assert.equal(audioKey("Ku je  tash?"), audioKey("Ku je tash?"));
  // ë as one character vs e + combining diaeresis
  assert.equal(audioKey("Mirëdita"), audioKey("Mirëdita"));
});

test("different wording or punctuation gets its own file", () => {
  assert.notEqual(audioKey("Kati 3"), audioKey("Kati 4"));
  assert.notEqual(audioKey("Po"), audioKey("Po?"));
});

test("Turkish gets its own key, Albanian keys don't change", () => {
  assert.notEqual(audioKey("Taksi", "tr"), audioKey("Taksi", "sq"));
  assert.equal(audioKey("Taksi"), audioKey("Taksi", "sq"));
  assert.equal(audioKey(" Evet ", "tr"), audioKey("Evet", "tr"));
  assert.match(audioKey("Evet", "tr"), /^[0-9a-f]{16}$/);
});

test("spoken Kosovan forms find the file of the standard spelling, whole words only", () => {
  assert.equal(standardSpelling("Jom te dera."), "Jam te dera.");
  assert.equal(standardSpelling("Sa osht' qiraja?"), "Sa është qiraja?");
  assert.equal(standardSpelling("Sa osht’ qiraja?"), "Sa është qiraja?"); // typed on a phone: curly apostrophe
  assert.equal(standardSpelling("Çka me boj? Kom nevojë."), "Çka me bëj? Kam nevojë.");
  assert.equal(standardSpelling("Kompania e komshiut"), "Kompania e komshiut");
  assert.deepEqual(audioKeysFor("Jom te dera."), [audioKey("Jom te dera."), audioKey("Jam te dera.")]);
  assert.deepEqual(audioKeysFor("Jom", "tr"), [audioKey("Jom", "tr")]); // Turkish has no second spelling
});

// The texts of December 2026 (src/content/more) get their voices with `npm run audio:generate`; until then Admin → System check lists them.
test("every phrase, reply button and lesson word of the first starter content can be heard", () => {
  const silent: string[] = [];
  const hear = (text: string, lang: "sq" | "tr") => {
    if (!audioKeysFor(text, lang).some((key) => generated.has(key))) silent.push(`${lang}: ${text}`);
  };
  for (const { phrases } of firstCategories)
    for (const p of phrases)
      for (const option of p.slot ?? [{ sq: "", tr: "", sqKosovo: undefined }]) {
        hear(p.sq.replace("{slot}", option.sq), "sq");
        hear((p.sqKosovo ?? p.sq).replace("{slot}", option.sqKosovo ?? option.sq), "sq");
        hear(p.tr.replace("{slot}", option.tr), "tr");
      }
  // The answer is read in the language of the person holding the phone.
  for (const reply of Object.values(firstReplies)) {
    hear(reply.tr, "tr");
    hear(reply.sq, "sq");
    hear(reply.sqKosovo ?? reply.sq, "sq");
  }
  for (const track of firstTracks) for (const unit of track.units) for (const lesson of unit.lessons) for (const item of lesson.items) hear(item.sq, "sq");
  assert.deepEqual(silent, []);
});

test("every file in the index exists", () => {
  assert.ok(generated.size > 300);
  for (const url of audioUrls(index).values()) assert.ok(existsSync(publicFile(url)), url);
  // Every ElevenLabs file is also in one of the two lists, or the app would not know when to download it.
  for (const key of Object.values(index.v4 ?? {}).flat()) assert.ok(generated.has(key), key);
  // Never in both lists: "keys" are downloaded for offline use, "dictionary" is not.
  assert.equal(generated.size, index.keys.length + (index.dictionary?.length ?? 0));
});

test("the ElevenLabs file is played where there is one, the Azure file otherwise", () => {
  const [a, b, c] = ["a", "b", "c"].map((t) => audioKey(t, "tr"));
  const urls = audioUrls({ keys: [a, b], dictionary: [c], v4: { voice1: [b, c] } });
  assert.deepEqual([...urls], [[a, audioFile(a)], [b, v4File("voice1", b)], [c, v4File("voice1", c)]]);
  assert.equal(v4File("voice1", b), `/audio/tts/v4/voice1/${b}.mp3`);
  assert.equal(audioUrls({}).size, 0);
});

test("keys are 16 hex characters and stable across releases", () => {
  assert.match(audioKey("anything"), /^[0-9a-f]{16}$/);
  // Changing the hash would orphan every committed file: update scripts and regenerate if this fails.
  assert.equal(audioKey("Mirëdita, qysh jeni?"), "b8a6edd0ce94d5cc");
  assert.equal(normalizeForAudio(" a  b "), "a b");
  assert.equal(audioFile(audioKey("x")), `/audio/tts/${audioKey("x")}.mp3`);
});
