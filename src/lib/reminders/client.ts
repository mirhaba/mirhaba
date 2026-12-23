"use client";

import { removeReminder } from "./actions";

/**
 * Signing out: this browser shouldn't keep getting the previous person's daily reminder. Best effort and
 * never long: signing out must work without it (push not supported, offline, server slow).
 */
export async function stopRemindersHere(): Promise<void> {
  const stop = async () => {
    if (!("serviceWorker" in navigator)) return;
    const registration = await navigator.serviceWorker.getRegistration("/");
    const subscription = await registration?.pushManager?.getSubscription();
    if (!subscription) return;
    await removeReminder(subscription.endpoint);
    await subscription.unsubscribe();
  };
  await Promise.race([stop().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
}
