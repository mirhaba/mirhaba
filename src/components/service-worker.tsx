"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const enabled = () => process.env.NODE_ENV === "production" && "serviceWorker" in navigator;

/** People with "data saver" on didn't ask for background downloads: they get sounds and pages when they open them. */
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** While developing: a worker left from `npm run start` on the same address would keep serving its old files. */
async function removeLeftovers() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.map((r) => r.unregister()));
  for (const name of await caches.keys()) if (name.startsWith("mirhaba-")) await caches.delete(name);
}

async function tell(message: { type: string; [key: string]: unknown }) {
  const registration = await navigator.serviceWorker.ready;
  registration.active?.postMessage(message);
}

/**
 * Registers /sw.js in production, hands it the files this page already loaded, asks it to keep the audio,
 * and reports every page that is opened: tapping a link doesn't reload the page, so the service worker
 * wouldn't notice, and the page would be missing the next time the app is opened offline.
 */
export function ServiceWorker() {
  const pathname = usePathname();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && "serviceWorker" in navigator) void removeLeftovers().catch(() => {});
    if (!enabled()) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then(async () => {
        const urls = performance
          .getEntriesByType("resource")
          .map((e) => e.name)
          .filter((u) => u.startsWith(location.origin));
        await tell({ type: "CACHE_URLS", urls });
        // Albanian and Turkish audio for Quick Talk and lessons, so "Listen" works offline too.
        if (!savesData()) await tell({ type: "CACHE_AUDIO" });
      })
      .catch(() => {
        // Offline support is a bonus; never break the page over it.
      });
  }, []);

  useEffect(() => {
    if (!pathname || !enabled()) return;
    // After the page has settled, so saving a copy never competes with showing it.
    const timer = setTimeout(() => void tell({ type: "PAGE_OPENED", path: pathname, save: !savesData() }).catch(() => {}), 1000);
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
