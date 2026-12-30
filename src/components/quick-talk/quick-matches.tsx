"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ChevronRight, Zap } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { indexPhrases, type Phrase, type QuickTalkContent } from "@/lib/content/model";
import type { AlbanianForm } from "@/lib/preferences";
import type { Sayable } from "@/lib/quick-talk/find";
import { PhraseSheet } from "./phrase-sheet";
import { useFinder } from "./use-finder";

/**
 * While someone types in Translate: sentences Quick Talk already has, at once and without an account. A tap opens the sentence as in
 * Quick Talk (big, read aloud, with reply buttons). It only suggests: what the person means, they choose.
 */
export function QuickMatches({
  text,
  from,
  form,
  lang,
  content,
  title,
  t,
  fixTexts,
  closeLabel,
}: {
  text: string;
  /** The language being typed. */
  from: Locale;
  form: AlbanianForm;
  lang: Locale;
  content: QuickTalkContent;
  title: string;
  t: Messages["quickTalk"];
  fixTexts: Messages["feedback"]["fix"];
  closeLabel: string;
}) {
  const find = useFinder(content);
  const typed = useDeferredValue(text);
  const phrases = useMemo(() => indexPhrases(content.categories), [content]);
  // A long text is something to translate, not a sentence of Quick Talk.
  const hits = useMemo(() => (find && typed.length <= 90 ? find(typed, from, { limit: 3, min: 0.5, typing: true }) : []), [find, typed, from]);
  const [open, setOpen] = useState<Sayable | null>(null);
  const target: Locale = from === "tr" ? "sq" : "tr";
  const words = (say: Sayable, language: Locale) => (language === "tr" ? say.tr : say.sq[form]);
  const phraseOf = (say: Sayable): Phrase =>
    (say.phraseId && phrases[say.phraseId]?.phrase) || { id: say.key, tr: say.tr, sq: say.sq.standard, sqGheg: say.sq.gheg, sqKosovo: say.sq.kosovan };

  return (
    <>
      {hits.length > 0 && (
        <section aria-label={title} className="fade-in overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
          <h2 className="flex items-center gap-1.5 px-4 pt-3 pb-1 text-[13px] font-semibold text-accent-text">
            <Zap aria-hidden="true" className="h-4 w-4" />
            {title}
          </h2>
          <ul>
            {hits.map(({ say }) => (
              <li key={say.key} className="border-t border-hairline first:border-t-0">
                <button type="button" onClick={() => setOpen(say)} className="pressable flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-surface-2">
                  <span className="min-w-0 flex-1">
                    <span lang={target} className="block text-[17px] leading-snug font-semibold break-words">
                      {words(say, target)}
                    </span>
                    <span lang={from} className="block text-[14px] leading-snug break-words text-muted">
                      {words(say, from)}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted/60" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {open && (
        <PhraseSheet
          key={open.key}
          phrase={phraseOf(open)}
          option={open.option}
          replies={content.replies}
          lang={lang}
          t={t}
          fixTexts={open.phraseId ? fixTexts : undefined}
          closeLabel={closeLabel}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}
