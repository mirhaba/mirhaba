"use client";

import { useEffect, useRef, useState } from "react";
import { Lightbulb, Volume2, X } from "lucide-react";
import { audioReady, hasSound, speakAlbanian, speakTurkish } from "@/components/quick-talk/speak";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import type { Course } from "@/lib/learn/course";
import { boldParts, parseGuide } from "@/lib/learn/guide";
import { columnsToHear, isAlphabet, spokenOf } from "@/lib/learn/guide-sounds";
import { nativeOf } from "./exercises";

type T = Messages["learn"]["player"];

/** `swap`: examples are written Albanian = Turkish; in the Turkish course the Turkish line comes first. */
export type GuideText = { source: string; swap?: boolean };

const Rich = ({ text }: { text: string }) => boldParts(text).map(([part, bold], i) => (bold ? <strong key={i}>{part}</strong> : part));

/** The text with a speaker behind it; a tap anywhere on it plays the sound. */
function Heard({ text, course, t }: { text: string; course: Course; t: T }) {
  const said = spokenOf(text, course);
  return (
    <button
      type="button"
      onClick={() => (course === "sq" ? speakAlbanian(said) : speakTurkish(said))}
      className="pressable -mx-2 inline-flex min-h-11 items-center gap-1 rounded-xl sm:gap-2 px-2 text-left hover:bg-surface-2"
    >
      <span lang={course}>
        <Rich text={text} />
      </span>
      <Volume2 aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-accent-text" />
      <span className="sr-only">: {t.listen}</span>
    </button>
  );
}

/** The rules of a grammar lesson: headings, tables and examples (marks: src/lib/learn/guide.ts), with a speaker where there is a sound. */
export function Guide({ source, lang, course, swap, t }: GuideText & { lang: Locale; course: Course; t: T }) {
  // The list of sounds arrives a moment after the page.
  const [soundsKnown, setSoundsKnown] = useState(false);
  useEffect(() => {
    let alive = true;
    void audioReady().then(() => alive && setSoundsKnown(true));
    return () => {
      alive = false;
    };
  }, []);
  const canHear = (said: string) => soundsKnown && !!said && hasSound(said, course);
  return (
    <div lang={lang} className="flex flex-col gap-4 text-[17px] leading-relaxed">
      {parseGuide(source).map((block, i) => {
        switch (block.kind) {
          case "heading":
            return (
              <h3 key={i} className="mt-2 text-[20px] leading-tight font-bold">
                <Rich text={block.text} />
              </h3>
            );
          case "text":
            return (
              <p key={i}>
                <Rich text={block.text} />
              </p>
            );
          case "list":
            return (
              <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-accent-text">
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Rich text={item} />
                  </li>
                ))}
              </ul>
            );
          case "table": {
            const heard = columnsToHear(block, course, canHear);
            const letters = isAlphabet(block, course); // its rows are as high as a button from the start, so nothing jumps
            return (
              // Wide tables scroll inside their own box, so the page never moves sideways on a phone.
              <div key={i} tabIndex={0} className="overflow-x-auto rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
                <table className="w-full border-collapse text-left text-[15px] leading-snug">
                  <thead>
                    <tr className="bg-surface-2">
                      {block.head.map((cell, j) => (
                        <th key={j} scope="col" className="px-3 py-2 text-[13px] font-semibold text-muted">
                          <Rich text={cell} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, j) => (
                      <tr key={j} className="border-t border-hairline">
                        {row.map((cell, k) => (
                          <td key={k} className={letters ? `h-12 px-3 align-middle ${k ? "" : "whitespace-nowrap"}` : `px-3 ${heard[k] ? "align-middle" : "py-2 align-top"}`}>
                            {heard[k] && canHear(spokenOf(cell, course)) ? <Heard text={cell} course={course} t={t} /> : <Rich text={cell} />}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          case "examples":
            return (
              <ul key={i} className="space-y-2 border-l-2 border-accent-text pl-4">
                {(swap ? block.items.map((e) => ({ text: e.meaning, meaning: e.text })) : block.items).map((item, j) => (
                  <li key={j}>
                    <span lang={course} className="block font-semibold">
                      {canHear(spokenOf(item.text, course)) ? <Heard text={item.text} course={course} t={t} /> : <Rich text={item.text} />}
                    </span>
                    {item.meaning && (
                      <span lang={nativeOf(course)} className="block text-[15px] text-muted">
                        <Rich text={item.meaning} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            );
          case "tip":
            return (
              <p key={i} className="flex items-start gap-3 rounded-2xl bg-accent-soft px-4 py-3 text-[15px]">
                <Lightbulb aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-accent-text" />
                <span>
                  <Rich text={block.text} />
                </span>
              </p>
            );
        }
      })}
    </div>
  );
}

/** The same page during the exercises, to look a rule up without losing the place. */
export function GuideDialog({ title, source, swap, lang, course, t, onClose }: GuideText & { title: string; lang: Locale; course: Course; t: T; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="guide-title"
      className="sheet m-0 mt-auto h-[calc(100dvh/var(--zoom))] max-h-none w-full max-w-none bg-background p-0 text-foreground sm:m-auto sm:h-auto sm:max-h-[calc(90dvh/var(--zoom))] sm:max-w-xl sm:rounded-3xl sm:shadow-float"
    >
      <div className="flex flex-col gap-4 px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <form method="dialog" className="sticky top-0 z-10 -mx-5 flex items-center gap-2 bg-background px-5 py-1">
          <h2 id="guide-title" className="min-w-0 flex-1 text-[20px] leading-tight font-bold">
            {title}
          </h2>
          <button type="submit" aria-label={t.guideClose} className="pressable -mr-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:text-foreground">
            <X aria-hidden="true" className="h-6 w-6" />
          </button>
        </form>
        <Guide source={source} swap={swap} lang={lang} course={course} t={t} />
      </div>
    </dialog>
  );
}
