// Content shapes used by the whole app (server and browser). The data itself comes from the
// database (src/lib/content/queries.ts); src/content/*.ts is only the starter import.

import type { Bilingual, Category, Phrase, Reply, WithKosovar } from "@/content/quick-talk";
import type { SlangEntry } from "@/content/slang";
import type { Item, Lesson, Track, Unit } from "@/content/lessons";
import { SHOWN_FORMS, type AlbanianForm } from "../preferences-schema.ts";

export type { Bilingual, Category, Item, Lesson, Phrase, Reply, SlangEntry, Track, Unit };

export type QuickTalkContent = { categories: Category[]; replies: Record<string, Reply> };
export type Sources = Record<string, { label: string; url?: string }>;
export type LessonRef = { track: Track; unit: Unit; lesson: Lesson; index: number };

/** Every lesson in learning order with its track and unit, plus lookups by slug and item id. */
export function indexLessons(tracks: Track[]) {
  const lessonList: LessonRef[] = tracks
    .flatMap((track) => track.units.flatMap((unit) => unit.lessons.map((lesson) => ({ track, unit, lesson }))))
    .map((ref, index) => ({ ...ref, index }));
  const lessonBySlug: Record<string, LessonRef> = Object.fromEntries(lessonList.map((ref) => [ref.lesson.slug, ref]));
  const itemById: Record<string, Item> = Object.fromEntries(
    lessonList.flatMap(({ lesson }) => lesson.items.map((item) => [item.id, item])),
  );
  return { lessonList, lessonBySlug, itemById };
}

/** Ids of every word in a free unit: what the public review page can ask. */
export function freeWordIds(tracks: Track[]): string[] {
  return tracks.flatMap((track) => track.units.filter((u) => u.isFree).flatMap((u) => u.lessons.flatMap((l) => l.items.map((i) => i.id))));
}

export function indexPhrases(categories: Category[]) {
  return Object.fromEntries(
    categories.flatMap((category) => category.phrases.map((phrase) => [phrase.id, { phrase, category }])),
  ) as Record<string, { phrase: Phrase; category: Category }>;
}

/** Database slugs ↔ app ids. */
export const slugs = {
  phrase: (id: string) => `qt-${id}`,
  phraseId: (slug: string) => slug.replace(/^qt-/, ""),
  reply: (id: string) => `reply-${id}`,
  replyId: (slug: string) => slug.replace(/^reply-/, ""),
  word: (slug: string) => `slang-${slug}`,
  wordSlug: (slug: string) => slug.replace(/^slang-/, ""),
};

/** Pictures a lesson track can have (Admin → Lessons, TRACK_ICONS on the learn page, the check in the database). */
export const TRACK_ICON_KEYS: Track["icon"][] = ["plane", "map", "message", "book", "briefcase", "heart", "mountain"];

/** The Albanian text in the form someone wants to see; the standard one where that form says it the same. */
export const albanianIn = (text: WithKosovar, form: AlbanianForm) =>
  (form === "kosovan" && text.sqKosovo) || (form === "gheg" && text.sqGheg) || text.sq;

type Speakable = WithKosovar & { slot?: WithKosovar[] };

/** The forms to choose from in which this phrase (or one of its fill-in options) has its own text, standard first. */
export const formsOf = (p: Speakable): AlbanianForm[] =>
  SHOWN_FORMS.filter((form) => form === "standard" || [p, ...(p.slot ?? [])].some((x) => albanianIn(x, form) !== x.sq));

/** Is there anything to switch? */
export const hasTwoForms = (p: Speakable) => formsOf(p).length > 1;

/** The phrase with `sq`, its options and its recording in the chosen form, so the rest only has to look at `sq` and `audio`. */
export function phraseIn<P extends Speakable & { audio?: string; audioKosovo?: string; audioGheg?: string }>(phrase: P, form: AlbanianForm): P {
  if (form === "standard" || ![phrase, ...(phrase.slot ?? [])].some((x) => albanianIn(x, form) !== x.sq)) return phrase;
  // A recording of the standard text is only right where this form has no text of its own.
  const [text, audio] = form === "gheg" ? [phrase.sqGheg, phrase.audioGheg] : [phrase.sqKosovo, phrase.audioKosovo];
  return {
    ...phrase,
    sq: albanianIn(phrase, form),
    slot: phrase.slot?.map((option) => ({ ...option, sq: albanianIn(option, form) })),
    audio: text ? audio : phrase.audio,
  };
}

/** Quick Talk fill-in: `{slot}` in a phrase becomes the chosen option (or "…" when none is chosen). */
export function fillSlot(text: string, option?: string): string {
  return option === undefined ? text.replace("{slot}", "…") : text.replace("{slot}", option);
}
