"use client";

import { useId, useState, useTransition } from "react";
import { Check, PencilLine } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { MAX_FEEDBACK_CHARS, MAX_FEEDBACK_ITEM_CHARS } from "@/lib/feedback";
import { sendFeedback, type FeedbackResult } from "@/lib/feedback-action";
import { Button } from "@/components/ui/button";

/**
 * "Would you say it differently?" right under a phrase or dictionary word, for the moment someone who
 * knows the language notices it. Goes to Admin → Feedback together with the phrase. No account needed.
 */
export function SuggestFix({
  lang,
  t,
  topic,
  item,
}: {
  lang: Locale;
  t: Messages["feedback"]["fix"];
  topic: "quickTalk" | "dictionary";
  /** What it's about: "phrase:d1" / "word:qysh" and the text the person sees. */
  item: { id: string; text: string };
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [both, setBoth] = useState(false);
  const [error, setError] = useState<"failed" | "tooMany" | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  if (sent) {
    return (
      <p role="status" className="fade-in flex items-center gap-2 py-2 text-[15px] text-muted">
        <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-accent-text" />
        {t.thanks}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="pressable inline-flex min-h-11 items-center gap-2 self-start text-left text-[15px] text-muted hover:text-foreground"
      >
        <PencilLine aria-hidden="true" className="h-4 w-4 shrink-0" />
        {t.open}
      </button>
    );
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (pending || !text.trim()) return;
    setError(null);
    startTransition(async () => {
      const result = await sendFeedback({
        lang,
        topic,
        speaks: both ? "both" : null,
        message: text,
        email: "",
        item: { id: item.id, text: item.text.slice(0, MAX_FEEDBACK_ITEM_CHARS) },
      }).catch((): FeedbackResult => ({ ok: false, error: "failed" }));
      if (result.ok) setSent(true);
      else setError(result.error === "tooMany" ? "tooMany" : "failed");
    });
  };

  return (
    <form onSubmit={submit} className="fade-in flex flex-col gap-2.5 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
      <label htmlFor={`${id}-text`} className="text-[15px] font-semibold">
        {t.label}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        readOnly={pending}
        autoFocus
        rows={2}
        maxLength={MAX_FEEDBACK_CHARS}
        placeholder={t.placeholder}
        className="w-full rounded-xl bg-surface-2 p-3 text-[17px] outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-accent-text/40"
      />
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
        <input type="checkbox" checked={both} onChange={(e) => setBoth(e.target.checked)} className="h-5 w-5 shrink-0 accent-[var(--accent)]" />
        {t.both}
      </label>
      {error && (
        <p role="alert" className="fade-in rounded-xl bg-accent-soft px-4 py-3 text-[15px] font-medium text-accent-text">
          {t[error]}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={pending} disabled={!text.trim()} className="self-end">
        {t.send}
      </Button>
    </form>
  );
}
