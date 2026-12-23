"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { localizedPath } from "@/lib/site";
import { SIGNED_IN_HINT } from "@/lib/supabase/cookies";
import { saveLanguage } from "@/lib/language-action";

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Apple-style segmented control: TR | SQ. */
export function LanguageSwitcher({ lang, label, switchLabel }: { lang: Locale; label: string; switchLabel: string }) {
  const router = useRouter();
  const pathname = usePathname() ?? `/${lang}`;
  const other: Locale = lang === "tr" ? "sq" : "tr";
  // The dictionary has a localized path (/tr/argo ↔ /sq/zhargon): link there directly instead of via a redirect.
  const href = localizedPath(pathname, other);

  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-surface-2 p-0.5 text-[13px] font-semibold">
      {(["tr", "sq"] as const).map((code) =>
        code === lang ? (
          <span
            key={code}
            aria-current="true"
            className="flex h-9 min-w-10 items-center justify-center rounded-full bg-surface px-2.5 text-foreground shadow-card roomy:min-w-11 roomy:px-3"
          >
            {code.toUpperCase()}
          </span>
        ) : (
          <Link
            key={code}
            href={href}
            // No prefetch: a prefetch made before the click still carries the old language cookie, so on
            // the start page the proxy answers "/tr" with a redirect back to "/sq" — the router caches that
            // and the tap does nothing until the app is reopened.
            prefetch={false}
            hrefLang={other}
            aria-label={`${code.toUpperCase()}: ${switchLabel}`} // starts with what is written on it, so it can be said to voice control
            onClick={(e) => {
              document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
              // Signed in: the account remembers it too, or the next sign-in would switch back.
              if (document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`)) void saveLanguage(other).catch(() => {});
              // Same page, same place: keep ?payment= on the payment result, ?next= on login, ?about= on feedback…
              // Read at the click (useSearchParams would leave this switch out of every prerendered page).
              const { search } = window.location;
              if (search && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
                e.preventDefault();
                router.push(href + search);
              }
            }}
            className="pressable flex h-9 min-w-10 items-center justify-center rounded-full px-2.5 text-muted hover:text-foreground roomy:min-w-11 roomy:px-3"
          >
            {code.toUpperCase()}
          </Link>
        ),
      )}
    </div>
  );
}
