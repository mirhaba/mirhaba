// npm test: generated audio is found by its text. The browser and scripts/generate-audio.ts
// must compute the same key, and files already committed must keep their names. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { tracks } from "../src/content/lessons.ts";
import { categories, replies } from "../src/content/quick-talk.ts";
import { audioFile, audioKey, audioKeysFor, normalizeForAudio, standardSpelling } from "../src/lib/audio-key.ts";

const publicFile = (path: string) => new URL(`../public${path}`, import.meta.url);
const index: { keys: string[]; dictionary?: string[] } = JSON.parse(readFileSync(publicFile("/audio/tts/index.json"), "utf8"));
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

test("every phrase, reply button and lesson word of the starter content can be heard", () => {
  const silent: string[] = [];
  const hear = (text: string, lang: "sq" | "tr") => {
    if (!audioKeysFor(text, lang).some((key) => generated.has(key))) silent.push(`${lang}: ${text}`);
  };
  for (const { phrases } of categories)
    for (const p of phrases)
      for (const option of p.slot ?? [{ sq: "", tr: "", sqKosovo: undefined }]) {
        hear(p.sq.replace("{slot}", option.sq), "sq");
        hear((p.sqKosovo ?? p.sq).replace("{slot}", option.sqKosovo ?? option.sq), "sq");
        hear(p.tr.replace("{slot}", option.tr), "tr");
      }
  for (const reply of Object.values(replies)) hear(reply.tr, "tr"); // the Turkish speaker hears the answer
  for (const track of tracks) for (const unit of track.units) for (const lesson of unit.lessons) for (const item of lesson.items) hear(item.sq, "sq");
  assert.deepEqual(silent, []);
});

test("every file in the index exists", () => {
  assert.ok(generated.size > 300);
  for (const key of generated) assert.ok(existsSync(publicFile(audioFile(key))), key);
  // Never in both lists: "keys" are downloaded for offline use, "dictionary" is not.
  assert.equal(generated.size, index.keys.length + (index.dictionary?.length ?? 0));
});

test("keys are 16 hex characters and stable across releases", () => {
  assert.match(audioKey("anything"), /^[0-9a-f]{16}$/);
  // Changing the hash would orphan every committed file: update scripts and regenerate if this fails.
  assert.equal(audioKey("Mirëdita, qysh jeni?"), "b8a6edd0ce94d5cc");
  assert.equal(normalizeForAudio(" a  b "), "a b");
  assert.equal(audioFile(audioKey("x")), `/audio/tts/${audioKey("x")}.mp3`);
});
