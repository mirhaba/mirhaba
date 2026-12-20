"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_EVENT, readConsentCookie, type ConsentChoice } from "@/lib/consent";
import { ANALYTICS_ENDPOINT, SESSION_IDLE_MS, SESSION_KEY, utmSource, VISITOR_KEY, type ViewPayload } from "@/lib/analytics";

/**
 * Counts page views for Admin → Analytics (our own database, free, no outside service).
 * One tiny sendBeacon per navigation, after the page is shown; it never delays anything.
 * Without analytics consent nothing is stored in the browser: the server counts a daily,
 * cookieless visitor instead. With consent a random visitor id (localStorage) and visit id
 * (sessionStorage) let returning visitors and visits be counted.
 */

function newId() {
  return crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function forget() {
  try {
    localStorage.removeItem(VISITOR_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage blocked */
  }
}

/** The ids, only when the visitor accepted analytics cookies. */
function ids(): { vid?: string; sid?: string } {
  if (!readConsentCookie()?.analytics) {
    forget();
    return {};
  }
  try {
    let vid = localStorage.getItem(VISITOR_KEY);
    if (!vid) {
      vid = newId();
      localStorage.setItem(VISITOR_KEY, vid);
    }
    const now = Date.now();
    let session: { id: string; t: number } | null = null;
    try {
      session = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null") as { id: string; t: number } | null;
    } catch {
      session = null;
    }
    if (!session?.id || now - session.t > SESSION_IDLE_MS) session = { id: newId(), t: now };
    session.t = now;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { vid, sid: session.id };
  } catch {
    return {}; // storage blocked (private mode): count cookieless
  }
}

export function PageViewTracker() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  const first = useRef(true);

  useEffect(() => {
    const onChoice = (e: Event) => {
      if (!(e as CustomEvent<ConsentChoice>).detail.analytics) forget();
    };
    window.addEventListener(CONSENT_EVENT, onChoice);
    return () => window.removeEventListener(CONSENT_EVENT, onChoice);
  }, []);

  useEffect(() => {
    if (!pathname || pathname === last.current) return;
    if (navigator.webdriver) return; // automated browsers
    last.current = pathname;

    const payload: ViewPayload = { path: pathname, ...ids() };
    if (first.current) {
      // Where the visit came from: only on the first page of this load; later pages are inside the site.
      first.current = false;
      if (document.referrer) payload.referrer = document.referrer;
      const utm = utmSource(location.search);
      if (utm) payload.utm = utm;
    }

    const body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon?.(ANALYTICS_ENDPOINT, body)) return;
    } catch {
      /* fall through */
    }
    void fetch(ANALYTICS_ENDPOINT, { method: "POST", body, keepalive: true, credentials: "same-origin" }).catch(() => {});
  }, [pathname]);

  return null;
}
