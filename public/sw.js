/* Mirhaba service worker: keeps Quick Talk working offline after one visit.
 * Hand-written on purpose (small, no build-tool coupling). Bump VERSION to drop saved pages and app files.
 *
 * - Pages: network first. After 3 s (or when it fails) the saved copy; without one it keeps waiting, so a
 *   slow connection is never called "no internet". The offline page is the last resort.
 * - "/" (where the installed app starts) is a redirect made by the server: offline it opens the start page
 *   in the language used last.
 * - Pages opened by tapping a link never reach this file as a page load; the app reports them
 *   (PAGE_OPENED) and they are saved too, so lessons and dictionary words opened once work offline.
 * - Private pages (account, login, translate, admin): network only, never cached, so a
 *   signed-out copy is never shown to a signed-in user (or the reverse) and no personal
 *   data stays on the device. Offline they get the offline page.
 * - /_next/static (hashed, immutable): cache first.
 * - Generated Albanian and Turkish audio (/audio/tts): Quick Talk (in the chosen Albanian) and an opened lesson send the
 *   sounds they need, so "Listen" works offline there. Any other sound is kept once someone has listened to it.
 * - Native-speaker recordings (Supabase Storage, public "audio" bucket): Quick Talk sends their URLs once;
 *   cache first (a recording's URL never changes, a new take gets a new one).
 * - The list of sounds (/audio/tts/index.json?v=…): the address changes with the list. The saved copy only answers for the same
 *   version, or when there is no connection.
 * - Other same-origin GETs (icons): stale-while-revalidate.
 * - /api and other cross-origin requests are never cached.
 */
const VERSION = "v10"; // v10: start page offline, tapped pages offline, slow connections, sounds kept across versions
const PAGES = `mirhaba-pages-${VERSION}`;
const ASSETS = `mirhaba-assets-${VERSION}`;
// Not versioned: a sound never changes under the same name, and an update shouldn't download 5 MB again.
const AUDIO = "mirhaba-audio";
const RECORDINGS = "mirhaba-recordings";
const CURRENT = [PAGES, ASSETS, AUDIO, RECORDINGS];

// Pages with personal or session-dependent content: never cached.
const PRIVATE = /^\/((tr|sq)\/(app|login|translate|checkout)|admin)(\/|$)/;
/** What offline use depends on. */
const PRECACHE_PAGES = ["/tr", "/sq", "/tr/offline", "/sq/offline"];
const PRECACHE_FILES = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icon.svg"];
/** A note in the page cache: the language of the last page opened ("tr" or "sq"). */
const LANGUAGE_NOTE = "/__last-language";
/** A saved page is refreshed when it is opened again after this long. */
const FRESH_MS = 24 * 60 * 60 * 1000;
const SLOW_MS = 3000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------- Install and update

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      // If one of these can't be saved, the install fails and the browser tries again on the next visit.
      // One after the other: they share most of their files.
      for (const path of PRECACHE_PAGES) if (!(await savePage(pages, path, true))) throw new Error(`could not save ${path}`);
      const assets = await caches.open(ASSETS);
      await Promise.all(PRECACHE_FILES.map((url) => assets.add(url).catch(() => {})));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((name) => name.startsWith("mirhaba-") && !CURRENT.includes(name));
      await keepSounds(old).catch(() => {});
      await Promise.all(old.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

/** Earlier versions kept sounds in versioned caches: move them over instead of downloading them again. */
async function keepSounds(oldCaches) {
  const [audio, recordings] = await Promise.all([caches.open(AUDIO), caches.open(RECORDINGS)]);
  for (const name of oldCaches) {
    const from = await caches.open(name);
    for (const request of await from.keys()) {
      const target = isGeneratedAudio(new URL(request.url)) ? audio : isRecording(request.url) ? recordings : null;
      if (!target) continue;
      const response = await from.match(request, { ignoreVary: true });
      if (response?.status === 200) await target.put(request.url, response);
    }
  }
}

// ---------------------------------------------------------------- Messages from the app

self.addEventListener("message", (event) => {
  const { type, urls, path, save } = event.data ?? {};
  if (type === "PAGE_OPENED") event.waitUntil(pageOpened(path, save !== false));
  else if (type === "CACHE_URLS" && Array.isArray(urls)) event.waitUntil(saveAssets(urls));
  else if (type === "CACHE_AUDIO") event.waitUntil(refreshSounds().catch(() => {}));
  else if (type === "CACHE_SOUNDS" && Array.isArray(urls)) event.waitUntil(saveSounds(urls).catch(() => {}));
  else if (type === "CACHE_RECORDINGS" && Array.isArray(urls)) event.waitUntil(saveRecordings(urls).catch(() => {}));
});

/**
 * The app shows this page now (opened by a page load or by tapping a link): remember its language and,
 * unless the person saves data, keep a copy.
 */
async function pageOpened(path, save) {
  if (typeof path !== "string" || path.length > 300 || !/^\/(tr|sq)(\/|$)/.test(path)) return;
  const pages = await caches.open(PAGES);
  await pages.put(LANGUAGE_NOTE, new Response(path.slice(1, 3)));
  if (!save || PRIVATE.test(path)) return;
  const saved = await savedPage(pages, path);
  const age = saved ? Date.now() - Date.parse(saved.headers.get("Date") ?? "") : Infinity;
  if (!(age < FRESH_MS)) await savePage(pages, path).catch(() => {});
}

/** Keeps scripts, styles, fonts and icons (no pages, no router data) that aren't saved yet. */
async function saveAssets(urls) {
  const cache = await caches.open(ASSETS);
  await Promise.all(
    urls.filter(isAsset).map(async (url) => {
      if (!(await cache.match(url))) await cache.add(url).catch(() => {});
    }),
  );
}

function isAsset(value) {
  try {
    const url = new URL(value);
    if (url.origin !== self.location.origin || url.searchParams.has("_rsc")) return false;
    return url.pathname.startsWith("/_next/static/") || /^\/(icons|brand)\//.test(url.pathname);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- Pages

/** Only plain public pages may be saved: not redirects, not errors, not anything the server marked private. */
function cacheable(response) {
  if (response.status !== 200 || response.redirected) return false;
  return !/no-store|private/i.test(response.headers.get("Cache-Control") || "");
}

/**
 * Saves a public page under its address. Without cookies on purpose: with them the start page answers with a
 * redirect to the visitor's language, and browsers refuse to open a saved redirect.
 * `always`: also when the server says not to store it, for the pages offline use depends on. (A lesson that
 * isn't free says so: without cookies it is the "part of Premium" page, wrong for a member who is offline.)
 */
async function savePage(pages, path, always = false) {
  const response = await fetch(path, { credentials: "omit", cache: "no-cache" });
  if (always ? response.status !== 200 || response.redirected : !cacheable(response)) return false;
  await saveAssets(filesOf(await response.clone().text()));
  await pages.put(path, response);
  return true;
}

/**
 * Every script, style and font a page names (also inside the data Next.js puts into it). They are saved with the
 * page: after an update of the site the server no longer has them, and the saved page would not work.
 */
const filesOf = (html) => [...new Set(html.match(/\/_next\/static\/[^"'\\\s<>)]+/g))].map((path) => self.location.origin + path);

const savedPage = (pages, path) => pages.match(path, { ignoreSearch: true, ignoreVary: true });

async function lastLanguage(pages) {
  const note = await pages.match(LANGUAGE_NOTE);
  const lang = note ? await note.text() : "";
  if (lang === "tr" || lang === "sq") return lang;
  return (self.navigator.language || "").toLowerCase().startsWith("sq") ? "sq" : "tr";
}

async function offlinePage(path) {
  const pages = await caches.open(PAGES);
  const lang = /^\/(tr|sq)(?=\/|$)/.exec(path)?.[1] ?? (await lastLanguage(pages));
  return (await savedPage(pages, `/${lang}/offline`)) ?? Response.error();
}

async function handleNavigation(event) {
  const { request } = event;
  const { pathname } = new URL(request.url);
  if (PRIVATE.test(pathname)) return fetch(request).catch(() => offlinePage(pathname));

  const pages = await caches.open(PAGES);
  const network = fetch(request).then((response) => {
    if (cacheable(response)) event.waitUntil(pages.put(pathname, response.clone()));
    return response;
  });
  // Usual case: the network answers in time. A slow, failing or broken one is covered by the saved copy.
  const quick = await Promise.race([network.catch(() => null), sleep(SLOW_MS)]);
  if (quick && quick.status < 500) return quick;
  if (pathname === "/") return Response.redirect(new URL(`/${await lastLanguage(pages)}`, self.location.origin).href, 302);
  const saved = await savedPage(pages, pathname);
  if (saved) return saved;
  // Never opened before: a slow answer is still better than "no internet".
  return network.catch(() => offlinePage(pathname));
}

// ---------------------------------------------------------------- App files

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(ASSETS)).put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  const network = fetch(request).then((response) => {
    if (response.status === 200) event.waitUntil(cache.put(request, response.clone()));
    return response;
  });
  if (!cached) return network;
  event.waitUntil(network.catch(() => {}));
  return cached;
}

// ---------------------------------------------------------------- Sounds

const isGeneratedAudio = (url) => url.origin === self.location.origin && /^\/audio\/tts\/(v4\/\w+\/)?[0-9a-f]{16}\.mp3$/.test(url.pathname);

const RECORDING_PATH = "/storage/v1/object/public/audio/";
function isRecording(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.hostname === "127.0.0.1" || url.hostname === "localhost") && url.pathname.startsWith(RECORDING_PATH);
  } catch {
    return false;
  }
}

const SOUND_LIST = "/audio/tts/index.json";

/** The list of sounds. Never an older one while there is a connection: new sounds would stay silent, replaced ones no longer exist. */
async function soundList(event) {
  const { request } = event;
  const cache = await caches.open(ASSETS);
  const same = await cache.match(request);
  if (same) return same;
  try {
    const response = await fetch(request);
    if (response.status === 200) event.waitUntil(saveSoundList(cache, request, response.clone()));
    return response;
  } catch (error) {
    const older = await cache.match(SOUND_LIST, { ignoreSearch: true });
    if (older) return older;
    throw error;
  }
}

/** Only the newest list is kept. */
async function saveSoundList(cache, request, response) {
  await cache.put(request, response);
  for (const saved of await cache.keys()) if (new URL(saved.url).pathname === SOUND_LIST && saved.url !== request.url) await cache.delete(saved);
}

/** Once per visit: away with saved sounds that no longer exist. */
async function refreshSounds() {
  const response = await fetch(SOUND_LIST, { cache: "no-cache" });
  if (!response.ok) return;
  const { keys, dictionary = [], v4 = {} } = await response.json();
  if (!Array.isArray(keys)) return;

  const cache = await caches.open(AUDIO);
  // Texts read by ElevenLabs v4 have their file in the folder of the voice (same rule as audioUrls in src/lib/audio-key.ts).
  const folder = new Map(Object.entries(v4).flatMap(([voice, voiceKeys]) => voiceKeys.map((key) => [key, `v4/${voice}/`])));
  const files = (list) => list.filter((key) => /^[0-9a-f]{16}$/.test(key)).map((key) => `/audio/tts/${folder.get(key) ?? ""}${key}.mp3`);
  const known = new Set(files([...keys, ...dictionary]));
  for (const request of await cache.keys()) if (!known.has(new URL(request.url).pathname)) await cache.delete(request);
}

/** The sounds of the page that is open. One after the other, so they never compete with what the person is doing. */
async function saveSounds(urls) {
  const cache = await caches.open(AUDIO);
  const wanted = urls.flatMap((value) => {
    try {
      const url = new URL(value, self.location.origin);
      return isGeneratedAudio(url) ? [url.pathname] : [];
    } catch {
      return [];
    }
  });
  for (const path of wanted.slice(0, 1000)) if (!(await cache.match(path))) await cache.add(path).catch(() => {});
}

/** Quick Talk sends the recordings it shows; only ones not saved yet are downloaded. */
async function saveRecordings(urls) {
  const cache = await caches.open(RECORDINGS);
  for (const url of urls.filter(isRecording).slice(0, 500)) {
    if (!(await cache.match(url, { ignoreVary: true }))) await fetchRecording(cache, url).catch(() => {});
  }
}

/** Downloads a recording with CORS (the bucket is public) so the saved copy is a normal, playable response. */
async function fetchRecording(cache, url) {
  const response = await fetch(url, { mode: "cors", credentials: "omit" });
  if (response.status === 200) await cache.put(url, response.clone());
  return response;
}

async function recording(request) {
  try {
    const cache = await caches.open(RECORDINGS);
    const saved = await cache.match(request.url, { ignoreVary: true });
    return await requestedPart(request, saved ?? (await fetchRecording(cache, request.url)));
  } catch {
    return Response.error(); // offline and never saved: the app falls back to the generated voice
  }
}

async function generatedAudio(event) {
  const { request } = event;
  const { pathname } = new URL(request.url);
  const cache = await caches.open(AUDIO);
  let file = await cache.match(pathname);
  if (!file) {
    file = await fetch(pathname); // the whole file, even when the player asks for a part of it
    if (file.status !== 200) return file;
    event.waitUntil(cache.put(pathname, file.clone()));
  }
  return requestedPart(request, file);
}

/**
 * Players ask for audio in ranges, and Safari (every iPhone) stays silent when such a request gets the whole
 * file with status 200 instead of the part it asked for with status 206.
 */
async function requestedPart(request, response) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
  if (!range || response.status !== 200 || (!range[1] && !range[2])) return response;
  const file = await response.blob();
  const last = file.size - 1;
  const start = range[1] ? Number(range[1]) : Math.max(0, file.size - Number(range[2])); // "bytes=-500": the last 500
  const end = range[1] && range[2] ? Math.min(Number(range[2]), last) : last;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });
  return new Response(file.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${file.size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

// ---------------------------------------------------------------- Requests

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    if (isRecording(request.url)) event.respondWith(recording(request));
    return;
  }
  if (url.pathname.startsWith("/api")) return;
  // Next.js RSC payloads (client-side navigation/prefetch) go straight to the network.
  // Offline, the router then falls back to a full navigation, which the cache serves.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") event.respondWith(handleNavigation(event));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(cacheFirst(request));
  else if (isGeneratedAudio(url)) event.respondWith(generatedAudio(event));
  else if (url.pathname === SOUND_LIST) event.respondWith(soundList(event));
  else if (!url.pathname.startsWith("/_next/")) event.respondWith(staleWhileRevalidate(event));
});

// ---------------------------------------------------------------- Daily reminders and news (web push, sent by
// /api/cron/reminders and src/lib/notifications/send.ts)

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || "Mirhaba", {
        body: data.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: data.tag || "mirhaba",
        renotify: false,
        data: { url: typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/" },
      }),
      // Open pages count their unread notifications again (the bell in the header).
      self.clients
        .matchAll({ type: "window" })
        .then((windows) => windows.forEach((client) => client.postMessage({ type: "NOTIFICATION" })))
        .catch(() => {}),
    ]),
  );
});

// Tapping the notification opens (or focuses) the app on the right page.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = windows.find((client) => client.url.startsWith(self.location.origin) && "focus" in client);
      if (!open) return self.clients.openWindow(target);
      const client = await open.focus();
      // A window this worker doesn't control can't be steered: open a new one instead.
      return "navigate" in client ? client.navigate(target).catch(() => self.clients.openWindow(target)) : client;
    })(),
  );
});
