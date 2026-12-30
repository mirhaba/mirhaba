// Nana's house (/learn/gheg): the page for the Gheg dialect. Which lesson is in which room, the sentences for the mirror and the
// questions for the game. Everything comes from content that is there anyway (lessons, Quick Talk, dictionary), so an edit in the
// admin shows up here too.

import { fillSlot, phraseIn, type Lesson, type QuickTalkContent, type SlangEntry, type Track } from "../content/model.ts";

/** A room teaches the words of one lesson. */
export const LESSON_ROOMS = {
  living: "gheg-home",
  kitchen: "gheg-food",
  clock: "gheg-time",
  calendar: "gheg-numbers",
  door: "gheg-help",
  garden: "gheg-wishes",
} as const;
export type LessonRoom = keyof typeof LESSON_ROOMS;
/** The notebook has the lessons about grammar, and any lesson without a room. */
export type Room = LessonRoom | "notebook" | "mirror" | "game";
export const ROOMS: Room[] = ["living", "kitchen", "clock", "calendar", "notebook", "door", "mirror", "game", "garden"];

export type HouseLesson = Pick<Lesson, "slug" | "title" | "items">;

export function lessonsByRoom(track: Track | undefined): Record<LessonRoom | "notebook", HouseLesson[]> {
  const all = (track?.units ?? []).flatMap((u) => u.lessons);
  const taken = new Set<string>(Object.values(LESSON_ROOMS));
  const rooms = Object.fromEntries(Object.entries(LESSON_ROOMS).map(([room, slug]) => [room, all.filter((l) => l.slug === slug)])) as unknown as Record<LessonRoom, HouseLesson[]>;
  return { ...rooms, notebook: all.filter((l) => !taken.has(l.slug)) };
}

// ---------------------------------------------------------------- Mirror

/** Quick Talk phrases that show one rule each, and how to see that the Gheg text still does. */
const MIRROR = [
  { id: "b21", rule: "asht", shows: /\basht\b/i },
  { id: "w44", rule: "nji", shows: /\bnji\b/i },
  { id: "b1", rule: "due", shows: /\bdue\b/i },
  { id: "b2", rule: "infinitive", shows: /\bme \p{L}+ue\b/iu },
  { id: "w2", rule: "ba", shows: /\bba\b/i },
  { id: "w45", rule: "ue", shows: /\p{L}ue\b/iu },
] as const;
export type MirrorRule = (typeof MIRROR)[number]["rule"];
export type MirrorSentence = { tr: string; standard: string; gheg: string; rule: MirrorRule };

export function mirrorSentences({ categories }: QuickTalkContent): MirrorSentence[] {
  const phrases = new Map(categories.flatMap((c) => c.phrases).map((p) => [p.id, p]));
  return MIRROR.flatMap(({ id, rule, shows }) => {
    const p = phrases.get(id);
    return p?.sqGheg && p.sqGheg !== p.sq && !p.slot?.length && shows.test(p.sqGheg) ? [{ tr: p.tr, standard: p.sq, gheg: p.sqGheg, rule }] : [];
  });
}

/** Both sentences in pieces, with the words the other one doesn't have marked. */
export function compare(a: string, b: string): [{ text: string; changed: boolean }[], { text: string; changed: boolean }[]] {
  const [x, y] = [a.split(" "), b.split(" ")];
  // Longest common run of words, from the end.
  const table = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) table[i][j] = x[i] === y[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const same: [Set<number>, Set<number>] = [new Set(), new Set()];
  for (let i = 0, j = 0; i < x.length && j < y.length; ) {
    if (x[i] === y[j]) {
      same[0].add(i++);
      same[1].add(j++);
    } else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return [x.map((text, i) => ({ text, changed: !same[0].has(i) })), y.map((text, j) => ({ text, changed: !same[1].has(j) }))];
}

// ---------------------------------------------------------------- Sentences

export type GhegSentences = { name: { tr: string; sq: string }; items: { sq: string; tr: string }[] }[];

/** The Quick Talk sentences in Gheg, by category: only those with a sound the owner has approved. */
export function ghegSentences({ categories }: QuickTalkContent, approved: (text: string) => boolean): GhegSentences {
  return categories
    .map(({ name, phrases }) => {
      const items = new Map<string, string>();
      for (const p of phrases) {
        const said = phraseIn(p, "gheg");
        const options = said.slot?.length ? said.slot : [undefined];
        options.forEach((option, i) => {
          const sq = fillSlot(said.sq, option?.sq);
          // Sometimes only the filled-in word is Gheg: "Më dhemb dhambi."
          if (sq !== fillSlot(p.sq, p.slot?.[i]?.sq) && approved(sq)) items.set(sq, fillSlot(said.tr, option?.tr));
        });
      }
      return { name: { tr: name.tr, sq: name.sq }, items: [...items].map(([sq, tr]) => ({ sq, tr })) };
    })
    .filter(({ items }) => items.length > 0);
}

// ---------------------------------------------------------------- Game

export type GamePair = { gheg: string; standard: string; tr: string };

/** Single words that differ: "nanë" / "nënë". Without the ones whose meaning is a rule, not a word ("-ecek"). */
export function gamePairs(entries: SlangEntry[]): GamePair[] {
  const word = /^\p{L}+$/u;
  return entries
    .filter((e) => e.kind === "gheg" && word.test(e.term.text) && word.test(e.sqStandard) && e.term.text !== e.sqStandard && !/^-/.test(e.tr))
    .map((e) => ({ gheg: e.term.text, standard: e.sqStandard, tr: e.tr }));
}

export const GAME_ROUND = 8;
/** Right answers that switch the light on. */
export const GAME_GOAL = 6;

export function gameRound(pairs: GamePair[], random: () => number = Math.random): (GamePair & { ghegFirst: boolean })[] {
  const pool = [...pairs];
  const round: (GamePair & { ghegFirst: boolean })[] = [];
  while (round.length < GAME_ROUND && pool.length) round.push({ ...pool.splice(Math.floor(random() * pool.length), 1)[0], ghegFirst: random() < 0.5 });
  return round;
}
