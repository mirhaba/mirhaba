// What the speaker buttons on a grammar page say: the letters of the alphabet lessons, their example words, and example sentences.
// Shared by the page, the tests and scripts/generate-audio.ts, so it stays free of React.

import type { AudioLang } from "../audio-key.ts";
import { boldParts, type GuideBlock } from "./guide.ts";

/** The 36 letters of the Albanian alphabet. */
export const ALBANIAN_LETTERS = "a b c ç d dh e ë f g gj h i j k l ll m n nj o p q r rr s sh t th u v x xh y z zh".split(" ");

/**
 * The sound of a letter is stored under this text, apart from words such as "zë". The files are the ones the owner chose from the alphabet
 * test of 29 December 2026. Never replace them without asking the owner.
 */
export const letterName = (letter: string) => `Shkronja ${letter}`;

/** "Gj gj" → "gj": a cell of the alphabet tables. */
function letterOf(text: string): string | undefined {
  const [big, small, ...rest] = text.split(" ");
  return !rest.length && small && big.toLocaleLowerCase("sq") === small && ALBANIAN_LETTERS.includes(small) ? small : undefined;
}

/** What is said for a cell or an example: without bold marks and the translation in brackets ("**gur** (taş)" → "gur"). */
export function spokenOf(marked: string, course: AudioLang): string {
  const text = boldParts(marked)
    .map(([part]) => part)
    .join("")
    .replace(/\s*\([^)]*\)/g, "")
    .trim();
  const letter = course === "sq" ? letterOf(text) : undefined;
  return letter ? letterName(letter) : text;
}

/** A table with the letters in its first column. */
export const isAlphabet = (table: Extract<GuideBlock, { kind: "table" }>, course: AudioLang) =>
  course === "sq" && table.rows.every((row) => !!letterOf(row[0] ?? ""));

/**
 * The columns of a table that get speaker buttons: those where (nearly) every cell can be heard. One word that happens to have a
 * sound doesn't count: in a column of Turkish meanings "ne" (what) would be read as Albanian "ne" (we).
 */
export function columnsToHear(table: Extract<GuideBlock, { kind: "table" }>, course: AudioLang, hasSound: (text: string) => boolean): boolean[] {
  return table.head.map((_, i) => {
    const said = table.rows.map((row) => spokenOf(row[i] ?? "", course)).filter(Boolean);
    return said.length > 1 && said.filter(hasSound).length >= said.length * 0.75;
  });
}
