// npm test: generated audio is found by its text. The browser and scripts/generate-audio.ts
// must compute the same key, and files already committed must keep their names. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { audioFile, audioKey, normalizeForAudio } from "../src/lib/audio-key.ts";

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

test("keys are 16 hex characters and stable across releases", () => {
  assert.match(audioKey("anything"), /^[0-9a-f]{16}$/);
  // Changing the hash would orphan every committed file: update scripts and regenerate if this fails.
  assert.equal(audioKey("Mirëdita, qysh jeni?"), "b8a6edd0ce94d5cc");
  assert.equal(normalizeForAudio(" a  b "), "a b");
  assert.equal(audioFile(audioKey("x")), `/audio/tts/${audioKey("x")}.mp3`);
});
