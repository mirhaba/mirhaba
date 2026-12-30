"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpen, BriefcaseBusiness, Check, ChevronDown, ChevronRight, Flame, HeartPulse, Lock, Map, MessageCircle, MountainSnow, Plane, RotateCcw, type LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import type { Track } from "@/lib/content/model";
import { HouseCard } from "@/components/house-card";
import { counted, fill } from "@/lib/format";
import { usePremium } from "@/lib/billing/use-premium";
import { getLessonProgress, getStreak, syncWithAccount, weakItemIds, type Streak } from "@/lib/learn/progress";
import { courseOf, outsideHouse, progressSlug, statIds, tracksFor, type Course } from "@/lib/learn/course";
import { updatePreferences, usePreferences } from "@/lib/preferences";
import type { LessonProgressRow } from "@/lib/offline-db";

type T = Messages["learn"];
const TRACK_ICONS: Record<Track["icon"], LucideIcon> = {
  plane: Plane,
  map: Map,
  message: MessageCircle,
  book: BookOpen,
  briefcase: BriefcaseBusiness,
  heart: HeartPulse,
  mountain: MountainSnow,
};

type State = { progress: Record<string, LessonProgressRow>; streak: Streak; weak: number } | null;

/** Page title and subtitle: "Learn Albanian" or, in the Turkish course, "Learn Turkish". */
export function LearnTitle({ t }: { t: T }) {
  const course = courseOf(usePreferences().direction);
  return (
    <div>
      <h1 className="text-[34px] leading-tight font-bold">{course === "tr" ? t.turkishCourse.title : t.title}</h1>
      <p className="mt-1 text-[15px] text-muted">{course === "tr" ? t.turkishCourse.subtitle : t.subtitle}</p>
    </div>
  );
}

/** Albanian | Turkish: the course follows the learning direction in Preferences. */
function CourseSwitch({ t, course }: { t: T; course: Course }) {
  return (
    <div role="radiogroup" aria-label={t.turkishCourse.courseLabel} className="flex rounded-xl bg-surface-2 p-1">
      {(["sq", "tr"] as const).map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={c === course}
          onClick={() => c !== course && updatePreferences({ direction: c === "sq" ? "tr-sq" : "sq-tr" })}
          className={`pressable flex h-10 flex-1 items-center justify-center gap-2 rounded-lg text-[15px] font-semibold ${
            c === course ? "bg-surface text-foreground shadow-card" : "text-muted"
          }`}
        >
          <span
            aria-hidden="true"
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${c === "tr" ? "bg-brand-red text-white" : "bg-brand-ink text-brand-paper dark:ring-1 dark:ring-brand-gold/60"}`}
          >
            {c.toUpperCase()}
          </span>
          {c === "sq" ? t.turkishCourse.courseSq : t.turkishCourse.courseTr}
        </button>
      ))}
    </div>
  );
}

export function LearnHome({
  lang,
  t,
  tracks: allTracks,
  wordIds,
  house,
}: {
  lang: Locale;
  t: T;
  tracks: Track[];
  /** Words the review can show, so the count next to "Review" is what the review then asks. */
  wordIds: string[];
  house: Messages["house"];
}) {
  const [state, setState] = useState<State>(null); // null = still reading the device
  const premium = usePremium() === true; // UI only: the lesson page checks access on the server
  const course = courseOf(usePreferences().direction);
  const tracks = outsideHouse(tracksFor(allTracks, course));

  useEffect(() => {
    const load = () =>
      Promise.all([getLessonProgress(), getStreak({ premium }), weakItemIds(8, course, premium ? undefined : statIds(wordIds, course))]).then(([progress, streak, weak]) =>
        setState({ progress, streak, weak: weak.length }),
      );
    // Show this phone's progress immediately, then merge with the account (if signed in) and refresh.
    void load()
      .then(() => syncWithAccount())
      .then((changed) => {
        if (changed) void load();
      });
  }, [premium, course, wordIds]);

  // The next lesson to do: the first open lesson not completed yet.
  const allLessons = tracks.flatMap((tr) => tr.units.filter((u) => u.isFree || premium).flatMap((u) => u.lessons));
  const next = state ? allLessons.find((l) => !state.progress[progressSlug(l.slug, course)]) : undefined;
  /** Units opened or closed by hand; the others follow the next lesson (until the device has answered: the very first unit). */
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const current = next ? tracks.flatMap((tr) => tr.units).find((u) => u.lessons.includes(next)) : state ? undefined : tracks[0]?.units[0];
  const doneCount = state ? allLessons.filter((l) => state.progress[progressSlug(l.slug, course)]).length : 0;

  return (
    <div className="flex flex-col gap-6">
      <CourseSwitch t={t} course={course} />
      <div className="grid grid-cols-2 gap-3">
        {/* Streak */}
        <div className="flex flex-col justify-between rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
          {state ? (
            <>
              <Flame
                aria-hidden="true"
                className={`h-6 w-6 ${state.streak.current ? "text-accent-text" : "text-muted"}`}
                fill={state.streak.current ? "currentColor" : "none"}
              />
              <p className="mt-2 text-[17px] leading-tight font-semibold">
                {state.streak.current ? fill(t.streak, { n: state.streak.current }) : t.streakZero}
              </p>
              {state.streak.longest > 1 && (
                <p className="mt-1 text-[13px] text-muted">{fill(t.longest, { n: state.streak.longest })}</p>
              )}
            </>
          ) : (
            <div aria-hidden="true" className="space-y-2">
              <div className="skeleton h-6 w-6 rounded-full" />
              <div className="skeleton h-4 w-4/5 rounded" />
            </div>
          )}
        </div>

        {/* Review weak words */}
        {state && state.weak > 0 ? (
          <Link
            href={`/${lang}/learn/review`}
            className="pressable flex flex-col justify-between rounded-2xl bg-accent-soft p-4 ring-1 ring-hairline"
          >
            <RotateCcw aria-hidden="true" className="h-6 w-6 text-accent-text" />
            <span className="mt-2 block text-[17px] leading-tight font-semibold">{t.review}</span>
            <span className="mt-1 block text-[13px] text-accent-text">{counted(t, "reviewCount", state.weak)}</span>
          </Link>
        ) : (
          <div className="flex flex-col justify-between rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
            <RotateCcw aria-hidden="true" className="h-6 w-6 text-muted" />
            {state ? (
              <p className="mt-2 text-[15px] text-muted">{t.reviewEmpty}</p>
            ) : (
              <div aria-hidden="true" className="skeleton mt-2 h-4 w-4/5 rounded" />
            )}
          </div>
        )}
      </div>

      {tracks.map((track) => {
        const Icon = TRACK_ICONS[track.icon];
        return (
          <section key={track.slug} aria-labelledby={`track-${track.slug}`}>
            <div className="mb-2 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-accent-text">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2 id={`track-${track.slug}`} className="text-[20px] leading-tight font-semibold">
                  {track.title[lang]}
                </h2>
                <p className="text-[15px] text-muted">{track.description[lang]}</p>
              </div>
            </div>

            {track.units.map((unit) => {
              const open = toggled[unit.slug] ?? unit === current;
              const finished = state ? unit.lessons.filter((l) => state.progress[progressSlug(l.slug, course)]).length : 0;
              return (
                <div key={unit.slug} className="mt-3">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`unit-${unit.slug}`}
                      onClick={() => setToggled((now) => ({ ...now, [unit.slug]: !open }))}
                      className={`pressable flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left ${
                        open ? "" : "bg-surface shadow-card ring-1 ring-hairline hover:bg-surface-2"
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] leading-snug font-semibold">{unit.title[lang]}</span>
                        <span className="block text-[13px] text-muted">
                          {finished ? fill(t.unitProgress, { n: finished, total: unit.lessons.length }) : counted(t, "lessons", unit.lessons.length)}
                          {!unit.isFree && ` · ${t.locked}`}
                        </span>
                      </span>
                      {finished === unit.lessons.length && <Check aria-hidden="true" className="h-5 w-5 shrink-0 text-accent-text" />}
                      <ChevronDown aria-hidden="true" className={`h-5 w-5 shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
                    </button>
                  </h3>
                  {/* Closed units stay in the page, so the browser's own search and search engines still find their lessons. */}
                  <ol id={`unit-${unit.slug}`} hidden={!open} className="mt-1.5 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
                    {unit.lessons.map((lesson, i) => {
                      const done = state?.progress[progressSlug(lesson.slug, course)];
                      const isNext = next?.slug === lesson.slug;
                      const locked = !unit.isFree && !premium;
                      const content = (
                        <>
                          <span
                            aria-hidden="true"
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-bold tabular-nums ${
                              done ? "bg-accent text-on-accent" : isNext ? "bg-accent-soft text-accent-text ring-2 ring-accent-text" : "bg-surface-2 text-muted"
                            }`}
                          >
                            {locked ? <Lock className="h-4 w-4" /> : done ? <Check className="h-5 w-5" /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            {isNext && <span className="block text-[12px] font-semibold text-accent-text">{t.nextUp}</span>}
                            <span className="block text-[17px] leading-snug font-semibold">
                              {lesson.title[lang]}
                              {(locked || done) && <span className="sr-only">, {locked ? t.locked : t.done}</span>}
                            </span>
                            <span className="block text-[13px] text-muted">
                              {lesson.situation[lang]} · {t.minutes}
                              {done ? ` · ${fill(t.best, { n: done.bestScore })}` : ""}
                            </span>
                          </span>
                          {isNext ? (
                            <span className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-[13px] font-semibold text-on-accent">
                              {doneCount ? t.continue : t.start}
                            </span>
                          ) : (
                            !locked && <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted/60" />
                          )}
                        </>
                      );
                      return (
                        <li key={lesson.slug} className="border-b border-hairline last:border-b-0">
                          {/* Locked lessons still open: the lesson page explains how to unlock them. */}
                          <Link
                            href={`/${lang}/learn/${lesson.slug}`}
                            className={`flex min-h-16 items-center gap-3 px-4 py-3 transition-colors duration-150 active:bg-surface-2 ${locked ? "text-muted" : ""}`}
                          >
                            {content}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })}
          </section>
        );
      })}
      {course === "sq" && <HouseCard lang={lang} t={house} />}
    </div>
  );
}
