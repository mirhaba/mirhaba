// Notifications: the rules shared by the admin form, the server and the site. Pure functions: tested in
// tests/notifications.test.ts. The database checks the same limits (migration 20261229120000).

import { localizedPath } from "../site.ts";

export type Lang = "tr" | "sq";

export const KINDS = ["news", "gift", "fix", "tip", "warning"] as const;
export type Kind = (typeof KINDS)[number];

export const AUDIENCES = ["all", "premium", "free", "person"] as const;
export type Audience = (typeof AUDIENCES)[number];

export const TITLE_MAX = 80;
export const BODY_MAX = 600;

export type Texts = { title_tr: string; title_sq: string; body_tr: string; body_sq: string };

/** Title and text in someone's language; the other one when it wasn't written in theirs. */
export function textsIn(n: Texts, lang: Lang): { title: string; body: string } {
  const both = { tr: { title: n.title_tr, body: n.body_tr }, sq: { title: n.title_sq, body: n.body_sq } };
  const own = both[lang];
  return own.title.trim() && own.body.trim() ? own : both[lang === "tr" ? "sq" : "tr"];
}

/**
 * What the admin typed as "where the button leads", in the form it is stored: a page of the site without its language
 * ("/learn"), or an https address. "" = no button. null = not usable.
 */
export function cleanLink(raw: string, siteOrigin: string): string | null {
  const value = raw.trim();
  if (!value) return "";
  if (value.length > 500) return null;
  let path = value;
  if (!value.startsWith("/")) {
    let url: URL;
    try {
      url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`);
    } catch {
      return null;
    }
    const bare = (host: string) => host.replace(/^www\./, "");
    if (bare(url.host) !== bare(new URL(siteOrigin).host)) {
      return url.protocol === "https:" && url.hostname.includes(".") && !url.username ? url.href : null;
    }
    path = url.pathname + url.search + url.hash; // a page of our own, copied from the address bar
  }
  // "//evil.com" and "/\evil.com" look like pages but lead elsewhere.
  if (/^\/[/\\]/.test(path) || /[\s\\]/.test(path)) return null;
  // Stored without a language, dictionary pages by their Turkish name: everyone gets the page in their own language.
  const lang = /^\/(tr|sq)(?=[/?#]|$)/.exec(path)?.[1];
  if (lang === "sq") path = localizedPath(path, "tr");
  path = path.replace(/^\/tr(?=[/?#]|$)/, "");
  return path.startsWith("/") ? path : `/${path}`;
}

/** The address for someone's language, and whether it leaves the site. */
export function linkFor(link: string | null, lang: Lang): { href: string; external: boolean } | null {
  if (!link) return null;
  if (link.startsWith("https://")) return { href: link, external: true };
  if (!/^\/([^/\\]|$)/.test(link)) return null;
  return { href: localizedPath(`/tr${link === "/" ? "" : link}`, lang), external: false };
}

export type State = "draft" | "scheduled" | "sent";
export function stateOf(n: { publish_at: string | null; delivered_at: string | null }): State {
  return n.delivered_at ? "sent" : n.publish_at ? "scheduled" : "draft";
}

// ---------- Planned times are typed and shown in Kosovo time, wherever the server runs ----------

const ZONE = "Europe/Belgrade";

/** Minutes Kosovo is ahead of UTC at that moment (60 in winter, 120 in summer). */
function offsetAt(ms: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(ms)
      .map((part) => [part.type, part.value]),
  );
  return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(ms / 60_000) * 60_000) / 60_000);
}

/** "2026-12-31T18:00" (Kosovo time, from <input type="datetime-local">) → ISO time, or null when it isn't a time. */
export function fromKosovo(local: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
  if (!m) return null;
  const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  if (Number.isNaN(asUtc)) return null;
  // Twice: around the clock change the first guess can have the other offset.
  const guess = asUtc - offsetAt(asUtc) * 60_000;
  return new Date(asUtc - offsetAt(guess) * 60_000).toISOString();
}

/** ISO time → "2026-12-31T18:00" in Kosovo time. */
export function toKosovo(iso: string): string {
  const ms = Date.parse(iso);
  return new Date(ms + offsetAt(ms) * 60_000).toISOString().slice(0, 16);
}
