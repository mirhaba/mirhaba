"use client";

import { useEffect } from "react";
import { SIGNED_IN_HINT } from "@/lib/supabase/cookies";
import {
  adoptPreferences,
  PREFERENCES_CHANGED_EVENT,
  preferencesUpdatedAt,
  PREFS_ACCOUNT_KEY,
  readPreferences,
  storageGet,
  storageSet,
} from "@/lib/preferences";

const looksSignedIn = () => document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`);

/**
 * Keeps the dashboard preferences in step with the account (signed in only): once after the page
 * is idle, and a moment after every change. Offline or signed out it does nothing; the
 * preferences simply stay on this phone and sync next time.
 */
export function PreferencesSync() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running = false;
    let again = false;

    const sync = async () => {
      if (running) {
        again = true; // changed while a sync is running: one more round when it's done
        return;
      }
      running = true;
      try {
        do {
          again = false;
          if (!looksSignedIn()) break;
          const { syncPreferences } = await import("@/lib/preferences-sync-action");
          const sentAt = preferencesUpdatedAt();
          const result = await syncPreferences({ prefs: readPreferences(), updatedAt: sentAt, account: storageGet(PREFS_ACCOUNT_KEY) });
          if (!result.signedIn || !result.ok) break;
          storageSet(PREFS_ACCOUNT_KEY, result.account);
          // Something was changed on this phone during the request: that choice is the newest one, send it.
          if (preferencesUpdatedAt() !== sentAt) again = true;
          else if (result.prefs) adoptPreferences(result.prefs, result.updatedAt);
        } while (again);
      } catch {
        /* offline: try again next time */
      } finally {
        running = false;
        again = false;
      }
    };

    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(sync, 1200);
    };

    const first = setTimeout(() => {
      if ("requestIdleCallback" in window) requestIdleCallback(() => void sync(), { timeout: 4000 });
      else void sync();
    }, 1500);
    window.addEventListener(PREFERENCES_CHANGED_EVENT, soon);
    window.addEventListener("online", soon);
    return () => {
      clearTimeout(first);
      clearTimeout(timer);
      window.removeEventListener(PREFERENCES_CHANGED_EVENT, soon);
      window.removeEventListener("online", soon);
    };
  }, []);

  return null;
}
