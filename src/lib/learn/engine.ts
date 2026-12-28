// Builds a short lesson (4–5 minutes) from a lesson's items, and checks answers.
// Deterministic for a given seed, so server and client render the same first exercise.

import type { Item } from "@/lib/content/model";
import { normalizeForSearch } from "../text.ts";

export type Exercise =
  | { kind: "learn"; item: Item }
  /** Pick the meaning. `direction` "sq-tr": Albanian prompt, Turkish options. */
  | { kind: "choose"; item: Item; direction: "sq-tr" | "tr-sq"; options: string[] }
  | { kind: "match"; items: Item[] }
  /** Put the Albanian words in order. */
  | { kind: "order"; item: Item; tiles: string[] }
  /** Type the Albanian for a Turkish prompt. */
  | { kind: "type"; item: Item };

export type GradedKind = Exclude<Exercise["kind"], "learn">;

// ---------- Seeded randomness (mulberry32) ----------
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Notes in brackets are for reading, not part of the answer: "bir (1)" → "bir". */
const bare = (text: string) => text.replace(/\s*\([^)]*\)/g, "").trim() || text;
const words = (s: string) => bare(s).replace(/[.,!?;:…]/g, "").split(/\s+/).filter(Boolean);
const isPhrase = (item: Item) => words(item.sq).length >= 2;
/** "A / B" are two ways to say it, not one sentence to put in order. */
const canOrder = (item: Item) => isPhrase(item) && !words(item.sq).includes("/");
const canType = (item: Item) => !isPhrase(item) && bare(item.sq).length <= 14;
/** Small letters by Turkish rules, each text once: comparing every word with every other asks for the same ones thousands of times. */
const folded = new Map<string, string>();
const fold = (text: string) => {
  let small = folded.get(text);
  if (small === undefined) folded.set(text, (small = text.toLocaleLowerCase("tr")));
  return small;
};
const sameText = (a: string, b: string) => fold(a) === fold(b);

/**
 * 3 wrong options. Same-lesson items first (similar topic = a real choice), then items
 * of the same shape (word vs sentence) from other lessons, so the answer isn't obvious.
 * Never another word with the same meaning ("si" next to "qysh"): it would be right too.
 */
function options(item: Item, lessonItems: Item[], extraPool: Item[], field: "sq" | "tr", random: () => number): string[] {
  const usable = (p: Item) => p.id !== item.id && !sameText(p.sq, item.sq) && !sameText(p.tr, item.tr);
  const sameShape = (p: Item) => isPhrase(p) === isPhrase(item);
  const wrong: string[] = [];
  const take = (candidates: Item[]) => {
    for (const p of candidates) {
      if (wrong.length === 3) return;
      if (!wrong.some((other) => sameText(other, p[field]))) wrong.push(p[field]);
    }
  };
  take(shuffle(lessonItems.filter(usable), random));
  // Other lessons only when this one has too few: there can be hundreds of words, for every single question.
  if (wrong.length < 3) take(shuffle(extraPool.filter((p) => usable(p) && sameShape(p)), random));
  return shuffle([item[field], ...wrong], random);
}

/** Four words for "match pairs", all different on both sides, so every pair has exactly one partner. */
function pairs(items: Item[], random: () => number): Item[] {
  const out: Item[] = [];
  for (const item of shuffle(items, random)) {
    if (out.length < 4 && !out.some((o) => sameText(o.sq, item.sq) || sameText(o.tr, item.tr))) out.push(item);
  }
  return out;
}

/**
 * The right-hand column of "match pairs": properly mixed (it used to be the left one moved up by one, so the
 * answers could be read off). Always the same for the same words, so server and browser agree.
 */
export function matchOrder(items: Item[]): Item[] {
  const mixed = shuffle(items, rng(seedFrom(items.map((i) => i.id).join("|"))));
  return mixed.every((item, i) => item === items[i]) ? [...items.slice(1), items[0]] : mixed;
}

/**
 * New lesson: learn cards in groups of three, each followed by a quick check;
 * then a pair-matching round, word order, typing and reverse choice.
 */
export function buildLesson(items: Item[], seed: number, extraPool: Item[] = []): Exercise[] {
  const random = rng(seed);
  const order = shuffle(items, random);
  const out: Exercise[] = [];

  for (let i = 0; i < order.length; i += 3) {
    const group = order.slice(i, i + 3);
    for (const item of group) out.push({ kind: "learn", item });
    for (const item of shuffle(group, random)) {
      out.push({ kind: "choose", item, direction: "sq-tr", options: options(item, items, extraPool, "tr", random) });
    }
  }

  const matching = pairs(items, random);
  if (matching.length === 4) out.push({ kind: "match", items: matching });

  for (const item of shuffle(items.filter(canOrder), random).slice(0, 2)) {
    out.push({ kind: "order", item, tiles: shuffle(words(item.sq), random) });
  }

  for (const item of shuffle(items.filter(canType), random).slice(0, 2)) {
    out.push({ kind: "type", item });
  }

  for (const item of shuffle(items, random).slice(0, 2)) {
    out.push({ kind: "choose", item, direction: "tr-sq", options: options(item, items, extraPool, "sq", random) });
  }
  return out;
}

/** Review of weak words: no learn cards, mixed checks. */
export function buildReview(items: Item[], seed: number, extraPool: Item[] = []): Exercise[] {
  const random = rng(seed);
  const out: Exercise[] = shuffle(items, random).map((item, i) => {
    if (i % 3 === 1 && canType(item)) return { kind: "type", item } as const;
    if (i % 3 === 2 && canOrder(item)) return { kind: "order", item, tiles: shuffle(words(item.sq), random) } as const;
    return {
      kind: "choose",
      item,
      direction: i % 2 ? "tr-sq" : "sq-tr",
      options: options(item, items, extraPool, i % 2 ? "sq" : "tr", random),
    } as const;
  });
  const matching = pairs(items, random);
  if (matching.length === 4) out.push({ kind: "match", items: matching });
  return out;
}

/** A fresh check for an item answered wrong, asked again at the end of the lesson. */
export function retryOf(exercise: Exercise, lessonItems: Item[], extraPool: Item[], seed: number): Exercise | null {
  const random = rng(seed);
  if (exercise.kind === "choose" || exercise.kind === "type" || exercise.kind === "order") {
    const item = exercise.item;
    return { kind: "choose", item, direction: "sq-tr", options: options(item, lessonItems, extraPool, "tr", random) };
  }
  return null;
}

// ---------- Answer checking ----------

const loose = (s: string) => normalizeForSearch(s.replace(/[.,!?;:…'’]/g, " "));
const strict = (s: string, locale: string) => s.replace(/[.,!?;:…]/g, "").replace(/\s+/g, " ").trim().toLocaleLowerCase(locale);

export type TypedResult = "exact" | "accents" | "wrong";

/**
 * Typed answers: accents and punctuation don't make an answer wrong (people on Turkish
 * keyboards can't easily type ë), but we say when the spelling should have ë/ç.
 * For "A / B" either one is right; notes in brackets don't have to be typed.
 */
export function checkTyped(input: string, expected: string, locale: "sq" | "tr" = "sq"): TypedResult {
  const typed = bare(input);
  const accepted = [bare(expected), ...bare(expected).split(/\s+\/\s+/)];
  if (accepted.some((answer) => strict(typed, locale) === strict(answer, locale))) return "exact";
  if (accepted.some((answer) => loose(typed) === loose(answer))) return "accents";
  return "wrong";
}

export function checkOrder(tiles: string[], expected: string, locale: "sq" | "tr" = "sq"): boolean {
  return strict(tiles.join(" "), locale) === strict(bare(expected), locale);
}
