import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { PAID_TEXT_TRANSLATIONS_PER_DAY } from "@/lib/plans";
import type { TranslateError } from "./actions";

/** "network": the connection dropped before an answer came. */
export type Problem = TranslateError | "network";

/**
 * What went wrong, plus the way out where there is one: accepting the terms, signing in again (the session ended
 * meanwhile), or Premium when today's free translations are used up (`free`: Premium members have a limit too, a
 * very high one).
 */
export function ErrorText({
  problem,
  lang,
  t,
  maxChars,
  back,
  free,
  onLeave,
}: {
  problem: Problem;
  lang: Locale;
  t: Pick<Messages["translate"], "errors" | "consentCta" | "limitCta" | "signIn">;
  maxChars: number;
  /** Where accepting the terms or signing in leads back to. */
  back: string;
  free: boolean;
  onLeave?: () => void;
}) {
  const link =
    problem === "consent"
      ? { href: `/${lang}/app?next=${encodeURIComponent(back)}`, label: t.consentCta }
      : problem === "auth"
        ? { href: `/${lang}/login?next=${encodeURIComponent(back)}`, label: t.signIn }
        : problem === "limit" && free
          ? { href: `/${lang}/pricing`, label: t.limitCta.replace("{n}", String(PAID_TEXT_TRANSLATIONS_PER_DAY)) }
          : null;
  return (
    <span>
      {t.errors[problem].replace("{max}", String(maxChars))}
      {link && (
        <>
          {" "}
          <Link href={link.href} onClick={onLeave} className="underline underline-offset-2">
            {link.label}
          </Link>
        </>
      )}
    </span>
  );
}
