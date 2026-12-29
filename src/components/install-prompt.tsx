"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Check, Copy, Gift, Plus, Smartphone, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";
import { readConsentCookie } from "@/lib/consent";
import { isAppleMobile, isInAppBrowser, isInstalledApp } from "@/lib/device";
import { INSTALLABLE_EVENT, OPEN_APP_EVENT } from "@/lib/install";
import { storageGet, storageSet } from "@/lib/preferences";
import { SIGNED_IN_HINT } from "@/lib/supabase/cookies";
import { BetaBadge } from "@/components/feedback/beta";
import { Button } from "@/components/ui/button";

type InstallOffer = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
declare global {
  interface Window {
    __mirhabaInstall?: InstallOffer;
  }
}

/** Closed on this device: not again before this time (ms). */
const LATER_KEY = "mirhaba.appLater";
/** Added to this device's home screen. */
const INSTALLED_KEY = "mirhaba.appInstalled";
const DAY = 24 * 60 * 60 * 1000;

/**
 * Screens where the pop-up would sit on top of what the person is doing (lesson answers, the code
 * field, the text box): it waits for a calmer screen instead.
 */
const FOCUSED = /^\/(tr|sq)\/(learn\/.+|login|app|translate|checkout|feedback)(\/|$)/;

const TICK = 500;
/** So long nothing else may be on the screen (tour, cookie question, welcome) before the pop-up comes. */
const CALM_TICKS = 3;

function mayAppear(): boolean {
  if (FOCUSED.test(window.location.pathname) || document.visibilityState !== "visible") return false;
  if (!readConsentCookie() || document.querySelector("dialog[open]")) return false;
  return !storageGet(INSTALLED_KEY) && Number(storageGet(LATER_KEY) ?? 0) < Date.now();
}

const subscribeOffer = (onChange: () => void) => {
  window.addEventListener(INSTALLABLE_EVENT, onChange);
  return () => window.removeEventListener(INSTALLABLE_EVENT, onChange);
};

/** What this device needs to put Mirhaba on the home screen. null = it can't (a computer without an install button). */
type Way = "button" | "ios" | "android" | "inApp" | null;
function wayToAdd(offered: boolean): Way {
  if (offered) return "button";
  if (isInAppBrowser()) return "inApp";
  if (isAppleMobile()) return "ios";
  return /Android/i.test(navigator.userAgent) ? "android" : null;
}

/**
 * "Our phone app is coming": what to do until then (add Mirhaba to the home screen), that the site is still in beta,
 * and, for visitors without an account, the Premium gift. Comes by itself on every visit, also the first, once the tour
 * and the cookie question are done; after closing it rests for a week. The footer opens it any time.
 */
export function InstallPrompt({
  lang,
  t,
  betaLabel,
  gift,
}: {
  lang: Locale;
  t: Messages["app"];
  betaLabel: string;
  /** null: new accounts aren't promised Premium (Admin → Users & Premium). */
  gift: { title: string; body: string; cta: string } | null;
}) {
  const [open, setOpen] = useState<"auto" | "asked" | null>(null);
  const [steps, setSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const offered = useSyncExternalStore(subscribeOffer, () => !!window.__mirhabaInstall, () => false);
  const focused = FOCUSED.test(usePathname() ?? "");
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isInstalledApp()) storageSet(INSTALLED_KEY, "1"); // on Android the browser and the installed app share this
    // An offer to install means it isn't installed (any more).
    const onOffer = () => storageSet(INSTALLED_KEY, null);
    if (window.__mirhabaInstall) onOffer();
    const onInstalled = () => {
      storageSet(INSTALLED_KEY, "1");
      setOpen(null);
    };
    const onAsked = () => {
      setSteps(false);
      setOpen("asked");
    };

    let calm = 0;
    const timer = setInterval(() => {
      calm = mayAppear() ? calm + 1 : 0;
      if (calm < CALM_TICKS) return;
      clearInterval(timer);
      setOpen((now) => now ?? "auto");
    }, TICK);

    window.addEventListener(INSTALLABLE_EVENT, onOffer);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener(OPEN_APP_EVENT, onAsked);
    return () => {
      clearInterval(timer);
      window.removeEventListener(INSTALLABLE_EVENT, onOffer);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener(OPEN_APP_EVENT, onAsked);
    };
  }, []);

  // Opened from the footer: the keyboard and screen readers go there too. On its own it never takes the focus.
  useEffect(() => {
    if (open === "asked") card.current?.focus();
  }, [open]);

  if (!open || (open === "auto" && focused)) return null;

  // Only rendered in the browser (opens after hydration), so asking the device here is safe.
  const installed = isInstalledApp();
  const way = installed ? null : wayToAdd(offered);
  const signedIn = document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`);

  const close = (days = 7) => {
    storageSet(LATER_KEY, String(Date.now() + days * DAY));
    setOpen(null);
    setSteps(false);
  };

  const add = async () => {
    const offer = window.__mirhabaInstall;
    if (way !== "button" || !offer) return setSteps(true);
    window.__mirhabaInstall = undefined; // it can be shown only once
    try {
      await offer.prompt();
      const { outcome } = await offer.userChoice;
      if (outcome === "accepted") storageSet(INSTALLED_KEY, "1");
      close();
    } catch {
      setSteps(true); // the offer was used up: the menu still works
    }
  };

  const guide = way === "button" || way === null ? "android" : way;

  return (
    <aside
      ref={card}
      tabIndex={-1}
      aria-labelledby="app-title"
      onKeyDown={(e) => e.key === "Escape" && close()}
      className="fade-in fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 flex max-h-[calc((100dvh-9.5rem)/var(--zoom))] flex-col rounded-3xl bg-glass-strong shadow-float ring-1 ring-hairline backdrop-blur-xl backdrop-saturate-150 outline-none sm:inset-x-auto sm:right-4 sm:w-[25rem] md:bottom-4"
    >
      <button
        type="button"
        onClick={() => close()}
        aria-label={t.later}
        className="pressable absolute top-2 right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-foreground"
      >
        <X aria-hidden="true" className="h-5 w-5" />
      </button>

      {steps ? (
        <Body key="steps" animate>
          <h2 id="app-title" className="pr-10 text-[18px] leading-tight font-bold">
            {t.stepsTitle}
          </h2>
          <ol className="mt-3 flex flex-col gap-2.5">
            {t.steps[guide].map((step, i) => (
              <li key={step} className="flex gap-3 text-[15px] leading-snug">
                <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-on-accent">
                  {i + 1}
                </span>
                <span className="min-w-0 pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          {guide === "inApp" && (
            <Button
              variant="secondary"
              className="mt-4 w-full"
              onClick={() => {
                const address = window.location.origin + `/${lang}`;
                navigator.clipboard?.writeText(address).then(
                  () => setCopied(true),
                  () => window.prompt(t.copyLink, address), // not allowed in some in-app browsers: copy it by hand
                );
              }}
            >
              {copied ? <Check aria-hidden="true" className="h-5 w-5" /> : <Copy aria-hidden="true" className="h-5 w-5" />}
              <span role="status">{copied ? t.copied : t.copyLink}</span>
            </Button>
          )}
        </Body>
      ) : (
        <Body key="news">
          <div className="flex gap-3 pr-9">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-on-accent shadow-float">
              <Smartphone aria-hidden="true" className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-accent-soft px-2 py-0.5 text-[12px] font-semibold text-accent-text">{t.soon}</span>
              <h2 id="app-title" className="mt-0.5 text-[18px] leading-tight font-bold">
                {t.title}
              </h2>
            </div>
          </div>
          <p className="mt-2.5 text-[15px] leading-snug text-body">{installed ? t.bodyInstalled : way ? t.body : t.bodyShort}</p>

          <p className="mt-3 flex items-start gap-2.5 rounded-2xl bg-surface-2 px-3 py-2.5 text-[13px] leading-snug text-body">
            <BetaBadge label={betaLabel} className="mt-px" />
            <span className="min-w-0">{t.beta}</span>
          </p>

          {gift && !signedIn && (
            <div className="relative mt-2 flex items-start gap-2.5 rounded-2xl bg-brand-gold/20 px-3 py-2.5 text-[13px] leading-snug">
              <Gift aria-hidden="true" className="mt-px h-4 w-4 shrink-0" />
              <p className="min-w-0">
                <strong className="font-semibold">{gift.title}.</strong> {gift.body}{" "}
                <Link
                  href={`/${lang}/login?mode=signup`}
                  onClick={() => close()}
                  className="font-semibold text-accent-text underline-offset-2 after:absolute after:inset-0 after:rounded-2xl hover:underline"
                >
                  {gift.cta}
                </Link>
              </p>
            </div>
          )}

        </Body>
      )}

      {/* Outside the part that scrolls: always in reach, also on a very small phone. */}
      <div className="flex shrink-0 gap-2 px-4 pt-1 pb-4">
        {steps && (
          <Button variant="secondary" aria-label={t.back} className="w-12 shrink-0 px-0" onClick={() => setSteps(false)}>
            <ArrowLeft aria-hidden="true" className="h-5 w-5 shrink-0" />
          </Button>
        )}
        {way && !steps ? (
          <Button className="flex-1" onClick={() => void add()}>
            <Plus aria-hidden="true" className="h-5 w-5 shrink-0" />
            {t.add}
          </Button>
        ) : (
          <Button className="flex-1" onClick={() => close(steps ? 30 : 7)}>
            {t.done}
          </Button>
        )}
      </div>
    </aside>
  );
}

const Body = ({ animate = false, children }: { animate?: boolean; children: ReactNode }) => (
  <div className={`min-h-0 overflow-y-auto overscroll-contain rounded-t-3xl px-4 pt-4 pb-3 ${animate ? "slide-next" : ""}`}>{children}</div>
);

/** Opens the pop-up from a link-like button, e.g. "Phone app" in the footer. */
export function OpenAppNewsButton({ label, className = "" }: { label: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_APP_EVENT))} className={className}>
      {label}
    </button>
  );
}
