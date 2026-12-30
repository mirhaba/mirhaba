// npm test: Nana's house, the page for Gheg. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tracks } from "../src/content/lessons.ts";
import { categories, replies } from "../src/content/quick-talk.ts";
import { slang } from "../src/content/slang.ts";
import { outsideHouse, HOUSE_TRACK } from "../src/lib/learn/course.ts";
import { compare, GAME_ROUND, gamePairs, gameRound, lessonsByRoom, mirrorSentences, ROOMS } from "../src/lib/learn/house.ts";
import { sanitizePreferences } from "../src/lib/preferences-schema.ts";

const track = tracks.find((t) => t.slug === HOUSE_TRACK)!;
const messages = Object.fromEntries(["tr", "sq"].map((l) => [l, JSON.parse(readFileSync(new URL(`../messages/${l}.json`, import.meta.url), "utf8"))]));

test("every Gheg lesson has exactly one room, and none is left in the normal list", () => {
  const rooms = lessonsByRoom(track);
  const inRooms = Object.values(rooms).flat().map((l) => l.slug);
  assert.deepEqual([...inRooms].sort(), track.units.flatMap((u) => u.lessons.map((l) => l.slug)).sort());
  for (const [room, lessons] of Object.entries(rooms)) assert.ok(lessons.length, room);
  assert.ok(!outsideHouse(tracks).some((t) => t.slug === HOUSE_TRACK));
  assert.deepEqual(Object.values(lessonsByRoom(undefined)).flat(), []);
});

test("the mirror shows one rule per sentence and marks what changes", () => {
  const sentences = mirrorSentences({ categories, replies });
  assert.ok(sentences.length >= 5, String(sentences.length));
  for (const s of sentences) {
    const [standard, gheg] = compare(s.standard, s.gheg);
    assert.equal(standard.map((w) => w.text).join(" "), s.standard);
    assert.ok(standard.some((w) => w.changed) && gheg.some((w) => w.changed), s.standard);
    for (const lang of ["tr", "sq"]) assert.ok(messages[lang].house.rules[s.rule], `${lang} ${s.rule}`);
  }
  assert.deepEqual(compare("Ku është banka?", "Ku asht banka?")[1].map((w) => w.changed), [false, true, false]);
  assert.deepEqual(mirrorSentences({ categories: [], replies: {} }), []);
});

test("the game asks different words and never two that are the same", () => {
  const pairs = gamePairs(slang);
  assert.ok(pairs.length >= 20, String(pairs.length));
  for (const p of pairs) assert.notEqual(p.gheg, p.standard);
  const round = gameRound(pairs);
  assert.equal(round.length, GAME_ROUND);
  assert.equal(new Set(round.map((q) => q.gheg)).size, GAME_ROUND);
});

test("Gheg is no everyday choice any more: whoever had it sees the standard text", () => {
  assert.equal(sanitizePreferences({ albanian: "gheg" }).albanian, "standard");
  assert.equal(sanitizePreferences({ albanian: "kosovan" }).albanian, "kosovan");
  for (const lang of ["tr", "sq"]) for (const room of ROOMS) assert.ok(messages[lang].house.rooms[room], `${lang} ${room}`);
});
