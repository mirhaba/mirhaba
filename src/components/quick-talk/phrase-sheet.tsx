"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Pencil, Square, Volume2, VolumeX } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { albanianIn, fillSlot, formsOf, phraseIn, type Phrase, type QuickTalkContent, type Reply } from "@/lib/content/model";
import { albanianReading, turkishReading } from "@/lib/text";
import { usePreferences, type AlbanianForm } from "@/lib/preferences";
import { SuggestFix } from "@/components/feedback/suggest-fix";
import { speakAlbanian, speakTurkish, stopSpeaking } from "./speak";
import { ShowFullScreen } from "./show-fullscreen";
import { useCanPlay } from "./use-can-play";

type T = Messages["quickTalk"];

/**
 * "Show this to the other person": their language is the one big thing on screen, Play (in their language)
 * is the one primary action, and the reply board is for them to tap; the answer appears in yours.
 * Turkish speakers (/tr) talk to a Kosovan, so "their" language is Albanian; for Albanian speakers (/sq)
 * everything is the other way round.
 * Albanian shows in the form chosen in Preferences; the switch changes it for this phrase only.
 */
export function PhraseSheet({
  phrase: original,
  option: firstOption = 0,
  replies,
  lang,
  t,
  fixTexts,
  closeLabel,
  onClose,
  onEdit,
}: {
  phrase: Phrase;
  /** Fill-in option chosen at first. */
  option?: number;
  /** All reply buttons by id (from the database). */
  replies: QuickTalkContent["replies"];
  lang: Locale;
  t: T;
  /** Shows "Would you say it differently?" at the end; missing for own phrases. */
  fixTexts?: Messages["feedback"]["fix"];
  closeLabel: string;
  onClose: () => void;
  /** Own phrases only: opens the editor. */
  onEdit?: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const prefs = usePreferences();
  const [form, setForm] = useState<AlbanianForm>(prefs.albanian);
  const phrase = phraseIn(original, form);
  const forms = formsOf(original);
  /** What is on screen: the standard text where the chosen form has none of its own. */
  const shownForm = forms.includes(form) ? form : "standard";
  const formNames: Record<AlbanianForm, string> = { standard: t.formStandard, gheg: t.formGheg, kosovan: t.formKosovan };
  const [slotIndex, setSlotIndex] = useState(firstOption);
  const [answer, setAnswer] = useState<Reply | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [big, setBig] = useState(false);
  /** The language of the person across the counter. */
  const theirs: Locale = lang === "tr" ? "sq" : "tr";

  const option = phrase.slot?.[slotIndex];
  const sq = fillSlot(phrase.sq, option?.sq);
  const tr = fillSlot(phrase.tr, option?.tr);
  // A recording is of the whole phrase, so with fill-in options it would say the wrong option:
  // those always use the generated audio for the filled-in text.
  const recorded = phrase.slot?.length ? undefined : phrase.audio;
  const replyButtons = (phrase.replies ?? []).map((id) => replies[id]).filter(Boolean);
  const shown = theirs === "sq" ? sq : tr;
  const meaning = theirs === "sq" ? tr : sq;
  const canPlay = useCanPlay(shown, theirs, { recorded: theirs === "sq" && !!recorded, initial: true });

  const play = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const done = () => setSpeaking(false);
    setSpeaking(theirs === "sq" ? speakAlbanian(sq, recorded, done) : speakTurkish(tr, done));
  };

  /** Another option is another sentence: stop reading the old one, and let the button say "Play" again. */
  const chooseOption = (index: number) => {
    stopSpeaking();
    setSpeaking(false);
    setSlotIndex(index);
  };

  /** Standard, Gheg or Prishtina: other words, so stop reading the old ones. */
  const switchForm = (next: AlbanianForm) => {
    stopSpeaking();
    setSpeaking(false);
    setForm(next);
  };

  /** They tapped an answer: show it, and read it out in the language of the person holding the phone. */
  const chooseAnswer = (reply: Reply) => {
    setAnswer(reply);
    setSpeaking(false);
    if (lang === "tr") speakTurkish(reply.tr);
    else speakAlbanian(albanianIn(reply, form));
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => stopSpeaking();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="phrase-shown"
      className="sheet m-0 mt-auto h-[calc(100dvh/var(--zoom))] max-h-none w-full max-w-none bg-background p-0 text-foreground sm:m-auto sm:h-auto sm:max-h-[calc(90dvh/var(--zoom))] sm:max-w-lg sm:rounded-3xl sm:shadow-float"
    >
      <div className="flex min-h-full flex-col gap-5 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex h-11 shrink-0 items-center gap-1">
          <p className="flex-1 text-[15px] font-medium text-muted">{t.showTitle}</p>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="pressable inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-muted hover:text-foreground"
            >
              <Pencil aria-hidden="true" className="h-4 w-4" />
              {t.edit}
            </button>
          )}
          <form method="dialog">
            <button type="submit" className="pressable -mr-3 h-11 rounded-full px-3 text-[17px] font-semibold text-accent-text">
              {closeLabel}
            </button>
          </form>
        </div>

        <div className="rounded-3xl bg-surface p-6 shadow-card ring-1 ring-hairline">
          {forms.length > 1 && (
            <div role="radiogroup" aria-label={t.formLabel} className="-mx-2 -mt-2 mb-4 flex rounded-xl bg-surface-2 p-1">
              {forms.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={f === shownForm}
                  onClick={() => f !== shownForm && switchForm(f)}
                  className={`pressable min-h-10 min-w-0 flex-1 rounded-lg px-1.5 py-1 text-[14px] leading-tight font-semibold ${
                    f === shownForm ? "bg-surface text-foreground shadow-card" : "text-muted"
                  }`}
                >
                  {formNames[f]}
                </button>
              ))}
            </div>
          )}
          {/* Scales down on narrow phones so long words ("Përshëndetje") stay whole on the screen shown to the other person. */}
          <p id="phrase-shown" lang={theirs} className="text-[clamp(1.75rem,10vw,2.5rem)] leading-[1.1] font-bold break-words">
            {shown}
          </p>
          {/* How to say it, spelled in the reader's own language ("Jom te dera" → "yom te dera"). */}
          {prefs.showReading && (
            <p className="mt-2 text-[17px] text-muted">
              <span className="sr-only">{t.reading}: </span>
              {theirs === "sq" ? albanianReading(sq) : turkishReading(tr)}
            </p>
          )}
          <p lang={lang} className="mt-5 border-t border-hairline pt-4 text-[20px]">
            {meaning}
          </p>
        </div>

        {phrase.slot && (
          <div role="radiogroup" aria-label={t.chooseOption} className="flex rounded-xl bg-surface-2 p-1">
            {phrase.slot.map((o, i) => (
              <button
                key={o.sq}
                type="button"
                role="radio"
                aria-checked={i === slotIndex}
                onClick={() => chooseOption(i)}
                className={`pressable h-11 flex-1 rounded-lg px-3 text-[17px] font-semibold ${
                  i === slotIndex ? "bg-surface text-foreground shadow-card" : "text-muted"
                }`}
              >
                {lang === "tr" ? o.tr : o.sq}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setBig(true)}
          className="pressable flex h-12 items-center justify-center gap-2 rounded-2xl bg-surface text-[16px] font-semibold shadow-card ring-1 ring-hairline hover:bg-surface-2"
        >
          <Maximize2 aria-hidden="true" className="h-5 w-5 text-accent-text" />
          {t.fullScreen}
        </button>

        {canPlay || speaking ? (
          <button
            type="button"
            onClick={play}
            className="pressable flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-accent text-[17px] font-semibold text-on-accent hover:bg-accent-pressed"
          >
            {speaking ? (
              <Square aria-hidden="true" className="h-5 w-5" fill="currentColor" />
            ) : (
              <Volume2 aria-hidden="true" className="h-5 w-5" />
            )}
            {speaking ? t.stop : t.play}
          </button>
        ) : (
          <p className="flex items-center gap-2.5 rounded-2xl bg-surface-2 px-4 py-3 text-[15px] text-muted">
            <VolumeX aria-hidden="true" className="h-5 w-5 shrink-0" />
            {theirs === "sq" ? t.noVoice : t.noVoiceTr}
          </p>
        )}

        {replyButtons.length > 0 && (
          <section aria-labelledby="reply-heading" className="mt-auto pt-2">
            {/* Written for the other person, in their language; the line underneath is for you. */}
            <h2 id="reply-heading" lang={theirs} className="text-[20px] font-semibold">
              {theirs === "sq" ? t.replyHintSq : t.replyHintTr}
            </h2>
            <p className="mb-3 text-[15px] text-muted">{t.replyHint}</p>
            <div className="grid grid-cols-2 gap-2">
              {replyButtons.map((r, i) => {
                const selected = answer?.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => chooseAnswer(r)}
                    style={{ "--i": i } as React.CSSProperties}
                    className={`fade-in pressable min-h-14 rounded-2xl px-3 py-2 text-[20px] font-semibold ${
                      selected
                        ? "bg-accent-soft text-accent-text ring-2 ring-accent-text"
                        : "bg-surface shadow-card ring-1 ring-hairline hover:bg-surface-2"
                    }`}
                  >
                    <span lang={theirs}>{theirs === "sq" ? albanianIn(r, form) : r.tr}</span>
                  </button>
                );
              })}
            </div>
            <div role="status" aria-live="assertive" className="mt-3 min-h-[60px]">
              {answer && (
                <p key={answer.id} className="fade-in rounded-2xl bg-accent-soft px-4 py-3 text-center">
                  <span className="block text-[13px] font-medium text-accent-text">{t.theyAnswered}</span>
                  <span lang={lang} className="block text-[24px] font-bold">
                    {lang === "sq" ? albanianIn(answer, form) : answer.tr}
                  </span>
                </p>
              )}
            </div>
          </section>
        )}

        {fixTexts && <SuggestFix lang={lang} t={fixTexts} topic="quickTalk" item={{ id: `phrase:${phrase.id}`, text: `${tr} → ${sq}` }} />}
      </div>
      {big && (
        <ShowFullScreen
          text={shown}
          sub={meaning}
          lang={theirs}
          subLang={lang}
          hint={t.fullScreenHint}
          rotateHint={t.rotateHint}
          onClose={() => setBig(false)}
        />
      )}
    </dialog>
  );
}
