"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, CalendarDays, Check, ChevronRight, Clock, DoorOpen, Gamepad2, Lightbulb, FlipHorizontal2, Sofa, Sprout, Utensils, Volume2, type LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { speakAlbanian, stopSpeaking } from "@/components/quick-talk/speak";
import { useCanPlay } from "@/components/quick-talk/use-can-play";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import { compare, GAME_GOAL, gameRound, ROOMS, type GamePair, type GhegSentences, type HouseLesson, type LessonRoom, type MirrorSentence, type Room } from "@/lib/learn/house";
import { getLessonProgress } from "@/lib/learn/progress";

type T = Messages["house"];

const ICONS: Record<Room, LucideIcon> = {
  living: Sofa,
  kitchen: Utensils,
  clock: Clock,
  calendar: CalendarDays,
  notebook: BookOpen,
  door: DoorOpen,
  mirror: FlipHorizontal2,
  game: Gamepad2,
  garden: Sprout,
};

/** Lights of the mirror and the game, on this device. The lessons' lights come from the lesson progress. */
const KEY = "mirhaba.house";
function readLights(): Partial<Record<"mirror" | "game", boolean>> {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { mirror: saved?.mirror === true, game: saved?.game === true };
  } catch {
    return {};
  }
}

export function NanasHouse({
  lang,
  t,
  rooms,
  sentences,
  pairs,
  spoken,
}: {
  lang: Locale;
  t: T;
  rooms: Record<LessonRoom | "notebook", HouseLesson[]>;
  sentences: MirrorSentence[];
  pairs: GamePair[];
  spoken: GhegSentences;
}) {
  const [open, setOpen] = useState<Room | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [lights, setLights] = useState<ReturnType<typeof readLights>>({});
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    let alive = true;
    void getLessonProgress().then((progress) => {
      if (!alive) return;
      setDone(new Set(Object.keys(progress)));
      setLights(readLights());
    });
    return () => {
      alive = false;
      stopSpeaking();
    };
  }, []);

  const switchOn = (room: "mirror" | "game") =>
    setLights((now) => {
      const next = { ...now, [room]: true };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: the light is on until the page is closed */
      }
      return next;
    });

  const lessonsOf = (room: Room) => (room === "mirror" || room === "game" ? [] : rooms[room]);
  // A room without anything in it (deleted in the admin) isn't built.
  const built = ROOMS.filter((room) => (room === "mirror" ? sentences.length > 0 : room === "game" ? pairs.length > 3 : lessonsOf(room).length > 0));
  const isLit = (room: Room) => (room === "mirror" || room === "game" ? !!lights[room] : lessonsOf(room).every((l) => done.has(l.slug)));
  const litCount = built.filter(isLit).length;

  const enter = (room: Room) => {
    stopSpeaking();
    setOpen(room);
    // The room opens under the house: on a phone that is below the edge of the screen.
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      panel.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <svg viewBox="0 0 360 92" aria-hidden="true" className="block w-full">
          <rect x="262" y="8" width="30" height="66" rx="3" fill="var(--muted)" />
          <path d="M10 92 L180 6 L350 92 Z" fill="var(--brand-red)" />
          <circle cx="180" cy="58" r="13" fill={litCount ? "var(--brand-gold)" : "var(--surface)"} />
          <path d="M180 45 V71 M167 58 H193" stroke="var(--brand-red)" strokeWidth="3" />
        </svg>
        <div className="mx-[4.5%] rounded-b-2xl bg-surface p-3 shadow-card ring-1 ring-hairline sm:p-4">
          <ul aria-label={t.pick} className="grid grid-cols-3 gap-2 sm:gap-3">
            {built.map((room) => {
              const Icon = ICONS[room];
              const lit = isLit(room);
              return (
                <li key={room}>
                  <button
                    type="button"
                    aria-pressed={open === room}
                    onClick={() => enter(room)}
                    className={`pressable flex h-full min-h-24 w-full flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-center ring-1 ${
                      lit ? "bg-brand-gold text-brand-ink" : "bg-surface-2 text-foreground"
                    } ${open === room ? "ring-2 ring-accent-text" : "ring-hairline"}`}
                  >
                    <Icon aria-hidden="true" className="h-7 w-7" />
                    <span className="text-[13px] leading-tight font-semibold break-words">{t.rooms[room]}</span>
                    {lit && <span className="sr-only">, {t.lit}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          <p role="status" className="mt-3 flex items-center justify-center gap-1.5 text-center text-[14px] text-muted">
            <Lightbulb aria-hidden="true" className="h-4 w-4 shrink-0" />
            {litCount === built.length ? t.allLit : fill(t.lights, { n: litCount, total: built.length })}
          </p>
        </div>
      </div>

      {open ? (
        <section ref={panel} key={open} aria-labelledby="room-title" className="fade-in scroll-mb-4 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
          <h2 id="room-title" className="mb-1 text-[22px] leading-tight font-bold">
            {t.rooms[open]}
          </h2>
          {open === "mirror" ? (
            <Mirror t={t} sentences={sentences} onSeen={() => switchOn("mirror")} />
          ) : open === "game" ? (
            <Game lang={lang} t={t} pairs={pairs} onWon={() => switchOn("game")} />
          ) : open === "notebook" ? (
            <Notebook lang={lang} t={t} lessons={rooms.notebook} done={done} />
          ) : (
            <Words lang={lang} t={t} lesson={rooms[open][0]} done={done.has(rooms[open][0].slug)} />
          )}
        </section>
      ) : (
        <p className="text-center text-[15px] text-muted">{t.pick}</p>
      )}

      {spoken.length > 0 && <Sentences lang={lang} t={t} spoken={spoken} />}
    </div>
  );
}

/** The Quick Talk sentences in Gheg, to read and to hear. */
function Sentences({ lang, t, spoken }: { lang: Locale; t: T; spoken: GhegSentences }) {
  return (
    <section aria-labelledby="sentences-title">
      <h2 id="sentences-title" className="text-[22px] leading-tight font-bold">
        {t.sentences}
      </h2>
      <p className="mt-1 mb-3 text-[15px] text-muted">{t.sentencesHint}</p>
      <div className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
        {spoken.map(({ name, items }) => (
          <details key={name.tr} className="group border-b border-hairline last:border-b-0">
            <summary className="pressable flex min-h-13 cursor-pointer list-none items-center gap-3 px-4 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1 text-[17px] font-semibold">{name[lang]}</span>
              <span className="text-[14px] text-muted">{items.length}</span>
              <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-90" />
            </summary>
            <ul className="divide-y divide-hairline border-t border-hairline px-4">
              {items.map(({ sq, tr }) => (
                <li key={sq} className="flex min-h-12 items-center gap-3 py-1.5">
                  <span className="min-w-0 flex-1">
                    <span lang="sq" className="block text-[17px] leading-snug font-semibold break-words">
                      {sq}
                    </span>
                    <span lang="tr" className="block text-[15px] leading-snug text-muted">
                      {tr}
                    </span>
                  </span>
                  <Listen text={sq} label={t.listen} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}

function Listen({ text, label }: { text: string; label: string }) {
  if (!useCanPlay(text, "sq")) return null;
  return (
    <button
      type="button"
      onClick={() => speakAlbanian(text)}
      aria-label={`${label}: ${text}`}
      className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-accent-text hover:bg-accent-soft"
    >
      <Volume2 aria-hidden="true" className="h-5 w-5" />
    </button>
  );
}

function Words({ lang, t, lesson, done }: { lang: Locale; t: T; lesson: HouseLesson; done: boolean }) {
  return (
    <>
      <p className="text-[14px] text-muted">{t.words}</p>
      <ul className="my-3 divide-y divide-hairline">
        {lesson.items.map((item) => (
          <li key={item.id} className="flex min-h-12 items-center gap-3 py-1.5">
            <span className="min-w-0 flex-1">
              <span lang="sq" className="block text-[18px] leading-snug font-semibold break-words">
                {item.sq}
              </span>
              <span lang="tr" className="block text-[15px] leading-snug text-muted">
                {item.tr}
              </span>
            </span>
            <Listen text={item.sq} label={t.listen} />
          </li>
        ))}
      </ul>
      <Link href={`/${lang}/learn/${lesson.slug}`} className="pressable flex h-12 items-center justify-center rounded-full bg-accent text-[17px] font-semibold text-on-accent hover:bg-accent-pressed">
        {done ? t.again : t.start}
      </Link>
    </>
  );
}

function Notebook({ lang, t, lessons, done }: { lang: Locale; t: T; lessons: HouseLesson[]; done: Set<string> }) {
  return (
    <>
      <p className="text-[14px] text-muted">{t.notebookHint}</p>
      <ol className="mt-3 divide-y divide-hairline">
        {lessons.map((lesson, i) => (
          <li key={lesson.slug}>
            <Link href={`/${lang}/learn/${lesson.slug}`} className="flex min-h-14 items-center gap-3 py-2 active:bg-surface-2">
              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[15px] font-bold tabular-nums ${done.has(lesson.slug) ? "bg-brand-gold text-brand-ink" : "bg-surface-2 text-muted"}`}
              >
                {done.has(lesson.slug) ? <Check className="h-5 w-5" /> : i + 1}
              </span>
              <span className="min-w-0 flex-1 text-[17px] leading-snug font-semibold">
                {lesson.title[lang]}
                {done.has(lesson.slug) && <span className="sr-only">, {t.done}</span>}
              </span>
              <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted/60" />
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}

/** One sentence in standard Albanian; turned over, the same one in Gheg, with the words that change marked. */
function Mirror({ t, sentences, onSeen }: { t: T; sentences: MirrorSentence[]; onSeen: () => void }) {
  const [index, setIndex] = useState(0);
  const [gheg, setGheg] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const sentence = sentences[index];
  const words = compare(sentence.standard, sentence.gheg)[gheg ? 1 : 0];

  const turn = (to: boolean) => {
    stopSpeaking();
    setGheg(to);
    if (!to) return;
    const now = new Set(seen).add(index);
    setSeen(now);
    if (now.size === sentences.length) onSeen();
  };

  return (
    <>
      <p className="text-[14px] text-muted">{t.mirrorHint}</p>
      <div className={`mt-4 rounded-2xl p-5 text-center ring-1 ring-hairline ${gheg ? "bg-accent-soft" : "bg-surface-2"}`}>
        <p lang="tr" className="text-[15px] text-muted">
          {sentence.tr}
        </p>
        <p aria-live="polite" lang="sq" className="mt-2 flex min-h-20 flex-wrap items-center justify-center gap-x-[0.3em] text-[26px] leading-snug font-bold">
          {words.map((w, i) => (
            <span key={`${gheg}-${i}`} className={w.changed ? "rounded-md bg-brand-gold px-1.5 text-brand-ink" : undefined}>
              {w.text}
            </span>
          ))}
        </p>
        <div className="flex min-h-11 justify-center">
          <Listen text={gheg ? sentence.gheg : sentence.standard} label={t.listen} />
        </div>
      </div>
      <div role="radiogroup" aria-label={t.rooms.mirror} className="mt-3 flex rounded-xl bg-surface-2 p-1">
        {[false, true].map((side) => (
          <button
            key={String(side)}
            type="button"
            role="radio"
            aria-checked={gheg === side}
            onClick={() => gheg !== side && turn(side)}
            className={`pressable min-h-11 flex-1 rounded-lg px-3 text-[16px] font-semibold ${gheg === side ? "bg-surface text-foreground shadow-card" : "text-muted"}`}
          >
            {side ? t.gheg : t.standard}
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-12 text-[15px]">
        {gheg && (
          <span className="fade-in">
            <span className="font-semibold">{t.rule}: </span>
            {t.rules[sentence.rule]}
          </span>
        )}
      </p>
      <Button
        variant="secondary"
        className="mt-1 w-full"
        onClick={() => {
          stopSpeaking();
          setGheg(false);
          setIndex((i) => (i + 1) % sentences.length);
        }}
      >
        {t.nextSentence}
      </Button>
    </>
  );
}

/** Two words, one is Gheg. */
function Game({ lang, t, pairs, onWon }: { lang: Locale; t: T; pairs: GamePair[]; onWon: () => void }) {
  const [round, setRound] = useState<ReturnType<typeof gameRound> | null>(null);
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const begin = () => {
    setRound(gameRound(pairs));
    setIndex(0);
    setRight(0);
    setPicked(null);
  };

  if (!round)
    return (
      <>
        <p className="mb-4 text-[15px] text-muted">{fill(t.gameHint, { goal: GAME_GOAL })}</p>
        <Button className="w-full" onClick={begin}>
          {t.gameStart}
        </Button>
      </>
    );

  if (index >= round.length)
    return (
      <div role="status" className="fade-in flex flex-col items-center gap-2 py-3 text-center">
        <span className={`flex h-16 w-16 items-center justify-center rounded-full ${right >= GAME_GOAL ? "bg-brand-gold text-brand-ink" : "bg-surface-2 text-muted"}`}>
          <Lightbulb aria-hidden="true" className="h-8 w-8" />
        </span>
        <p className="text-[24px] font-bold">{fill(t.gameScore, { n: right, total: round.length })}</p>
        <p className="mb-2 text-[15px] text-muted">{right >= GAME_GOAL ? t.gameWon : fill(t.gameLost, { goal: GAME_GOAL })}</p>
        <Button className="w-full" onClick={begin}>
          {t.gameAgain}
        </Button>
      </div>
    );

  const q = round[index];
  const options = q.ghegFirst ? [q.gheg, q.standard] : [q.standard, q.gheg];
  const choose = (word: string) => {
    if (picked) return;
    setPicked(word);
    if (word !== q.gheg) return;
    const now = right + 1;
    setRight(now);
    if (now === GAME_GOAL) onWon();
  };
  return (
    <>
      <p className="text-[14px] text-muted tabular-nums">{fill(t.gameCount, { n: index + 1, total: round.length })}</p>
      {/* The meaning is Turkish: on the Albanian site the question stands without it. */}
      <p className="mt-3 text-center text-[20px] leading-snug font-semibold">{lang === "tr" ? fill(t.gameQuestion, { word: q.tr }) : t.gameQuestionPlain}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {options.map((word) => {
          const isRight = word === q.gheg;
          return (
            <button
              key={word}
              type="button"
              lang="sq"
              aria-pressed={picked === word}
              onClick={() => choose(word)}
              className={`pressable min-h-20 rounded-2xl px-2 text-[clamp(1.125rem,5.5vw,1.5rem)] font-bold break-words ring-1 ${
                picked && isRight ? "bg-brand-gold text-brand-ink ring-hairline" : picked === word ? "bg-accent-soft text-accent-text ring-2 ring-accent-text" : "bg-surface-2 ring-hairline"
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-3 min-h-12 text-center text-[16px] font-medium">
        {picked && (picked === q.gheg ? fill(t.gameRight, { word: q.standard }) : fill(t.gameWrong, { word: q.gheg }))}
      </p>
      <Button
        className="w-full"
        variant={picked ? "primary" : "secondary"}
        disabled={!picked}
        onClick={() => {
          setPicked(null);
          setIndex((i) => i + 1);
        }}
      >
        {t.gameNext}
      </Button>
    </>
  );
}
