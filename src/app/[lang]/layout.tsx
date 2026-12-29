import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import "../globals.css";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BottomNav } from "@/components/bottom-nav";
import { ServiceWorker } from "@/components/service-worker";
import { InstallPrompt } from "@/components/install-prompt";
import { CookieConsent } from "@/components/cookie-consent";
import { Analytics } from "@/components/analytics";
import { PageViewTracker } from "@/components/page-view-tracker";
import { siteUrl } from "@/lib/site";
import { AuthLinkHandler } from "@/components/auth-link-handler";
import { FirstRunGuide } from "@/components/first-run-guide";
import { SignupWelcome } from "@/components/signup-welcome";
import { PreferencesSync } from "@/components/preferences-sync";
import { PageTextsProvider } from "@/components/page-texts";
import { PREFERENCES_BOOT_SCRIPT } from "@/lib/preferences-boot";
import { INSTALL_BOOT_SCRIPT } from "@/lib/install";
import { getSiteSettings } from "@/lib/content/queries";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"], // Turkish (ğ ş ı İ) and Albanian (ë ç)
  weight: ["400", "700"],
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return { metadataBase: new URL(siteUrl) }; // e.g. /favicon.png: a 404
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t.meta.title, template: "%s · Mirhaba" },
    description: t.meta.description,
    applicationName: "Mirhaba",
    // No canonical and no share title here: every page below would inherit them, telling search engines that
    // it is a copy of the start page and showing the start page's title in WhatsApp. Without them, Next uses
    // each page's own title and description for sharing; canonicals are set page by page.
    openGraph: {
      type: "website",
      siteName: "Mirhaba",
      locale: lang === "tr" ? "tr_TR" : "sq_XK",
    },
    twitter: { card: "summary_large_image" },
    appleWebApp: { capable: true, title: "Mirhaba", statusBarStyle: "default" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#C1272D",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  // The first-run guide has its own TR/SQ toggle, so it needs its texts in both languages.
  const [t, other, { earlyPremium }] = await Promise.all([
    getDictionary(lang),
    getDictionary(lang === "tr" ? "sq" : "tr"),
    getSiteSettings(),
  ]);
  const guideOf = ({ guide, gift }: typeof t) => ({ ...guide, gift: earlyPremium ? { title: gift.visitorTitle, body: gift.visitorBody } : null });
  const guideTexts = lang === "tr" ? { tr: guideOf(t), sq: guideOf(other) } : { tr: guideOf(other), sq: guideOf(t) };

  return (
    // suppressHydrationWarning: the boot script sets data-theme / data-text / data-motion before React hydrates.
    <html lang={lang} className={`${dmSans.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Applies saved preferences (dark theme, larger text, less motion) before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-accent px-4 py-3 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.common.skipToContent}
        </a>
        <AuthLinkHandler lang={lang} />
        <SiteHeader lang={lang} t={t} />
        <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-10">
          {/* The error and 404 screens run in the browser: they get their few texts here instead of loading all of them. */}
          <PageTextsProvider
            texts={{
              error: t.error,
              contact: t.beta.cta,
              notFound: lang === "tr" ? { tr: t.notFound, sq: other.notFound } : { tr: other.notFound, sq: t.notFound },
            }}
          >
            {children}
          </PageTextsProvider>
        </main>
        <SiteFooter lang={lang} t={t} />
        <BottomNav lang={lang} t={t} />
        <Suspense>
          <InstallPrompt
            lang={lang}
            t={t.app}
            betaLabel={t.beta.label}
            gift={earlyPremium ? { title: t.gift.visitorTitle, body: t.gift.visitorBody, cta: t.gift.visitorCta } : null}
          />
        </Suspense>
        <CookieConsent lang={lang} t={t.cookies} />
        <FirstRunGuide lang={lang} texts={guideTexts} />
        <SignupWelcome
          lang={lang}
          t={t.welcome}
          gift={earlyPremium ? { title: t.gift.waitingTitle, body: t.gift.waitingBody } : null}
          prefs={{
            goalNames: t.prefs.goalNames,
            lessonsN: t.prefs.lessonsN,
            lessonsNOne: t.prefs.lessonsNOne,
            albanianLabel: t.prefs.albanianLabel,
            albanianHint: t.prefs.albanianHint,
            albanianGheg: t.prefs.albanianGheg,
            albanianGhegHint: t.prefs.albanianGhegHint,
            albanianKosovan: t.prefs.albanianKosovan,
            albanianKosovanHint: t.prefs.albanianKosovanHint,
            albanianStandard: t.prefs.albanianStandard,
            albanianStandardHint: t.prefs.albanianStandardHint,
          }}
        />
        <PreferencesSync />
        <Analytics />
        <Suspense>
          <PageViewTracker />
        </Suspense>
        <Suspense>
          <ServiceWorker />
        </Suspense>
      </body>
    </html>
  );
}
