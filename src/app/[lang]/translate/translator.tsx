"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeftRight, BookmarkPlus, Check, CircleAlert, Copy, Flag, Maximize2, Square, Volume2, WifiOff } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { QuickMatches } from "@/components/quick-talk/quick-matches";
import { ShowFullScreen } from "@/components/quick-talk/show-fullscreen";
import { speakAlbanian, speakTurkish, stopSpeaking } from "@/components/quick-talk/speak";
import { useCanPlay } from "@/components/quick-talk/use-can-play";
import { VoiceSearchButton } from "@/components/quick-talk/voice-search";
import { Toast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import type { QuickTalkContent } from "@/lib/content/model";
import { MAX_PHRASE_CHARS } from "@/lib/custom-phrases/merge";
import { saveCustomPhrase, syncCustomPhrasesWithAccount } from "@/lib/custom-phrases/store";
import { callAction } from "@/lib/call-action";
import { SHOWN_FORMS, usePreferences, type AlbanianForm } from "@/lib/preferences";
import { useEarlyInput } from "@/lib/use-early-input";
import { useOnline } from "@/lib/use-online";
import { ErrorText, type Problem } from "./error-text";
import { SignInCard } from "./sign-in-card";
import { submitCorrection, translateText } from "./actions";

type T = Messages["translate"];
type VoiceTexts = { voiceSearch: string; listening: string; voiceError: string; voiceDenied: string };
/** Shared with Quick Talk: the translation can be shown and kept like a phrase. */
type ShowTexts = Pick<Messages["quickTalk"], "fullScreen" | "fullScreenHint" | "rotateHint" | "phrasesFull" | "saveError">;
type Direction = "tr-sq" | "sq-tr";
type Variant = AlbanianForm;
type Result = { source: string; direction: Direction; variant: Variant; translation: string; notes: { term: string; meaning: string }[] };

/** What someone typed before signing in: kept in this tab only, until they are back. */
const DRAFT_KEY = "mirhaba-translate-draft";

function takeDraft(): { text: string; direction: Direction } | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null");
    sessionStorage.removeItem(DRAFT_KEY);
    return typeof draft?.text === "string" && draft.text ? { text: draft.text, direction: draft.direction === "sq-tr" ? "sq-tr" : "tr-sq" } : null;
  } catch {
    return null; // storage blocked: the box simply starts empty
  }
}

export function Translator({
  lang,
  t,
  signedIn,
  voiceTexts,
  showTexts,
  quick,
  freeLimit,
  maxChars,
}: {
  lang: Locale;
  t: T;
  signedIn: boolean;
  voiceTexts: VoiceTexts;
  showTexts: ShowTexts;
  /** Quick Talk: answers at once what it already knows. */
  quick: { content: QuickTalkContent; t: Messages["quickTalk"]; fixTexts: Messages["feedback"]["fix"]; closeLabel: string };
  freeLimit: number;
  maxChars: number;
}) {
  // A Turkish UI most likely wants Turkish → Albanian; an Albanian UI the other way round.
  const [direction, setDirection] = useState<Direction>(lang === "tr" ? "tr-sq" : "sq-tr");
  // The Albanian chosen in Preferences, until another one is picked here.
  const preferred = usePreferences().albanian;
  const [picked, setVariant] = useState<Variant | null>(null);
  const variant = picked ?? preferred;
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<Problem | null>(null);
  const [remaining, setRemaining] = useState<number | null | undefined>(undefined);
  const online = useOnline();
  const [toast, setToast] = useState("");
  const [pending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEarlyInput(() => {
    const draft = takeDraft(); // taken even if it isn't needed, so an old text never comes back later
    const typed = textareaRef.current?.value;
    if (typed) return setText(typed);
    if (draft) {
      setText(draft.text.slice(0, maxChars));
      setDirection(draft.direction);
      return;
    }
    // "Try it in Translate" on a dictionary word: /translate?text=qysh&from=sq
    const query = new URLSearchParams(window.location.search);
    const word = query.get("text")?.trim().slice(0, maxChars);
    if (!word) return;
    setText(word);
    if (query.get("from") === "tr") setDirection("tr-sq");
    if (query.get("from") === "sq") setDirection("sq-tr");
  });

  // On a phone the answer lands below the fold: bring it into view so it doesn't look like nothing happened.
  useEffect(() => {
    if (!result) return;
    // Wait a frame so the card has its full height, then scroll only if part of it is hidden
    // (the bottom tab bar covers the last ~80px on phones).
    const frame = requestAnimationFrame(() => {
      const el = resultRef.current;
      if (!el || el.getBoundingClientRect().bottom <= window.innerHeight - 80) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [result]);

  /** The keyboard of a phone covers what is below the text box: bring the box to the top, so the suggestions under it can be seen. */
  const makeRoom = () => {
    if (!window.matchMedia("(max-width: 767px) and (pointer: coarse)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Once the keyboard is up: before that the page can't scroll far enough.
    setTimeout(() => textareaRef.current?.closest("form")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 300);
  };

  const submit = () => {
    if (pending || !signedIn) return;
    if (!text.trim()) {
      setError("empty");
      textareaRef.current?.focus();
      return;
    }
    setError(null);
    const source = text;
    const dir = direction;
    const style = variant;
    startTransition(async () => {
      const res = await callAction(() => translateText({ lang, text: source, direction: dir, variant: style }), null);
      if (!res) {
        setError("network"); // the text stays in the box: one tap tries again
        return;
      }
      if ("remaining" in res && res.remaining !== undefined) setRemaining(res.remaining);
      if (res.ok) {
        setResult({ source, direction: dir, variant: style, translation: res.translation, notes: res.notes });
      } else {
        setError(res.error);
        setResult(null);
      }
    });
  };

  /** Signing in (or the age question) opens another page: take the text along. */
  const keepDraft = () => {
    try {
      if (text.trim()) sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ text, direction }));
    } catch {
      /* storage blocked: they type it again */
    }
  };

  const swap = () => {
    setDirection((d) => (d === "tr-sq" ? "sq-tr" : "tr-sq"));
    // Translating back: the old result becomes the new input.
    if (result) {
      setText(result.translation);
      setResult(null);
    }
    setError(null);
  };

  const inputLabel = direction === "tr-sq" ? t.inputLabelTr : t.inputLabelSq;

  return (
    <div className="flex flex-col gap-4">
      {/* Direction: one segmented control; switching sides also flips the last result into the input. */}
      <div role="radiogroup" aria-label={t.direction} className="flex rounded-xl bg-surface-2 p-1">
        {(["tr-sq", "sq-tr"] as const).map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={direction === d}
            onClick={() => direction !== d && swap()}
            className={`pressable flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1 text-[14px] leading-tight font-semibold sm:text-[15px] ${
              direction === d ? "bg-surface text-foreground shadow-card" : "text-muted"
            }`}
          >
            {/* The label already says the direction; on phones the icon would only take room from it. */}
            {direction === d && <ArrowLeftRight aria-hidden="true" className="hidden h-4 w-4 shrink-0 text-accent-text sm:block" />}
            {/* Wraps onto two lines on narrow phones instead of being cut to "Türkçe → Arnav…". */}
            <span className="min-w-0 text-center text-balance">{d === "tr-sq" ? t.trToSq : t.sqToTr}</span>
          </button>
        ))}
      </div>

      {direction === "tr-sq" && (
        <div className="fade-in flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span id="variant-label" className="text-[13px] font-medium text-muted">
            {t.style}
          </span>
          <div role="radiogroup" aria-labelledby="variant-label" className="flex rounded-xl bg-surface-2 p-1">
            {SHOWN_FORMS.map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={variant === v}
                onClick={() => setVariant(v)}
                className={`pressable min-h-9 rounded-lg px-3 text-[15px] sm:px-4 font-semibold ${
                  variant === v ? "bg-surface text-foreground shadow-card" : "text-muted"
                }`}
              >
                {t[v]}
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex flex-col gap-3"
      >
        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <label htmlFor="translate-input" className="text-[13px] font-medium text-muted">
              {inputLabel}
            </label>
            <span className="text-[13px] text-muted tabular-nums" aria-hidden="true">
              {t.chars.replace("{n}", String(text.length)).replace("{max}", String(maxChars))}
            </span>
          </div>
          <div className="relative">
            <textarea
              ref={textareaRef}
              id="translate-input"
              lang={direction === "tr-sq" ? "tr" : "sq"}
              value={text}
              onFocus={makeRoom}
              onChange={(e) => {
                setText(e.target.value);
                if (error === "empty" || error === "tooLong") setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
              }}
              maxLength={maxChars}
              rows={4}
              placeholder={direction === "tr-sq" ? t.placeholderTr : t.placeholderSq}
              aria-invalid={error === "empty" || error === "tooLong" || undefined}
              aria-describedby={error ? "translate-error" : undefined}
              className="block w-full resize-y rounded-2xl bg-surface p-4 pr-14 text-[17px] leading-relaxed shadow-card ring-1 ring-hairline transition-shadow duration-150 outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent-text/40 aria-invalid:ring-2 aria-invalid:ring-accent-text"
            />
            <div className="absolute top-2 right-2">
              <VoiceSearchButton
                lang={direction === "tr-sq" ? "tr" : "sq"}
                labels={voiceTexts}
                onResult={(spoken) => {
                  setText((typed) => `${typed.trim()} ${spoken}`.trim().slice(0, maxChars));
                  setError(null);
                }}
                onMessage={setToast}
              />
            </div>
          </div>
          {error && (
            <p id="translate-error" role="alert" className="fade-in mt-2 flex items-start gap-1.5 text-[15px] font-medium text-accent-text">
              <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <ErrorText problem={error} lang={lang} t={t} maxChars={maxChars} back={`/${lang}/translate`} free={remaining === 0} onLeave={keepDraft} />
            </p>
          )}
        </div>

        <QuickMatches text={text} from={direction === "tr-sq" ? "tr" : "sq"} form={variant} lang={lang} title={t.quickTitle} {...quick} />

        {!online && (
          <p className="fade-in flex items-center gap-2 rounded-xl bg-surface-2 px-4 py-3 text-[15px] text-muted">
            <WifiOff aria-hidden="true" className="h-5 w-5 shrink-0" />
            {t.offline}
          </p>
        )}

        {signedIn ? (
          <>
            <Button type="submit" loading={pending} disabled={!online || !text.trim()}>
              {pending ? t.translating : t.submit}
            </Button>
            {typeof remaining === "number" && (
              <p className="text-center text-[13px] text-muted" aria-live="polite">
                {remaining === 1 ? t.leftOne : t.left.replace("{n}", String(remaining))}
              </p>
            )}
          </>
        ) : (
          <SignInCard lang={lang} t={t} freeLimit={freeLimit} next={`/${lang}/translate`} onLeave={keepDraft} />
        )}
      </form>

      <div ref={resultRef} aria-live="polite">
        {pending ? <ResultSkeleton /> : result && <ResultCard key={`${result.source}\n${result.translation}`} result={result} t={t} showTexts={showTexts} onMessage={setToast} />}
      </div>
      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}

function ResultCard({ result, t, showTexts, onMessage }: { result: Result; t: T; showTexts: ShowTexts; onMessage: (message: string) => void }) {
  const [source, target]: [Locale, Locale] = result.direction === "tr-sq" ? ["tr", "sq"] : ["sq", "tr"];
  const canPlay = useCanPlay(result.translation, target);
  const [speaking, setSpeaking] = useState(false);
  const [big, setBig] = useState(false);
  const [saved, setSaved] = useState(false);
  const canSave = result.source.trim().length <= MAX_PHRASE_CHARS && result.translation.length <= MAX_PHRASE_CHARS;
  const [copied, setCopied] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sending, startSending] = useTransition();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.translation);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the text is still selectable */
    }
  };

  useEffect(() => () => stopSpeaking(), []);
  const listen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const done = () => setSpeaking(false);
    setSpeaking(target === "sq" ? speakAlbanian(result.translation, undefined, done) : speakTurkish(result.translation, done));
  };

  /** Keeps it under "My phrases" in Quick Talk, where it also works offline. */
  const keep = async () => {
    setSaved(true); // at once, so a double tap can't save it twice
    const outcome = await saveCustomPhrase({ [source]: result.source, [target]: result.translation } as { tr: string; sq: string });
    if (outcome !== "saved") {
      setSaved(false);
      onMessage(outcome === "full" ? showTexts.phrasesFull : showTexts.saveError);
      return;
    }
    onMessage(t.savedPhrase);
    void syncCustomPhrasesWithAccount();
  };
  const pill = "pressable inline-flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-3.5 text-[15px] font-semibold hover:bg-hairline disabled:opacity-60";

  return (
    <section aria-labelledby="result-heading" className="fade-in overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h2 id="result-heading" className="text-[13px] font-medium text-muted">
            {t.result}
          </h2>
          <button
            type="button"
            onClick={copy}
            className="pressable -mr-2 inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold text-accent-text hover:bg-accent-soft"
          >
            {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Copy aria-hidden="true" className="h-4 w-4" />}
            {copied ? t.copied : t.copy}
          </button>
        </div>
        <p lang={result.direction === "tr-sq" ? "sq" : "tr"} className="mt-1 text-[22px] leading-snug font-semibold break-words select-text">
          {result.translation}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(canPlay || speaking) && (
            <button type="button" onClick={listen} className={pill}>
              {speaking ? <Square aria-hidden="true" className="h-4 w-4" fill="currentColor" /> : <Volume2 aria-hidden="true" className="h-4 w-4" />}
              {speaking ? t.stop : t.listen}
            </button>
          )}
          <button type="button" onClick={() => setBig(true)} className={pill}>
            <Maximize2 aria-hidden="true" className="h-4 w-4" />
            {showTexts.fullScreen}
          </button>
          {canSave && (
            <button type="button" onClick={keep} disabled={saved} className={pill}>
              {saved ? <Check aria-hidden="true" className="h-4 w-4" /> : <BookmarkPlus aria-hidden="true" className="h-4 w-4" />}
              {saved ? t.savedPhrase : t.savePhrase}
            </button>
          )}
        </div>
      </div>
      {big && (
        <ShowFullScreen
          text={result.translation}
          sub={result.source}
          lang={target}
          subLang={source}
          hint={showTexts.fullScreenHint}
          rotateHint={showTexts.rotateHint}
          onClose={() => setBig(false)}
        />
      )}

      {result.notes.length > 0 && (
        <div className="border-t border-hairline px-4 py-3">
          <h3 className="text-[13px] font-medium text-muted">{t.notes}</h3>
          <ul className="mt-1 space-y-1">
            {result.notes.map((n) => (
              <li key={n.term} className="text-[15px]">
                <span className="font-semibold">{n.term}</span> = {n.meaning}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-hairline px-4 py-2">
        {sent ? (
          <p role="status" className="fade-in flex items-center gap-2 py-2 text-[15px] text-muted">
            <Check aria-hidden="true" className="h-4 w-4 text-accent-text" />
            {t.wrongThanks}
          </p>
        ) : reporting ? (
          <form
            className="fade-in flex flex-col gap-2 py-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!suggestion.trim()) return;
              setFailed(false);
              startSending(async () => {
                const res = await callAction(
                  () =>
                    submitCorrection({
                      direction: result.direction,
                      variant: result.variant,
                      source: result.source,
                      translation: result.translation,
                      suggestion,
                    }),
                  { ok: false },
                );
                if (res.ok) setSent(true);
                else setFailed(true);
              });
            }}
          >
            <label htmlFor="correction" className="text-[13px] font-medium text-muted">
              {t.wrongLabel}
            </label>
            <textarea
              id="correction"
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              maxLength={1000}
              rows={2}
              placeholder={t.wrongPlaceholder}
              className="w-full rounded-xl bg-surface-2 p-3 text-[17px] outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent-text/40"
            />
            {failed && (
              <p role="alert" className="fade-in flex items-center gap-1.5 text-[13px] font-medium text-accent-text">
                <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
                {t.wrongFailed}
              </p>
            )}
            <Button type="submit" variant="secondary" loading={sending} disabled={!suggestion.trim()} className="self-end">
              {t.wrongSend}
            </Button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="pressable inline-flex h-11 items-center gap-2 text-[15px] text-muted hover:text-foreground"
          >
            <Flag aria-hidden="true" className="h-4 w-4" />
            {t.wrong}
          </button>
        )}
      </div>
    </section>
  );
}

function ResultSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
      <div className="skeleton h-3.5 w-16 rounded" />
      <div className="mt-3 space-y-2">
        <div className="skeleton h-6 w-11/12 rounded" />
        <div className="skeleton h-6 w-3/5 rounded" />
      </div>
    </div>
  );
}
