"use client";

import { forgetDevice } from "./actions";

/**
 * Signing out: this browser shouldn't keep getting the previous person's reminders and news. Best effort and
 * never long: signing out must work without it (push not supported, offline, server slow).
 */
export async function stopRemindersHere(): Promise<void> {
  const stop = async () => {
    if (!("serviceWorker" in navigator)) return;
    const registration = await navigator.serviceWorker.getRegistration("/");
    const subscription = await registration?.pushManager?.getSubscription();
    if (!subscription) return;
    await forgetDevice(subscription.endpoint);
    await subscription.unsubscribe();
  };
  await Promise.race([stop().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
}
