import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { feedbackPath, type BetaFeature } from "@/lib/feedback";

type T = Messages["beta"];

/** Small "Beta" label. Gold, not the red accent, so it never looks like a button or an error. */
export function BetaBadge({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full bg-brand-gold px-1.5 py-[3px] text-[10px] leading-none font-bold tracking-wider text-brand-ink uppercase ${className}`}
    >
      {label}
    </span>
  );
}

/**
 * Under the title of every feature: it's in beta, what we're still working on there, and a link to
 * the feedback form with that feature already chosen.
 */
export function BetaNote({ lang, t, feature }: { lang: Locale; t: T; feature: BetaFeature }) {
  return (
    <div className="relative flex items-start gap-2.5 rounded-2xl bg-surface-2 px-3.5 py-3">
      <BetaBadge label={t.label} className="mt-0.5" />
      <p className="min-w-0 text-[14px] leading-snug text-body">
        {t.notes[feature]}{" "}
        {/* Stretched over the whole note: a big target for thumbs, a short name for screen readers. */}
        <Link
          href={feedbackPath(lang, feature)}
          className="font-semibold text-accent-text underline-offset-2 after:absolute after:inset-0 after:rounded-2xl hover:underline"
        >
          {t.cta}
        </Link>
      </p>
    </div>
  );
}
