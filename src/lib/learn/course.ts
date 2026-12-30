// Two courses from the same lessons: "sq" = Albanian for Turkish speakers (the original), "tr" =
// Turkish for Albanian speakers. The Turkish course mirrors every item, so the lesson engine and
// player stay the same: inside the player, `item.sq` always means "the language being learned"
// and `item.tr` "the language the learner speaks". Progress is kept apart with a "tr:" prefix on
// item ids and lesson slugs (the account stores lesson results per course).

import type { Item, Track } from "@/lib/content/model";
import type { Direction } from "@/lib/preferences-schema";

export type Course = "sq" | "tr";

export const TURKISH_PREFIX = "tr:";

export function courseOf(direction: Direction): Course {
  return direction === "sq-tr" ? "tr" : "sq";
}

/** Gheg has its own page, Nana's house (/learn/gheg), and is not one more track in the list. */
export const HOUSE_TRACK = "gheg-albanian";
export const HOUSE_PATH = "/learn/gheg";
export const outsideHouse = (tracks: Track[]) => tracks.filter((t) => t.slug !== HOUSE_TRACK);

/** Tracks that only make sense for learning Albanian (its grammar, Gheg, Kosovan slang) are left out of the Turkish course. */
const ALBANIAN_ONLY_TRACKS = new Set(["kosovo-speech", HOUSE_TRACK, "albanian-grammar"]);
/** …and the grammar of Turkish out of the Albanian one. */
const TURKISH_ONLY_TRACKS = new Set(["turkish-grammar"]);

/** The only course a track belongs to. Undefined: it works in both directions. */
export function onlyCourse(track: Track): Course | undefined {
  return ALBANIAN_ONLY_TRACKS.has(track.slug) ? "sq" : TURKISH_ONLY_TRACKS.has(track.slug) ? "tr" : undefined;
}

export function tracksFor(tracks: Track[], course: Course): Track[] {
  return tracks.filter((t) => (onlyCourse(t) ?? course) === course);
}

/** Ids as the learner's statistics know them, from the plain word ids of the lessons. */
export function statIds(wordIds: string[], course: Course): Set<string> {
  return new Set(course === "sq" ? wordIds : wordIds.map((id) => `${TURKISH_PREFIX}${id}`));
}

/**
 * The item as the player should see it in this course. Notes explain Albanian words, so the Turkish course drops them,
 * except in lessons made for it (`keepNote`).
 */
export function itemFor(item: Item, course: Course, keepNote = false): Item {
  if (course === "sq") return item;
  return { id: `${TURKISH_PREFIX}${item.id}`, sq: item.tr, tr: item.sq, ...(keepNote && item.note ? { note: item.note } : {}) };
}

/** Lesson slug used for progress on this device (and mapped back to slug + course when syncing). */
export function progressSlug(slug: string, course: Course): string {
  return course === "sq" ? slug : `${TURKISH_PREFIX}${slug}`;
}

export function splitProgressSlug(key: string): { slug: string; course: Course } {
  return key.startsWith(TURKISH_PREFIX) ? { slug: key.slice(TURKISH_PREFIX.length), course: "tr" } : { slug: key, course: "sq" };
}

/** Letters a keyboard of the other language may lack, offered as buttons when typing. */
export const EXTRA_LETTERS: Record<Course, string[]> = {
  sq: ["ë", "ç"],
  tr: ["ç", "ğ", "ı", "ö", "ş", "ü"],
};
