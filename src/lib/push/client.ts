"use client";

// Web push on this device. One push address per browser, shared by two choices: the daily reminder and the news.

import { isAppleMobile } from "@/lib/device";

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

/** "ios": needs Mirhaba on the home screen first. "unconfigured": the site has no push keys yet. */
export type PushSupport = "ok" | "ios" | "unsupported" | "unconfigured";

export function pushSupport(): PushSupport {
  const hasPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!hasPush) return isAppleMobile() ? "ios" : "unsupported";
  return PUBLIC_KEY ? "ok" : "unconfigured";
}

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function registration(): Promise<ServiceWorkerRegistration> {
  // In production the app already registered /sw.js; otherwise register it now (it handles the push).
  const existing = await navigator.serviceWorker.getRegistration("/");
  if (existing) return existing;
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  return navigator.serviceWorker.ready;
}

/** This browser's push address, if it has one and may show notifications. */
export async function currentSubscription(): Promise<PushSubscription | null> {
  if (Notification.permission !== "granted") return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
}

type SaveResult = { ok: true } | { ok: false; error: string };

/**
 * Asks for permission (if needed), gets this browser's push address and gives it to `save`.
 * "denied": the person said no. "failed": it wasn't saved.
 */
export async function subscribeDevice(save: (subscription: PushSubscriptionJSON) => Promise<SaveResult>): Promise<"ok" | "denied" | "failed"> {
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  const reg = await registration();
  const subscribe = () => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUBLIC_KEY) });
  const existing = await reg.pushManager.getSubscription();
  let result = await save((existing ?? (await subscribe())).toJSON());
  if (!result.ok && result.error === "taken") {
    // Another account used notifications on this phone: get a push address of our own (theirs stops working).
    await existing?.unsubscribe();
    result = await save((await subscribe()).toJSON());
  }
  return result.ok ? "ok" : "failed";
}

/** A sample right away, so people see what they signed up for (and that it works). */
export async function showSample(body: string): Promise<void> {
  const reg = await registration();
  await reg.showNotification("Mirhaba", { body, icon: "/icons/icon-192.png", tag: "sample" }).catch(() => {});
}
