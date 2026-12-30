// Locks sounds the owner has listened to and approved: src/lib/audio-approved.json keeps a fingerprint of each file, and
// tests/audio-approved.test.ts fails as soon as one of them changes, disappears or is replaced on the site.
//
//   npm run audio:approve -- list.json      list: [{ "text": "Mirëdita" }, …], only after the owner has said they are right

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { audioKey, audioUrls } from "../src/lib/audio-key.ts";

const FILE = "src/lib/audio-approved.json";
const list = JSON.parse(readFileSync(process.argv[2], "utf8")) as { text: string }[];
const urls = audioUrls(JSON.parse(readFileSync("public/audio/tts/index.json", "utf8")));
const approved = new Map(Object.entries(JSON.parse(readFileSync(FILE, "utf8")) as Record<string, string>));
for (const { text } of list) {
  const url = urls.get(audioKey(text));
  if (!url) throw new Error(`No sound for "${text}"`);
  approved.set(audioKey(text), createHash("sha1").update(readFileSync(`public${url}`)).digest("hex"));
}
writeFileSync(FILE, `${JSON.stringify(Object.fromEntries([...approved].sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)}\n`);
console.log(`${list.length} approved now, ${approved.size} in all.`);
