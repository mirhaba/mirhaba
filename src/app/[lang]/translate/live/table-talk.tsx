"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Volume2, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { speakAlbanian, speakTurkish, stopSpeaking } from "@/components/quick-talk/speak";
import type { QuickTalkContent } from "@/lib/content/model";
import { readPreferences } from "@/lib/preferences";
import { sayables, type Sayable } from "@/lib/quick-talk/find";

type Mine = Messages["live"]["mine"];
type Topic = { slug: string; name: Record<Locale, string> };
type Asked = { by: Locale; say: Sayable; answer?: Sayable };

const otherOf = (side: Locale): Locale => (side === "tr" ? "sq" : "tr");
/** Answers for sentences that have no reply buttons of their own. */
const USUAL_ANSWERS = ["yes", "no", "wait"];

/**
 * One phone flat on the table between two people. Each half of the screen is in the language of the person sitting there, the far half
 * upside down. One taps a sentence, the other reads it in their language (and hears it) and taps an answer. Only sentences from Quick
 * Talk, so it needs no microphone, no account and no internet once the page is open.
 */
export function TableTalk({
  lang,
  t,
  sides,
  content,
  onClose,
}: {
  lang: Locale;
  t: Pick<Messages["live"], "tableTitle" | "tableTopics" | "tableClose">;
  sides: Record<Locale, Mine>;
  content: QuickTalkContent;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form] = useState(() => readPreferences().albanian);
  const all = useMemo(() => sayables(content), [content]);
  const topics: Topic[] = useMemo(() => content.categories.filter((c) => c.phrases.length > 0).map(({ slug, name }) => ({ slug, name })), [content]);
  /** One topic for both: they talk about the same thing. */
  const [topic, setTopic] = useState(topics[0]?.slug ?? "");
  /** Who is choosing a sentence; null while one is on the table. */
  const [choosing, setChoosing] = useState<Locale | null>(lang);
  const [asked, setAsked] = useState<Asked | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    dialog?.focus(); // not the first button in it: that one is on the other person's side
    return () => stopSpeaking();
  }, []);

  const words = (say: Sayable, side: Locale) => (side === "tr" ? say.tr : say.sq[form]);
  const speak = (say: Sayable, side: Locale) => {
    if (side === "tr") speakTurkish(say.tr);
    else speakAlbanian(say.sq[form], say.audio[form]);
  };
  const ask = (by: Locale, say: Sayable) => {
    setAsked({ by, say });
    setChoosing(null);
    speak(say, otherOf(by));
  };
  const answer = (say: Sayable) => {
    if (!asked) return;
    setAsked({ ...asked, answer: say });
    speak(say, asked.by);
  };
  const choose = (side: Locale) => {
    stopSpeaking();
    setAsked(null);
    setChoosing(side);
  };
  const answersTo = (say: Sayable) => {
    const ids = [...new Set([...(say.replies.length ? say.replies : USUAL_ANSWERS), "dontUnderstand"])];
    return ids.map((id) => all.find((s) => s.key === `reply:${id}`)).filter((s) => !!s);
  };

  const half = (side: Locale) => {
    const mine = sides[side];
    const button = "pressable inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-semibold";
    if (choosing === side)
      return (
        <>
          <div role="group" aria-label={t.tableTopics} className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto px-3 pt-3 pb-1">
            {topics.map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={c.slug === topic}
                onClick={() => setTopic(c.slug)}
                className={`pressable min-h-10 shrink-0 rounded-full px-3.5 text-[14px] font-semibold ${c.slug === topic ? "bg-accent text-on-accent" : "bg-surface text-foreground ring-1 ring-hairline"}`}
              >
                {c.name[side]}
              </button>
            ))}
          </div>
          <p className="shrink-0 px-4 pt-1 text-[13px] text-muted">{mine.tableChoose}</p>
          <ul key={topic} tabIndex={0} aria-label={mine.tableChoose} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain p-3 pt-2">
            {all
              .filter((s) => s.category === topic)
              .map((s) => (
                <li key={s.key}>
                  <button type="button" onClick={() => ask(side, s)} className="pressable min-h-11 w-full rounded-xl bg-surface px-3.5 py-2.5 text-left text-[16px] leading-snug font-medium break-words ring-1 ring-hairline">
                    {words(s, side)}
                  </button>
                </li>
              ))}
          </ul>
        </>
      );
    if (!asked)
      return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto p-5 text-center">
          <p className="max-w-xs text-[17px] text-muted">{mine.tableIdle}</p>
          <button type="button" onClick={() => choose(side)} className={`${button} bg-surface text-accent-text ring-1 ring-hairline`}>
            <MessageCircle aria-hidden="true" className="h-4 w-4" />
            {mine.tableStart}
          </button>
        </div>
      );
    if (asked.by === side)
      return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto p-4 text-center">
          <p className="text-[15px] text-muted">{words(asked.say, side)}</p>
          <div role="status" className="flex min-h-16 flex-col items-center justify-center">
            {asked.answer ? (
              <>
                <span className="text-[13px] font-semibold text-accent-text">{mine.tableAnswer}</span>
                <span className="text-[30px] leading-tight font-bold break-words">{words(asked.answer, side)}</span>
              </>
            ) : (
              <span className="text-[17px] font-medium">{mine.tableWaiting}</span>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => speak(asked.say, otherOf(side))} className={`${button} bg-surface ring-1 ring-hairline`}>
              <Volume2 aria-hidden="true" className="h-4 w-4" />
              {mine.tableReplay}
            </button>
            <button type="button" onClick={() => choose(side)} className={`${button} bg-accent text-on-accent`}>
              {mine.tableNext}
            </button>
          </div>
        </div>
      );
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <p role="status" className="my-auto text-center text-[clamp(1.5rem,7.5vw,2.25rem)] leading-tight font-bold break-words">
          {words(asked.say, side)}
        </p>
        <div>
          <p className="mb-1.5 text-center text-[13px] text-muted">{mine.tableReply}</p>
          <div className="grid grid-cols-2 gap-2">
            {answersTo(asked.say).map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={asked.answer?.key === s.key}
                onClick={() => answer(s)}
                className={`pressable min-h-12 rounded-xl px-2 py-1.5 text-[17px] leading-tight font-semibold ${
                  asked.answer?.key === s.key ? "bg-accent text-on-accent" : "bg-surface ring-1 ring-hairline"
                }`}
              >
                {words(s, side)}
              </button>
            ))}
          </div>
          {asked.answer && (
            <button type="button" onClick={() => choose(side)} className={`${button} fade-in mt-2 w-full text-accent-text`}>
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              {mine.tableStart}
            </button>
          )}
        </div>
      </div>
    );
  };

  const far = otherOf(lang);
  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      onClose={onClose}
      aria-label={t.tableTitle}
      className="sheet m-0 h-[calc(100dvh/var(--zoom))] max-h-none w-full max-w-none bg-background p-0 text-foreground outline-none sm:m-auto sm:h-[calc(92dvh/var(--zoom))] sm:max-w-md sm:rounded-3xl sm:shadow-float"
    >
      <div className="flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <section lang={far} className="flex min-h-0 flex-1 basis-0 rotate-180 flex-col bg-surface-2">
          {half(far)}
        </section>
        <form method="dialog" className="flex shrink-0 items-center justify-between gap-2 border-y border-hairline bg-background px-4">
          <span className="text-[14px] font-medium text-muted">{t.tableTitle}</span>
          <button type="submit" className="pressable inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-accent-text">
            <X aria-hidden="true" className="h-4 w-4" />
            {t.tableClose}
          </button>
        </form>
        <section lang={lang} className="flex min-h-0 flex-1 basis-0 flex-col">
          {half(lang)}
        </section>
      </div>
    </dialog>
  );
}
