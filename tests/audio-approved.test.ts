// The owner listened to every one of these sounds (scripts/approve-audio.ts). The website must play exactly those files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { audioUrls } from "../src/lib/audio-key.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url));

test("every approved sound is on the website, and is the file the owner heard", () => {
  const approved = Object.entries(JSON.parse(read("src/lib/audio-approved.json").toString()) as Record<string, string>);
  const urls = audioUrls(JSON.parse(read("public/audio/tts/index.json").toString()));
  assert.ok(approved.length >= 1355);
  const changed = approved.filter(([key, fingerprint]) => {
    const url = urls.get(key);
    return !url || createHash("sha1").update(read(`public${url}`)).digest("hex") !== fingerprint;
  });
  assert.deepEqual(changed, []);
});
