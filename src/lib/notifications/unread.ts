"use client";

// How many unread notifications the signed-in person has, shared by the bell, the dot on the account icon and the
// dashboard. Signed-out visitors never send a request.

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SIGNED_IN_HINT } from "@/lib/supabase/cookies";

/** Not more often than this, however many pages are opened. */
const EVERY_MS = 60_000;

/** null = signed out, or not known yet. */
let unread: number | null = null;
let askedAt = 0;
let request = 0;
const listeners = new Set<() => void>();

const looksSignedIn = () => document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`);

export function setUnread(next: number | null) {
  request++; // an answer still on its way is older than this
  if (next === unread) return;
  unread = next;
  listeners.forEach((listener) => listener());
}
export const readUnread = () => unread;

async function refresh(force = false) {
  if (!looksSignedIn()) {
    askedAt = 0;
    return setUnread(null);
  }
  if (!force && Date.now() - askedAt < EVERY_MS) return;
  askedAt = Date.now();
  const mine = ++request;
  try {
    const res = await fetch("/api/notifications", { cache: "no-store" });
    if (!res.ok) return;
    const body = (await res.json()) as { unread: number | null };
    if (mine === request) setUnread(body.unread);
  } catch {
    // offline: the last number stays
  }
}

const onVisible = () => {
  if (document.visibilityState === "visible") void refresh();
};
/** The service worker showed a notification while this page was open. */
const onMessage = (e: MessageEvent) => {
  if ((e.data as { type?: string } | null)?.type === "NOTIFICATION") void refresh(true);
};

function subscribe(listener: () => void) {
  if (!listeners.size) {
    document.addEventListener("visibilitychange", onVisible);
    navigator.serviceWorker?.addEventListener("message", onMessage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    document.removeEventListener("visibilitychange", onVisible);
    navigator.serviceWorker?.removeEventListener("message", onMessage);
  };
}

export function useUnread(): number | null {
  const pathname = usePathname();
  useEffect(() => void refresh(), [pathname]);
  return useSyncExternalStore(subscribe, readUnread, () => null);
}
