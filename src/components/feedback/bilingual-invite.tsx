import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { feedbackPath } from "@/lib/feedback";

/** The logo's two bubbles: red on the left speaks Turkish, ink (paper in dark mode) on the right Albanian. */
export const BUBBLE = {
  tr: { shape: "rounded-2xl rounded-bl-sm", color: "bg-brand-red text-white" },
  sq: { shape: "rounded-2xl rounded-br-sm", color: "bg-foreground text-background" },
} as const;

/**
 * Calls for people who speak both Turkish and Albanian, with one sentence that switches language
 * halfway: only they can read it to the end. The text underneath explains it in the page's language.
 */
export function BilingualInvite({ lang, t, showLink = true }: { lang: Locale; t: Messages["beta"]; showLink?: boolean }) {
  return (
    <section aria-label={t.inviteTitle} className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-hairline">
      <div className="flex max-w-md flex-col gap-1.5">
        {/* `sentence` alternates: Turkish, Albanian, Turkish, Albanian (the same in both languages of the site). */}
        {t.sentence.map((part, i) => {
          const speaker = i % 2 ? "sq" : "tr";
          return (
            <p
              key={part}
              lang={speaker}
              style={{ "--i": i * 2 } as React.CSSProperties}
              className={`fade-in max-w-[88%] px-4 py-2.5 text-[17px] leading-snug font-semibold ${speaker === "sq" ? "self-end" : "self-start"} ${BUBBLE[speaker].shape} ${BUBBLE[speaker].color}`}
            >
              {part}
            </p>
          );
        })}
      </div>
      <h2 className="mt-4 text-[20px] leading-tight font-semibold">{t.inviteTitle}</h2>
      <p className="mt-1 text-[15px] leading-relaxed text-body">{t.inviteBody}</p>
      {showLink && (
        <Link
          href={feedbackPath(lang)}
          className="pressable mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-accent-soft px-4 text-[15px] font-semibold text-accent-text"
        >
          {t.inviteCta}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      )}
    </section>
  );
}
