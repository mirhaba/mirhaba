import Link from "next/link";
import { LogIn } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";

/** Shown instead of the translate button to people without an account. `next`: where to come back to. */
export function SignInCard({
  lang,
  t,
  freeLimit,
  next,
  onLeave,
}: {
  lang: Locale;
  t: Pick<Messages["translate"], "signInTitle" | "signInBody" | "signIn">;
  freeLimit: number;
  next: string;
  onLeave?: () => void;
}) {
  return (
    <div className="fade-in flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
          <LogIn aria-hidden="true" className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">{t.signInTitle}</p>
          <p className="text-[15px] text-muted">{t.signInBody.replace("{n}", String(freeLimit))}</p>
        </div>
      </div>
      <Link
        href={`/${lang}/login?next=${encodeURIComponent(next)}`}
        onClick={onLeave}
        className="pressable inline-flex h-12 items-center justify-center rounded-full bg-accent px-5 text-[17px] font-semibold text-on-accent hover:bg-accent-pressed"
      >
        {t.signIn}
      </Link>
    </div>
  );
}
