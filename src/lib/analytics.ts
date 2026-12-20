// First-party page-view analytics: the parts shared by the browser beacon, /api/analytics/view and tests.
// Plain functions only (no Next.js or Node imports), so `npm test` can run them.

export const ANALYTICS_ENDPOINT = "/api/analytics/view";
/** localStorage key of the random visitor id. Only set after the visitor accepted analytics cookies. */
export const VISITOR_KEY = "mirhaba_vid";
/** sessionStorage key of the current visit: { id, t } where t is the last view (ms). */
export const SESSION_KEY = "mirhaba_sid";
/** A visit ends after 30 minutes without a page view (the usual definition). */
export const SESSION_IDLE_MS = 30 * 60 * 1000;

export type ViewPayload = {
  path: string;
  referrer?: string;
  utm?: string;
  vid?: string;
  sid?: string;
};

/** Crawlers, link previews, monitoring and headless browsers: never counted. */
const BOT_UA =
  /bot|crawl|spider|slurp|preview|fetch|monitor|lighthouse|headless|phantom|puppeteer|playwright|selenium|curl|wget|python|axios|node-fetch|go-http|java\/|httpclient|facebookexternalhit|whatsapp|telegram|discord|skype|embedly|quora link|pinterest|vercel-|uptime|pingdom|gtmetrix/i;

export function isBotUserAgent(ua: string | null | undefined): boolean {
  return !ua || ua.length < 20 || BOT_UA.test(ua);
}

/** Only the locale pages are tracked; never /admin, /api or anything else. Returns the cleaned path or null. */
export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const path = raw.split(/[?#]/)[0]!.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1");
  if (path.length > 300 || !/^\/(tr|sq)(\/|$)/.test(path)) return null;
  // Sign-in callbacks and similar carry one-time codes in the path itself on some providers: keep it generic.
  return path.replace(/\/(auth|callback)\/[^/]+.*$/, "/$1");
}

export function localeOf(path: string): "tr" | "sq" | null {
  const segment = path.split("/")[1];
  return segment === "tr" || segment === "sq" ? segment : null;
}

/** The host a visit came from, or null for direct visits and links inside the site. */
export function referrerHost(raw: unknown, ownHost: string): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      // Android apps send e.g. android-app://com.google.android.gm
      return url.protocol === "android-app:" ? url.hostname.slice(0, 253) || null : null;
    }
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const own = ownHost.toLowerCase().replace(/^www\./, "").split(":")[0];
    if (!host || host === own || host === "localhost" || host === "127.0.0.1") return null;
    return host.slice(0, 253);
  } catch {
    return null;
  }
}

/** utm_source (or ref) from the page's query string, e.g. links shared in Instagram bios. */
export function utmSource(search: string): string | undefined {
  const params = new URLSearchParams(search);
  const value = (params.get("utm_source") ?? params.get("ref") ?? "").trim().toLowerCase();
  return value ? value.slice(0, 100) : undefined;
}

export function deviceType(type: string | undefined): "desktop" | "mobile" | "tablet" | "other" {
  if (!type) return "desktop";
  if (type === "mobile" || type === "tablet") return type;
  return "other";
}

const ID = /^[A-Za-z0-9-]{8,64}$/;
export function validId(value: unknown): string | null {
  return typeof value === "string" && ID.test(value) ? value : null;
}

/** ISO 3166 alpha-2 from the host's geo header (Vercel: x-vercel-ip-country, Cloudflare: cf-ipcountry). */
export function countryCode(value: string | null | undefined): string | null {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1" ? code : null;
}
