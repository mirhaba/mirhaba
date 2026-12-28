// Short ways to write lessons (used by the files next to this one).

import type { Bilingual } from "../quick-talk";
import type { Item, Lesson, Track, Unit } from "../lessons";

/** Turkish first, like the rest of the content. */
export type Two = [tr: string, sq: string];
export const two = ([tr, sq]: Two): Bilingual => ({ tr, sq });

/** Albanian, Turkish, hint for Turkish readers, hint for Albanian readers. */
export type Word = [sq: string, tr: string, noteTr?: string, noteSq?: string];

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Ids of words are "<lesson>-<Albanian text>". Learning progress is kept by id, and these files are only read by the first import:
 * correct a text in the admin (the id stays), not here.
 */
const item = (lesson: string, [sq, tr, noteTr, noteSq]: Word): Item => ({
  id: `${lesson}-${slugify(sq)}`.slice(0, 80).replace(/-$/, ""),
  sq,
  tr,
  ...(noteTr || noteSq ? { note: { tr: noteTr || noteSq || "", sq: noteSq || noteTr || "" } } : {}),
});

export const lesson = (slug: string, title: Two, situation: Two, words: Word[]): Lesson => ({
  slug,
  title: two(title),
  situation: two(situation),
  items: words.map((w) => item(slug, w)),
});

/** A lesson with a page of rules before the exercises. */
export const grammar = (slug: string, title: Two, situation: Two, guide: Two, words: Word[]): Lesson => {
  const { items, ...head } = lesson(slug, title, situation, words);
  return { ...head, guide: { tr: guide[0].trim(), sq: guide[1].trim() }, items };
};

export const unit = (slug: string, title: Two, lessons: Lesson[]): Unit => ({ slug, title: two(title), isFree: true, lessons });

export const track = (slug: string, icon: Track["icon"], title: Two, description: Two, units: Unit[]): Track => ({
  slug,
  title: two(title),
  description: two(description),
  icon,
  units,
});

/** One line of a conversation or text: who speaks ("" in a text), Albanian, Turkish. */
export type Line = [who: string, sq: string, tr: string];

/** A lesson that starts with something to read: a conversation or a short text, in both languages. Then words and sentences from it. */
export const reading = (slug: string, title: Two, situation: Two, intro: Two, lines: Line[], words: Word[]): Lesson => {
  const body = lines.map(([who, sq, tr]) => (who ? `> **${who}:** ${sq} = **${who}:** ${tr}` : `> ${sq} = ${tr}`)).join("\n");
  return grammar(slug, title, situation, [`${intro[0]}\n\n${body}`, `${intro[1]}\n\n${body}`], words);
};
