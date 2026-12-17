"use client";

import { useState, useTransition } from "react";
import { Bell, Check } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { joinWaitlist, type WaitlistResult } from "./waitlist-action";

type T = Messages["pricing"]["waitlist"];

/** Shown on the Premium card while card payments are off: collects emails for the launch message. */
export function WaitlistForm({ t, lang }: { t: T; lang: Locale }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<Exclude<WaitlistResult, { ok: true }>["error"] | null>(null);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <p role="status" className="fade-in mt-3 flex items-center justify-center gap-2 rounded-full bg-accent-soft px-5 py-3 text-[16px] font-semibold text-accent-text">
        <Check aria-hidden="true" className="h-5 w-5 shrink-0" />
        {t.done}
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="pressable mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-[17px] font-semibold text-on-accent hover:bg-accent-pressed"
      >
        <Bell aria-hidden="true" className="h-5 w-5" />
        {t.button}
      </button>
    );
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await joinWaitlist({ email, lang }).catch((): WaitlistResult => ({ ok: false, error: "failed" }));
      if (result.ok) setDone(true);
      else setError(result.error);
    });
  };

  return (
    <form onSubmit={submit} className="fade-in mt-3 flex flex-col gap-2">
      <label htmlFor="waitlist-email" className="text-[15px] font-medium">
        {t.label}
      </label>
      <input
        id="waitlist-email"
        type="email"
        required
        autoFocus
        autoComplete="email"
        inputMode="email"
        maxLength={254}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t.placeholder}
        aria-invalid={error === "invalid" || undefined}
        aria-describedby="waitlist-note"
        className="h-12 rounded-xl bg-surface-2 px-4 text-[17px] ring-1 ring-hairline focus:ring-2 focus:ring-accent-text focus:outline-none"
      />
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending || undefined}
        className="pressable inline-flex h-12 items-center justify-center rounded-full bg-accent px-5 text-[17px] font-semibold text-on-accent hover:bg-accent-pressed disabled:opacity-70"
      >
        {pending ? t.sending : t.submit}
      </button>
      {error && (
        <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-[15px] font-medium text-accent-text">
          {t.errors[error]}
        </p>
      )}
      <p id="waitlist-note" className="text-[13px] text-muted">
        {t.note}
      </p>
    </form>
  );
}
