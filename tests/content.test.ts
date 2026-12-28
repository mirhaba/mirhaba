// npm test: the built-in content fits the database and the lesson player. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { grammarTracks, tracks } from "../src/content/lessons.ts";
import { categories, replies } from "../src/content/quick-talk.ts";
import { slang } from "../src/content/slang.ts";
import { sources } from "../src/content/sources.ts";
import { UNDERSTAND_ONLY } from "../src/content/more/words.ts";
import { boldParts, parseGuide } from "../src/lib/learn/guide.ts";
import { onlyCourse, tracksFor } from "../src/lib/learn/course.ts";

const units = tracks.flatMap((t) => t.units);
const lessons = units.flatMap((u) => u.lessons);
const items = lessons.flatMap((l) => l.items);
const phrases = categories.flatMap((c) => c.phrases);
const twice = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
const isId = /^[a-z0-9-]{1,80}$/;

test("ids are unique and allowed in the database", () => {
  for (const ids of [tracks.map((t) => t.slug), units.map((u) => u.slug), lessons.map((l) => l.slug), items.map((i) => i.id), slang.map((w) => w.slug), phrases.map((p) => p.id), categories.map((c) => c.slug)]) {
    assert.deepEqual(twice(ids), []);
    assert.deepEqual(ids.filter((id) => !isId.test(id)), []);
  }
  // Addresses of the site and the admin themselves.
  for (const taken of ["new", "review", "sources"]) assert.ok(![...lessons, ...slang].some((x) => x.slug === taken), taken);
});

test("texts are there in both languages and short enough for the database", () => {
  for (const i of items) {
    assert.ok(i.sq.trim() === i.sq && i.tr.trim() === i.tr && i.sq && i.tr, i.id);
    for (const text of [i.sq, i.tr, i.note?.tr ?? "", i.note?.sq ?? ""]) assert.ok(text.length <= 300, i.id);
  }
  for (const l of lessons) {
    assert.ok(l.items.length >= 4, l.slug);
    assert.ok(l.title.tr && l.title.sq && l.situation.tr && l.situation.sq, l.slug);
    if (l.guide) assert.ok(l.guide.tr && l.guide.sq && l.guide.tr.length <= 6000 && l.guide.sq.length <= 6000, l.slug);
  }
  for (const w of slang) {
    assert.ok(w.tr && w.sqStandard && w.meaning.tr && w.meaning.sq && w.sources.length && w.sources.every((s) => s in sources), w.slug);
    for (const text of [w.tr, w.sqStandard, w.sqKosovo ?? "", w.sqGheg ?? "", w.term.text]) assert.ok(text.length <= 200, w.slug);
  }
  for (const p of phrases) for (const r of p.replies ?? []) assert.ok(replies[r], `${p.id}: ${r}`);
});

test("Turkish letters never slip into Albanian texts, nor Albanian ones into Turkish", () => {
  const albanian = [...items.map((i) => i.sq), ...phrases.flatMap((p) => [p.sq, p.sqGheg, p.sqKosovo]), ...slang.flatMap((w) => [w.sqStandard, w.sqKosovo, w.sqGheg, w.meaning.sq.replace(/"[^"]*"/g, ""), w.example?.sq])];
  for (const text of albanian) assert.doesNotMatch(text ?? "", /[ğışöüİ]/, text);
  const turkish = [...items.map((i) => i.tr), ...phrases.map((p) => p.tr), ...slang.map((w) => w.example?.tr)];
  for (const text of turkish) assert.doesNotMatch(text ?? "", /ë/, text);
});

test("the alphabet lessons teach every letter once", () => {
  const letters = (prefix: string, count: number) =>
    lessons.filter((l) => new RegExp(`^${prefix}-letters-\\d$`).test(l.slug)).flatMap((l) => l.items.map((i) => /^Shkronja: (\S+)/.exec(i.note?.sq ?? "")?.[1])).slice(0, count + 1);
  assert.equal(letters("sq", 36).join(" "), "A B C Ç D Dh E Ë F G Gj H I J K L Ll M N Nj O P Q R Rr S Sh T Th U V X Xh Y Z Zh");
  assert.equal(letters("tr", 29).join(" "), "A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z");
});

test("grammar pages: every table is complete, and both languages show the same tables", () => {
  for (const lesson of grammarTracks.flatMap((t) => t.units.flatMap((u) => u.lessons))) {
    assert.ok(lesson.guide, lesson.slug);
    for (const [lang, text] of Object.entries(lesson.guide)) {
      const blocks = parseGuide(text);
      assert.ok(blocks.length, `${lesson.slug} ${lang}`);
      for (const b of blocks) {
        if (b.kind === "table") {
          assert.ok(b.rows.length, `${lesson.slug} ${lang}`);
          for (const row of b.rows) assert.equal(row.length, b.head.length, `${lesson.slug} ${lang}: ${row.join(" | ")}`);
        }
        if (b.kind === "examples") for (const e of b.items) assert.ok(e.meaning, `${lesson.slug} ${lang}: ${e.text}`);
      }
      assert.equal((text.match(/\*\*/g) ?? []).length % 2, 0, `${lesson.slug} ${lang}: ** left open`);
    }
  }
});

test("marks of a grammar page", () => {
  assert.deepEqual(parseGuide("Intro **a**\n\n## Head\n| x | y |\n| 1 | |\n- one\n- two\n> Jam mirë. = İyiyim.\n! tip\r\n<b>no html</b>"), [
    { kind: "text", text: "Intro **a**" },
    { kind: "heading", text: "Head" },
    { kind: "table", head: ["x", "y"], rows: [["1", ""]] },
    { kind: "list", items: ["one", "two"] },
    { kind: "examples", items: [{ text: "Jam mirë.", meaning: "İyiyim." }] },
    { kind: "tip", text: "tip" },
    { kind: "text", text: "<b>no html</b>" },
  ]);
  assert.deepEqual(boldParts("puno**jmë** x"), [["puno", false], ["jmë", true], [" x", false]]);
});

test("each course has its own grammar, and dialects only belong to Albanian", () => {
  const slugs = (course: "sq" | "tr") => tracksFor(tracks, course).map((t) => t.slug);
  assert.equal(slugs("sq")[0], "albanian-grammar");
  assert.equal(slugs("tr")[0], "turkish-grammar");
  assert.ok(!slugs("sq").includes("turkish-grammar"));
  for (const slug of ["albanian-grammar", "gheg-albanian", "kosovo-speech"]) assert.ok(!slugs("tr").includes(slug), slug);
  assert.equal(onlyCourse(tracks.find((t) => t.slug === "daily-life")!), undefined);
});

test("words marked as only for understanding exist", () => {
  const slugs = new Set(slang.map((w) => w.slug));
  for (const slug of UNDERSTAND_ONLY) assert.ok(slugs.has(slug), slug);
});
