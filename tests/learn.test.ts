// npm test: how lessons are built and answers are checked, and how progress merges. No network, no browser.

import { test } from "node:test";
import assert from "node:assert/strict";
import { tracks } from "../src/content/lessons.ts";
import { buildLesson, buildReview, checkOrder, checkTyped, matchOrder, retryOf, type Exercise } from "../src/lib/learn/engine.ts";
import { onlyCourse } from "../src/lib/learn/course.ts";
import { emptySnapshot, learnedSince, mergeSnapshots, sessionsPerDay, type Snapshot } from "../src/lib/learn/merge.ts";

type Item = { id: string; sq: string; tr: string };
const mirrored = (items: Item[]) => items.map((i) => ({ id: `tr:${i.id}`, sq: i.tr, tr: i.sq }));
/**
 * Every lesson in each course it belongs to (the Turkish one shows the same words the other way round), with the words its wrong
 * answers may come from: those of its own track, as on the lesson page.
 */
const courses = tracks.flatMap((track) => {
  const only = onlyCourse(track);
  const lessons = track.units.flatMap((u) => u.lessons);
  const words = lessons.flatMap((l) => l.items as Item[]);
  return (["sq", "tr"] as const)
    .filter((course) => (only ?? course) === course)
    .flatMap((course) => {
      const pool = course === "sq" ? words : mirrored(words);
      return lessons.map((l) => ({ name: `${course} ${l.slug}`, items: course === "sq" ? (l.items as Item[]) : mirrored(l.items as Item[]), pool }));
    });
});
const pool = courses[0].pool;
const seeds = [1, 2, 3, 42, 2026];
const fold = (text: string) => text.toLocaleLowerCase("tr");

/** For each track and direction: a text → every answer that is right for it. */
const rightAnswers = new Map<Item[], Record<"sq" | "tr", Map<string, Set<string>>>>();
function answersFor(words: Item[]) {
  let known = rightAnswers.get(words);
  if (!known) {
    known = { sq: new Map(), tr: new Map() };
    for (const i of words) {
      for (const [ask, answer] of [["sq", "tr"], ["tr", "sq"]] as const) {
        const key = fold(i[ask]);
        known[ask].set(key, (known[ask].get(key) ?? new Set()).add(fold(i[answer])));
      }
    }
    rightAnswers.set(words, known);
  }
  return known;
}

/** Built once: four tests look at the same exercises. */
const built = courses.flatMap(({ name, items, pool }) =>
  seeds.map((seed) => ({ where: `${name} #${seed}`, pool, exercises: [...buildLesson(items, seed, pool), ...buildReview(items, seed, pool)] })),
);
function eachExercise(check: (e: Exercise, where: string, pool: Item[]) => void) {
  for (const { where, pool, exercises } of built) for (const e of exercises) check(e, where, pool);
}

test("lessons done on another phone count for the day, without counting this phone's own twice", () => {
  const here = { "2026-12-21": 3, "2026-12-22": 1 };
  // 21st: one of the three was finished here and is in the account too. 22nd: two lessons, one of them elsewhere. 23rd: only elsewhere.
  const days = sessionsPerDay(here, ["2026-12-21", "2026-12-22", "2026-12-22", "2026-12-23"]);
  assert.deepEqual(days, { "2026-12-21": 3, "2026-12-22": 2, "2026-12-23": 1 });
  assert.deepEqual(here, { "2026-12-21": 3, "2026-12-22": 1 }); // the stored history itself stays as it was
  assert.deepEqual(sessionsPerDay({}, []), {});
});

test("the same lesson and seed always give the same exercises (server and browser agree)", () => {
  for (const { items, pool } of courses) assert.deepEqual(buildLesson(items, 7, pool), buildLesson(items, 7, pool));
});

test("multiple choice has exactly one right answer, and no option twice", () => {
  eachExercise((e, where, pool) => {
    if (e.kind !== "choose") return;
    const [ask, answer] = e.direction === "sq-tr" ? (["sq", "tr"] as const) : (["tr", "sq"] as const);
    assert.equal(new Set(e.options.map((o) => o.toLocaleLowerCase("tr"))).size, e.options.length, `${where}: ${e.options}`);
    assert.ok(e.options.length >= 2, `${where}: ${e.item.sq}`);
    const accepted = answersFor(pool)[ask].get(fold(e.item[ask]));
    const right = e.options.filter((o) => accepted?.has(fold(o)));
    assert.deepEqual(right, [e.item[answer]], `${where}: "${e.item[ask]}" also fits ${right}`);
  });
});

test("two words with the same meaning are never offered together: both would be right", () => {
  const items: Item[] = [
    { id: "si", sq: "si", tr: "nasıl" },
    { id: "qysh", sq: "qysh", tr: "Nasıl" }, // the spoken Kosovan word, added in another lesson
    { id: "po", sq: "po", tr: "evet" },
    { id: "jo", sq: "jo", tr: "hayır" },
    { id: "uje", sq: "ujë", tr: "su" },
    { id: "buke", sq: "bukë", tr: "ekmek" },
  ];
  for (let seed = 0; seed < 50; seed++) {
    for (const e of [...buildLesson(items, seed), ...buildReview(items, seed)]) {
      if (e.kind === "choose") {
        const asked = e.item.id === "si" || e.item.id === "qysh";
        assert.ok(!asked || !(e.options.includes("si") && e.options.includes("qysh")), `#${seed}: ${e.options}`);
        assert.ok(!(e.options.includes("nasıl") && e.options.includes("Nasıl")), `#${seed}: ${e.options}`);
      }
      if (e.kind === "match") assert.ok(!(e.items.some((i) => i.id === "si") && e.items.some((i) => i.id === "qysh")), `#${seed}`);
    }
  }
});

test("notes in brackets are never a tile or part of an answer", () => {
  eachExercise((e, where) => {
    if (e.kind === "order") {
      assert.ok(e.tiles.length >= 2, `${where}: ${e.tiles}`);
      assert.ok(!e.tiles.some((t) => /[()/]/.test(t)), `${where}: ${e.tiles}`);
    }
  });
  assert.equal(checkTyped("bir", "bir (1)", "tr"), "exact");
  assert.equal(checkTyped("bir (1)", "bir (1)", "tr"), "exact");
});

test("word order: the right order is right, another one is wrong", () => {
  assert.ok(checkOrder(["Ku", "je", "tash"], "Ku je tash?"));
  assert.ok(!checkOrder(["je", "Ku", "tash"], "Ku je tash?"));
  eachExercise((e, where) => {
    if (e.kind === "order") assert.ok(checkOrder(e.item.sq.replace(/\s*\([^)]*\)/g, "").split(/\s+/), e.item.sq), `${where}: ${e.item.sq}`);
  });
});

test("typing: missing accents are forgiven but pointed out; either way of saying it counts", () => {
  assert.equal(checkTyped("Mirëdita", "mirëdita"), "exact");
  assert.equal(checkTyped("miredita", "mirëdita"), "accents");
  assert.equal(checkTyped("tung", "mirëdita"), "wrong");
  assert.equal(checkTyped("çka", "çka / qka"), "exact");
  assert.equal(checkTyped("qka", "çka / qka"), "exact");
  assert.equal(checkTyped("IŞIK", "ışık", "tr"), "exact"); // Turkish capitals
});

test("match pairs: the right column is mixed, complete and always the same", () => {
  let shifted = 0;
  let rounds = 0;
  eachExercise((e, where) => {
    if (e.kind !== "match") return;
    const right = matchOrder(e.items);
    assert.deepEqual([...right].sort((a, b) => a.id.localeCompare(b.id)), [...e.items].sort((a, b) => a.id.localeCompare(b.id)), where);
    assert.deepEqual(matchOrder(e.items), right);
    assert.ok(right.some((item, i) => item !== e.items[i]), `${where}: answers side by side`);
    rounds++;
    if (right.every((item, i) => item === e.items[(i + 1) % e.items.length])) shifted++;
  });
  assert.ok(rounds > 50);
  assert.ok(shifted < rounds / 3, `${shifted} of ${rounds} rounds are only moved up by one`);
});

test("a wrong answer is asked again as a choice", () => {
  const { items } = courses[0];
  const again = retryOf({ kind: "type", item: items[0] }, items, pool, 1);
  assert.equal(again?.kind, "choose");
  assert.equal(retryOf({ kind: "learn", item: items[0] }, items, pool, 1), null);
});

// ---------- Progress on two phones, and on a shared phone

const word = (itemId: string, lastSeen: number, correct = 1) => ({ itemId, correct, wrong: 0, intervalDays: 1, dueAt: lastSeen + 1, lastSeen });
const phone: Snapshot = {
  lessons: [{ slug: "greetings", bestScore: 80, attempts: 2, completedAt: 100 }],
  items: [word("po", 100), word("jo", 300)],
  streak: { current: 3, longest: 5, lastDay: "2026-12-20" },
};
const account: Snapshot = {
  lessons: [{ slug: "greetings", bestScore: 95, attempts: 1, completedAt: 50 }, { slug: "numbers", bestScore: 60, attempts: 1, completedAt: 60 }],
  items: [word("po", 200, 4)],
  streak: { current: 1, longest: 9, lastDay: "2026-12-21" },
};

test("merging progress is the same from both sides and changes nothing the second time", () => {
  const merged = mergeSnapshots(phone, account);
  assert.deepEqual(mergeSnapshots(account, phone), merged);
  assert.deepEqual(mergeSnapshots(merged, phone), merged);
  assert.deepEqual(merged.lessons, [{ slug: "greetings", bestScore: 95, attempts: 2, completedAt: 100 }, account.lessons[1]]);
  assert.deepEqual(merged.items.map((i) => [i.itemId, i.lastSeen]), [["jo", 300], ["po", 200]]);
  assert.deepEqual(merged.streak, { current: 1, longest: 9, lastDay: "2026-12-21" });
  assert.deepEqual(mergeSnapshots(emptySnapshot(), phone).items, mergeSnapshots(phone, emptySnapshot()).items);
});

test("shared phone: the next account only gets what was learned after the last sync", () => {
  assert.deepEqual(learnedSince(phone, 150, "2026-12-20"), { lessons: [], items: [word("jo", 300)], streak: { current: 0, longest: 0, lastDay: null } });
  assert.deepEqual(learnedSince(phone, 1000, "2026-12-19").streak, { current: 1, longest: 1, lastDay: "2026-12-20" });
  assert.deepEqual(learnedSince(phone, 1000, "2026-12-20"), emptySnapshot());
});

test("grammar pages: every letter and its example word can be heard, a chance match in a column can't", async () => {
  const { ALBANIAN_LETTERS, columnsToHear, isAlphabet, letterName, spokenOf } = await import("../src/lib/learn/guide-sounds.ts");
  const { parseGuide } = await import("../src/lib/learn/guide.ts");
  const { audioKey, audioUrls } = await import("../src/lib/audio-key.ts");
  const { readFileSync } = await import("node:fs");
  const urls = audioUrls(JSON.parse(readFileSync(new URL("../public/audio/tts/index.json", import.meta.url), "utf8")));
  const has = (text: string) => urls.has(audioKey(text));

  assert.equal(ALBANIAN_LETTERS.length, 36);
  // These have no sound the owner has approved yet: only their example words can be heard.
  const waiting = ["ç", "ë", "i", "l", "q", "rr", "u", "y"];
  assert.deepEqual(ALBANIAN_LETTERS.filter((letter) => !has(letterName(letter))), waiting);
  assert.deepEqual(["Gj gj", "**gj**el (horoz)", "A a", "Harf"].map((cell) => spokenOf(cell, "sq")), ["Shkronja gj", "gjel", "Shkronja a", "Harf"]);
  assert.equal(spokenOf("G g", "tr"), "G g"); // the Turkish alphabet has no letter sounds yet

  const { tracks } = await import("../src/content/lessons.ts");
  const lessons = tracks.flatMap((t) => t.units).flatMap((u) => u.lessons).filter((l) => /^sq-letters-\d$/.test(l.slug));
  assert.equal(lessons.length, 4);
  for (const { slug, guide } of lessons)
    for (const text of [guide!.tr, guide!.sq])
      for (const block of parseGuide(text))
        if (block.kind === "table") {
          assert.ok(isAlphabet(block, "sq"), slug);
          const heard = columnsToHear(block, "sq", has);
          assert.ok(heard[0] && heard.at(-1), slug);
          for (const row of block.rows) assert.ok((has(spokenOf(row[0], "sq")) || waiting.includes(row[0].split(" ")[1])) && has(spokenOf(row.at(-1)!, "sq")), `${slug}: ${row}`);
        }

  const [table] = parseGuide("| Arnavutça | Türkçe |\n| kush | kim |\n| çfarë | ne |\n| si | nasıl |");
  assert.ok(table.kind === "table");
  assert.deepEqual(columnsToHear(table, "sq", has), [has("kush") && has("çfarë") && has("si"), false]);
});
