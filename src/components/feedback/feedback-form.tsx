"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useTransition } from "react";
import { BookOpen, Check, CircleAlert, GraduationCap, Languages, Lightbulb, Mail, MessageCircle, Share2, type LucideIcon } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { business } from "@/lib/business";
import {
  FEEDBACK_TOPICS,
  feedbackMailto,
  feedbackPath,
  isFeedbackTopic,
  MAX_FEEDBACK_CHARS,
  speaksOf,
  type BetaFeature,
  type FeedbackTopic,
} from "@/lib/feedback";
import { sendFeedback, type FeedbackResult } from "@/lib/feedback-action";
import { Confetti } from "@/components/confetti";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { BUBBLE } from "./bilingual-invite";

type T = Messages["feedback"];
type Problem = Exclude<FeedbackResult, { ok: true }>["error"];
type Spoken = { tr: boolean; sq: boolean };

const TOPIC_ICONS: Record<FeedbackTopic, LucideIcon> = {
  general: Lightbulb,
  quickTalk: MessageCircle,
  translate: Languages,
  learn: GraduationCap,
  dictionary: BookOpen,
};
const LANGUAGE_NAMES = { tr: "Türkçe", sq: "Shqip" } as const;

/**
 * The beta feedback form: which languages you speak, what it's about, your message. No account needed.
 * If saving fails the text stays in the form and can be sent by email instead.
 */
export function FeedbackForm({
  lang,
  t,
  featureNames,
  sentence,
}: {
  lang: Locale;
  t: T;
  /** The features' names as they appear in the menu. */
  featureNames: Record<BetaFeature, string>;
  /** The half-Turkish, half-Albanian sentence, used as the text when someone shares the page. */
  sentence: string[];
}) {
  // Unique per copy: after a language switch Next.js keeps the other language's form in the page, hidden.
  const id = useId();
  // Whoever reads this page in Turkish speaks Turkish: one bubble starts lit, the other is one tap away.
  const [spoken, setSpoken] = useState<Spoken>({ tr: lang === "tr", sq: lang === "sq" });
  const [topic, setTopic] = useState<FeedbackTopic>("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<Problem | null>(null);
  const [sent, setSent] = useState(false);
  /** False until this code runs in the browser: sent before that, the form would only reload the page and lose the text. */
  const [ready, setReady] = useState(false);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const both = spoken.tr && spoken.sq;

  // Runs once the page is interactive, and again when Next.js shows this kept page a second time.
  useEffect(() => {
    const timer = setTimeout(() => {
      // On a slow connection people tap and type before this code has loaded. The next render would put
      // our (empty) state back into the fields, so take over what they entered first.
      const fields = form.current;
      const isOn = (value: string) => !!fields?.querySelector<HTMLInputElement>(`input[value="${value}"]`)?.checked;
      if (fields) {
        setSpoken({ tr: isOn("tr"), sq: isOn("sq") });
        setMessage(messageInput.current?.value ?? "");
        setEmail(emailInput.current?.value ?? "");
      }
      // The Beta note on a feature links here with ?about=<feature>. Read in the browser, so the page stays static.
      const about = new URLSearchParams(window.location.search).get("about");
      const picked = isFeedbackTopic(about) ? about : FEEDBACK_TOPICS.find(isOn);
      if (picked) setTopic(picked);
      setReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Next.js keeps a page's state for a while after leaving it. Unsent drafts should survive that, but
  // whoever comes back after sending wants the form, not the old "thank you".
  useLayoutEffect(() => () => setSent(false), []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (pending) return;
    if (!message.trim()) {
      setError("empty");
      messageInput.current?.focus();
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await sendFeedback({ lang, topic, speaks: speaksOf(spoken), message, email, item: null }).catch(
        (): FeedbackResult => ({ ok: false, error: "failed" }), // offline, or the site was updated meanwhile
      );
      if (result.ok) {
        setSent(true);
        setMessage("");
        setEmail("");
        return;
      }
      setError(result.error);
      if (result.error === "empty") messageInput.current?.focus();
      if (result.error === "invalidEmail") emailInput.current?.focus();
    });
  };

  if (sent) return <Thanks lang={lang} t={t} both={both} sentence={sentence} onAnother={() => setSent(false)} />;

  return (
    <form ref={form} noValidate onSubmit={submit} className="flex flex-col gap-7 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-hairline sm:p-6">
      <fieldset>
        <legend className="text-[17px] font-semibold">{t.languagesLabel}</legend>
        <div className="relative mt-1 grid max-w-sm grid-cols-2 gap-3 pt-10">
          <Bridge lit={both} />
          {(["tr", "sq"] as const).map((code) => (
            <label key={code} className="relative block">
              <input
                type="checkbox"
                value={code}
                checked={spoken[code]}
                onChange={(e) => {
                  const on = e.target.checked;
                  setSpoken((now) => ({ ...now, [code]: on }));
                }}
                className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              />
              <span
                lang={code}
                className={`flex h-14 items-center justify-center gap-1.5 text-[18px] font-bold transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent-text)] motion-reduce:transition-none ${BUBBLE[code].shape} ${
                  spoken[code] ? BUBBLE[code].color : "bg-surface-2 text-muted ring-1 ring-hairline"
                }`}
              >
                {spoken[code] && <Check aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={3} />}
                {LANGUAGE_NAMES[code]}
              </span>
            </label>
          ))}
        </div>
        <p aria-live="polite" className={`mt-2.5 text-[14px] ${both ? "font-semibold text-foreground" : "text-muted"}`}>
          {both ? t.languagesBoth : t.languagesHint}
        </p>
      </fieldset>

      <fieldset>
        <legend className="text-[17px] font-semibold">{t.topicLabel}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {FEEDBACK_TOPICS.map((value) => {
            const Icon = TOPIC_ICONS[value];
            return (
              <label key={value} className="relative block">
                <input
                  type="radio"
                  name="feedback-topic"
                  value={value}
                  checked={topic === value}
                  onChange={() => setTopic(value)}
                  className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                />
                <span className="flex h-11 items-center gap-2 rounded-full bg-surface-2 px-4 text-[15px] font-medium ring-1 ring-hairline transition-colors duration-150 peer-checked:bg-accent peer-checked:text-on-accent peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent-text)] motion-reduce:transition-none">
                  <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                  {value === "general" ? t.general : featureNames[value]}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-message`} className="text-[17px] font-semibold">
          {t.messageLabel}
        </label>
        <p id={`${id}-prompt`} className="mt-0.5 text-[15px] text-muted">
          {t.prompts[topic]}
        </p>
        <textarea
          ref={messageInput}
          id={`${id}-message`}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error === "empty") setError(null);
          }}
          readOnly={pending}
          rows={5}
          maxLength={MAX_FEEDBACK_CHARS}
          placeholder={both ? t.placeholderBoth : t.placeholder}
          aria-invalid={error === "empty" || undefined}
          aria-describedby={`${id}-prompt ${id}-languages${error === "empty" ? ` ${id}-error` : ""}`}
          className="mt-2.5 block w-full resize-y rounded-2xl bg-surface-2 p-4 text-[17px] leading-relaxed transition-shadow duration-150 outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent-text/40 aria-invalid:ring-2 aria-invalid:ring-accent-text"
        />
        {error === "empty" && (
          <p id={`${id}-error`} role="alert" className="fade-in mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-accent-text">
            <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
            {t.errors.empty}
          </p>
        )}
        <p id={`${id}-languages`} className="mt-1.5 flex justify-between gap-3 text-[13px] text-muted">
          {t.messageLanguages}
          {message.length > MAX_FEEDBACK_CHARS * 0.8 && (
            <span className="shrink-0 tabular-nums">
              {message.length} / {MAX_FEEDBACK_CHARS}
            </span>
          )}
        </p>
      </div>

      <Field
        ref={emailInput}
        id={`${id}-email`}
        type="email"
        inputMode="email"
        autoComplete="email"
        maxLength={254}
        label={t.emailLabel}
        hint={t.emailHint}
        error={error === "invalidEmail" ? t.errors.invalidEmail : undefined}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error === "invalidEmail") setError(null);
        }}
        readOnly={pending}
      />

      <div className="flex flex-col gap-3">
        {(error === "failed" || error === "tooMany") && (
          <div role="alert" className="fade-in flex flex-col items-start gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-[15px] font-medium text-accent-text">
            {t.errors[error]}
            {error === "failed" && (
              <a
                href={feedbackMailto(business.email, t.emailSubject, message)}
                className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-2"
              >
                <Mail aria-hidden="true" className="h-4 w-4" />
                {t.sendByEmail}
              </a>
            )}
          </div>
        )}
        <Button type="submit" loading={pending} disabled={!ready}>
          {pending ? t.sending : t.send}
        </Button>
        <p className="text-center text-[13px] text-muted">{t.privacyNote}</p>
      </div>
    </form>
  );
}

const BRIDGE_DOTS = 9;

/** The dotted arc from the logo, between the two language bubbles. It lights up, dot by dot, once both are on. */
function Bridge({ lit }: { lit: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-10">
      {Array.from({ length: BRIDGE_DOTS }, (_, i) => {
        const x = i / (BRIDGE_DOTS - 1);
        return (
          <span
            key={i}
            style={{ left: `${25 + x * 50}%`, top: `${4 + 26 * (1 - 4 * x * (1 - x))}px`, transitionDelay: `${i * 30}ms` }}
            className={`absolute h-[7px] w-[7px] -translate-x-1/2 rounded-full transition-colors duration-200 motion-reduce:transition-none ${
              lit ? "bg-brand-gold" : "bg-foreground/15"
            }`}
          />
        );
      })}
    </div>
  );
}

function Thanks({ lang, t, both, sentence, onAnother }: { lang: Locale; t: T; both: boolean; sentence: string[]; onAnother: () => void }) {
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  // The pressed button is gone and this panel is much shorter than the form: bring all of it into view
  // (on phones its top would be above the screen) and move focus on, for keyboards and screen readers.
  useEffect(() => {
    panel.current?.scrollIntoView({ block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, []);

  /** The person who answered may know others who speak both: the shared text is the two-language sentence. */
  const share = async () => {
    const url = `${window.location.origin}${feedbackPath(lang)}`;
    const text = sentence.join(" ");
    if (navigator.share) {
      await navigator.share({ text, url }).catch(() => {}); // closed without sharing
      return;
    }
    await navigator.clipboard?.writeText(`${text} ${url}`).then(
      () => setCopied(true),
      () => {}, // clipboard blocked
    );
  };

  return (
    <section
      ref={panel}
      className="fade-in relative scroll-mt-20 overflow-hidden rounded-3xl bg-surface px-5 py-7 text-center shadow-card ring-1 ring-hairline"
    >
      <Confetti burstKey={1} pieces={44} originY="18%" />
      <div className="relative mx-auto grid max-w-xs grid-cols-2 gap-3 pt-10">
        <Bridge lit />
        {(["tr", "sq"] as const).map((code, i) => (
          <p key={code} lang={code} className={`pop-in px-2 py-3 text-[17px] font-bold ${BUBBLE[code].shape} ${BUBBLE[code].color}`} style={{ "--i": i } as React.CSSProperties}>
            {t.thanks[i]}
          </p>
        ))}
      </div>
      <h2 ref={heading} tabIndex={-1} className="mt-6 text-[24px] leading-tight font-bold outline-none">
        {t.thanksBody}
      </h2>
      {both && <p className="mt-1 text-[17px] text-body">{t.thanksBoth}</p>}
      <div className="relative mx-auto mt-6 flex max-w-sm flex-col gap-2">
        <Button variant="secondary" onClick={share} className="h-auto min-h-12 py-2 text-[16px]">
          {copied ? <Check aria-hidden="true" className="h-5 w-5 shrink-0" /> : <Share2 aria-hidden="true" className="h-5 w-5 shrink-0" />}
          <span aria-live="polite">{copied ? t.shareCopied : t.share}</span>
        </Button>
        <Button variant="plain" onClick={onAnother}>
          {t.another}
        </Button>
      </div>
    </section>
  );
}
