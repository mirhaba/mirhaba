// Merging Learn progress from two places (this phone + the account). Pure and symmetric:
// merge(a, b) equals merge(b, a), and merging the result again changes nothing, so
// syncing twice, or from several phones, is always safe.

export type LessonSnap = { slug: string; bestScore: number; attempts: number; completedAt: number };
export type ItemSnap = {
  itemId: string;
  correct: number;
  wrong: number;
  intervalDays: number;
  dueAt: number;
  lastSeen: number;
  wrongSession?: string;
};
export type StreakSnap = { current: number; longest: number; lastDay: string | null };
export type Snapshot = { lessons: LessonSnap[]; items: ItemSnap[]; streak: StreakSnap };

export const emptySnapshot = (): Snapshot => ({ lessons: [], items: [], streak: { current: 0, longest: 0, lastDay: null } });

function mergeBy<T>(a: T[], b: T[], key: (x: T) => string, pick: (x: T, y: T) => T): T[] {
  const out = new Map<string, T>();
  for (const row of [...a, ...b]) {
    const k = key(row);
    const prev = out.get(k);
    out.set(k, prev ? pick(prev, row) : row);
  }
  return [...out.values()].sort((x, y) => key(x).localeCompare(key(y)));
}

/** Lessons: best score wins; attempts = the higher count (not a sum, so re-syncing never inflates it). */
function mergeLesson(x: LessonSnap, y: LessonSnap): LessonSnap {
  return {
    slug: x.slug,
    bestScore: Math.max(x.bestScore, y.bestScore),
    attempts: Math.max(x.attempts, y.attempts),
    completedAt: Math.max(x.completedAt, y.completedAt),
  };
}

/** Words: the most recently practised state wins (ties: the one with more answers). */
function mergeItem(x: ItemSnap, y: ItemSnap): ItemSnap {
  if (x.lastSeen !== y.lastSeen) return x.lastSeen > y.lastSeen ? x : y;
  return x.correct + x.wrong >= y.correct + y.wrong ? x : y;
}

/** Streak: the one that reached the later day wins; same day → the longer run; longest = max. */
function mergeStreak(x: StreakSnap, y: StreakSnap): StreakSnap {
  const longest = Math.max(x.longest, y.longest);
  if (x.lastDay === y.lastDay) return { current: Math.max(x.current, y.current), longest, lastDay: x.lastDay };
  const later = !x.lastDay ? y : !y.lastDay ? x : x.lastDay > y.lastDay ? x : y;
  return { current: later.current, longest, lastDay: later.lastDay };
}

/**
 * What was learned after `at` (`day` = that moment as a local calendar day): all that may go to another
 * account than the one this phone synced with then. The streak of the person before doesn't carry over.
 */
export function learnedSince(s: Snapshot, at: number, day: string): Snapshot {
  const { lastDay } = s.streak;
  return {
    lessons: s.lessons.filter((l) => l.completedAt > at),
    items: s.items.filter((i) => i.lastSeen > at),
    streak: lastDay && lastDay > day ? { current: 1, longest: 1, lastDay } : { current: 0, longest: 0, lastDay: null },
  };
}

/**
 * Lessons per day, for the daily goal and the weekly chart. A phone counts its own; of the ones finished on another
 * phone it only knows the day each lesson was last finished, so a day has at least that many.
 */
export function sessionsPerDay(here: Record<string, number>, finishedOn: string[]): Record<string, number> {
  const known: Record<string, number> = {};
  for (const day of finishedOn) known[day] = (known[day] ?? 0) + 1;
  const days = { ...here };
  for (const [day, n] of Object.entries(known)) days[day] = Math.max(days[day] ?? 0, n);
  return days;
}

export function mergeSnapshots(a: Snapshot, b: Snapshot): Snapshot {
  return {
    lessons: mergeBy(a.lessons, b.lessons, (l) => l.slug, mergeLesson),
    items: mergeBy(a.items, b.items, (i) => i.itemId, mergeItem),
    streak: mergeStreak(a.streak, b.streak),
  };
}
