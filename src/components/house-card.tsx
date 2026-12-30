import Link from "next/link";
import { ChevronRight, House } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { HOUSE_PATH } from "@/lib/learn/course";

/** The way to the Gheg page from Learn and the dictionary. */
export function HouseCard({ lang, t }: { lang: Locale; t: Pick<Messages["house"], "title" | "cardHint"> }) {
  return (
    <Link
      href={`/${lang}${HOUSE_PATH}`}
      className="pressable flex items-center gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-hairline hover:ring-accent-text/40"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
        <House aria-hidden="true" className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-semibold">{t.title}</span>
        <span className="block text-[14px] leading-snug text-muted">{t.cardHint}</span>
      </span>
      <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted/60" />
    </Link>
  );
}
