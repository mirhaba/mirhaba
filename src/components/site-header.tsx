import Link from "next/link";
import { Suspense } from "react";
import { CircleUserRound } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { feedbackPath } from "@/lib/feedback";
import { BetaBadge } from "./feedback/beta";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./brand/Logo";
import { MainNavLinks } from "./main-nav-links";
import { AccountDot, NotificationBell } from "./notifications/bell";

/** Glass bar: logo on the left (strong logo location), nav in the middle on wide screens, language on the right. */
export function SiteHeader({ lang, t }: { lang: Locale; t: Messages }) {
  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-glass backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 px-4 roomy:gap-3">
        {/* The Beta label sits under the end of the wordmark, so it takes no width: narrow phones have none to spare. */}
        <div className="relative flex h-full items-center">
          <Link href={`/${lang}`} className="pressable mb-2 flex items-center rounded-lg" aria-label="Mirhaba">
            <Logo size="md" className="cramped:[&>svg]:hidden" />
          </Link>
          <Link
            href={feedbackPath(lang)}
            aria-label={t.beta.badgeHint}
            className="pressable absolute right-0 bottom-0 flex h-6 items-end rounded-full pb-[5px] pl-3"
          >
            <BetaBadge label={t.beta.label} />
          </Link>
        </div>
        <nav aria-label={t.nav.main} className="hidden flex-1 md:block">
          <Suspense>
            <MainNavLinks lang={lang} t={t.nav} variant="top" />
          </Suspense>
        </nav>
        {/* Not "roomy" (iPhone SE 1st gen, small Androids, large text): everything is a little tighter so the bar fits without sideways scrolling. */}
        <div className="ml-auto flex shrink-0 items-center gap-0.5 roomy:gap-1">
          {/* Signed-in people only; shows up in the browser, so the header stays the same prepared page for everyone. */}
          <Suspense>
            <NotificationBell lang={lang} t={{ title: t.notifications.title, unread: t.notifications.unread, unreadOne: t.notifications.unreadOne }} />
          </Suspense>
          {/* Static link; the proxy sends signed-out visitors to the login page. No prefetch: the
              answer depends on the session, and a prefetched "go to login" must not outlive a sign-in. */}
          <Link
            href={`/${lang}/app`}
            prefetch={false}
            aria-label={t.nav.account}
            className="pressable relative flex h-11 w-10 items-center justify-center rounded-full text-muted hover:text-foreground roomy:w-11"
          >
            <CircleUserRound aria-hidden="true" className="h-6 w-6" strokeWidth={1.75} />
            <Suspense>
              <AccountDot />
            </Suspense>
          </Link>
          <Suspense fallback={<span className="block h-9 w-[5.5rem] rounded-full bg-surface-2" />}>
            <LanguageSwitcher lang={lang} label={t.common.language} switchLabel={t.common.switchTo} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
