/* Mirhaba service worker: keeps Quick Talk working offline after one visit.
 * Hand-written on purpose (small, no build-tool coupling). Bump VERSION to drop old caches.
 *
 * - Pages: network first (3 s timeout), then cache, then the offline page.
 * - Private pages (account, login, translate, admin): network only, never cached, so a
 *   signed-out copy is never shown to a signed-in user (or the reverse) and no personal
 *   data stays on the device. Offline they get the offline page.
 * - /_next/static (hashed, immutable): cache first.
 * - Other same-origin GETs (icons, fonts, audio): stale-while-revalidate.
 * - Generated Albanian and Turkish audio (/audio/tts): the page asks for all of it once, so "Listen" works offline.
 * - Native-speaker recordings (Supabase Storage, public "audio" bucket): Quick Talk sends their URLs once;
 *   cache first (a recording's URL never changes, a new take gets a new one).
 * - /api and other cross-origin requests are never cached.
 */
const VERSION = "v9"; // v9: offline recordings (v8: offline Albanian audio; v7: checkout pages are private too)
const PAGES = `mirhaba-pages-${VERSION}`;
const ASSETS = `mirhaba-assets-${VERSION}`;
// Pages with personal or session-dependent content: never cached.
const PRIVATE = /^\/((tr|sq)\/(app|login|translate|checkout)|admin)(\/|$)/;
const PRECACHE = ["/tr", "/sq", "/tr/offline", "/sq/offline", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The page sends the URLs it already loaded (JS/CSS chunks) so they're cached too.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_URLS" || !Array.isArray(event.data.urls)) return;
  const urls = event.data.urls.filter((u) => {
    try {
      const url = new URL(u);
      return url.origin === self.location.origin && !url.pathname.startsWith("/api") && !PRIVATE.test(url.pathname);
    } catch {
      return false;
    }
  });
  event.waitUntil(caches.open(ASSETS).then((cache) => Promise.all(urls.map((u) => cache.add(u).catch(() => {})))));
});

// The page asks for the generated audio once per visit; only files not cached yet are downloaded.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_AUDIO") return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(ASSETS);
      const index = await fetch("/audio/tts/index.json").then((r) => (r.ok ? r.json() : { keys: [] }));
      await cache.put("/audio/tts/index.json", new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json" } }));
      for (const key of Array.isArray(index.keys) ? index.keys : []) {
        if (!/^[0-9a-f]{16}$/.test(key)) continue;
        const url = `/audio/tts/${key}.mp3`;
        if (!(await cache.match(url))) await cache.add(url).catch(() => {});
      }
    })().catch(() => {}),
  );
});

// ---------- Native-speaker recordings (cross-origin, Supabase Storage) ----------
const RECORDINGS = `mirhaba-recordings-${VERSION}`;
const RECORDING_PATH = "/storage/v1/object/public/audio/";

function isRecording(u) {
  try {
    const url = new URL(u);
    return (url.protocol === "https:" || url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.pathname.startsWith(RECORDING_PATH);
  } catch {
    return false;
  }
}

/** Downloads a recording with CORS (the bucket is public) so the stored copy is a normal, playable response. */
async function fetchRecording(cache, url) {
  const response = await fetch(url, { mode: "cors", credentials: "omit" });
  if (response.ok) await cache.put(url, response.clone());
  return response;
}

// Quick Talk sends the recordings it shows; only ones not cached yet are downloaded.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_RECORDINGS" || !Array.isArray(event.data.urls)) return;
  const urls = event.data.urls.filter(isRecording).slice(0, 500);
  event.waitUntil(
    (async () => {
      const cache = await caches.open(RECORDINGS);
      for (const url of urls) {
        if (!(await cache.match(url, { ignoreVary: true }))) await fetchRecording(cache, url).catch(() => {});
      }
    })().catch(() => {}),
  );
});

async function recording(request) {
  const cache = await caches.open(RECORDINGS);
  const cached = await cache.match(request.url, { ignoreVary: true });
  if (cached) return cached;
  try {
    return await fetchRecording(cache, request.url);
  } catch {
    return Response.error(); // offline and never cached: the app falls back to the generated voice
  }
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

/** Only plain public pages go in the cache: not redirects, not anything the server marked private. */
function cacheable(response) {
  if (!response.ok || response.redirected) return false;
  const cacheControl = response.headers.get("Cache-Control") || "";
  return !/no-store|private/i.test(cacheControl);
}

async function offlinePage(request) {
  const lang = new URL(request.url).pathname.startsWith("/sq") ? "sq" : "tr";
  return (await caches.match(`/${lang}/offline`)) ?? Response.error();
}

async function handleNavigation(request) {
  if (PRIVATE.test(new URL(request.url).pathname)) {
    try {
      return await fetch(request);
    } catch {
      return offlinePage(request);
    }
  }
  const cache = await caches.open(PAGES);
  try {
    const response = await Promise.race([fetch(request), timeout(3000)]);
    if (cacheable(response)) cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreSearch: true });
    return cached ?? offlinePage(request);
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(ASSETS)).put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached);
  return cached ?? network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && isRecording(request.url)) {
    event.respondWith(recording(request));
    return;
  }
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api")) return;
  // Next.js RSC payloads (client-side navigation/prefetch) go straight to the network.
  // Offline, the router then falls back to a full navigation, which the cache serves.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else if (!url.pathname.startsWith("/_next/")) {
    event.respondWith(staleWhileRevalidate(request));
  }
});

// ---------- Daily reminders (web push, sent by /api/cron/reminders) ----------
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Mirhaba", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: data.tag || "mirhaba",
      renotify: false,
      data: { url: typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/" },
    }),
  );
});

// Tapping the notification opens (or focuses) the app on the right page.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          return client.focus().then((c) => ("navigate" in c ? c.navigate(target) : c));
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
