import { createHash } from "node:crypto";
import { after, NextResponse, userAgent, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { adminEmails } from "@/lib/admin/auth";
import { cleanPath, countryCode, deviceType, isBotUserAgent, localeOf, referrerHost, validId } from "@/lib/analytics";
import { checkLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/request-origin";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
import { fetchWithin } from "@/lib/supabase/outage";

/**
 * Counts one page view (sent by <PageViewTracker /> with navigator.sendBeacon).
 * Answers at once with 204; the checks and the insert run after the response (`after`), so the
 * page never waits. Bots, the admin area and the site owners' own visits are not counted.
 * No IP address is stored: see supabase/migrations/20261220120000_site_analytics.sql.
 */

const noContent = () => new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/** Today's salt from the database, kept in memory until the UTC day changes. */
let saltCache: { day: string; salt: string } | null = null;
async function dailySalt(db: ReturnType<typeof createAdminClient>): Promise<string | null> {
  const day = new Date().toISOString().slice(0, 10);
  if (saltCache?.day === day) return saltCache.salt;
  const { data, error } = await db.rpc("analytics_daily_salt");
  if (error || typeof data !== "string") {
    console.error("analytics salt failed", error?.message);
    return null;
  }
  saltCache = { day, salt: data };
  return data;
}

const sha = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 32);

export async function POST(request: NextRequest) {
  // Only our own pages may send views.
  const sameSite = request.headers.has("origin") ? isSameOrigin(request) : request.headers.get("sec-fetch-site") === "same-origin";
  if (!sameSite) return noContent();

  const ua = request.headers.get("user-agent");
  const agent = userAgent(request);
  if (agent.isBot || isBotUserAgent(ua)) return noContent();

  // sendBeacon posts text/plain (no CORS preflight); the body is JSON.
  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 2000) return noContent();
    body = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return noContent();
  }
  const path = cleanPath(body.path);
  if (!path) return noContent();

  const ip = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const country = countryCode(request.headers.get("x-vercel-ip-country") ?? request.headers.get("cf-ipcountry"));
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const cookies = request.cookies.getAll();
  const signedIn = cookies.some((c) => c.name.startsWith("sb-"));
  const vid = validId(body.vid);
  const sid = validId(body.sid);
  const utm = typeof body.utm === "string" && body.utm.trim() ? body.utm.trim().toLowerCase().slice(0, 100) : null;

  after(async () => {
    try {
      if (!(await checkLimit("analyticsIp", ip))) return;

      let userId: string | null = null;
      if (signedIn) {
        const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
          global: { fetch: fetchWithin(8_000) },
          cookies: { getAll: () => cookies, setAll: () => {} }, // read-only: the proxy refreshes sessions
        });
        const { data } = await supabase.auth.getUser();
        const user = data.user;
        // The owners browsing their own site would skew the numbers.
        if (user?.email && adminEmails().has(user.email.toLowerCase())) return;
        userId = user?.id ?? null;
      }

      const db = createAdminClient();
      let visitorId = vid;
      let sessionId = sid;
      if (!visitorId) {
        // No analytics consent: a daily, cookieless id. The salt is deleted after today, so this
        // hash can never be turned back into an IP or linked to another day.
        const salt = await dailySalt(db);
        if (!salt) return;
        visitorId = `c-${sha(`${salt}|${ip}|${ua ?? ""}`)}`;
        sessionId = visitorId;
      }

      const { error } = await db.from("page_views").insert({
        path,
        locale: localeOf(path),
        visitor_id: visitorId,
        session_id: sessionId ?? visitorId,
        persistent: !!vid,
        user_id: userId,
        referrer_host: referrerHost(body.referrer, host),
        utm_source: utm,
        device: deviceType(agent.device.type),
        browser: agent.browser.name?.slice(0, 50) ?? null,
        os: agent.os.name?.slice(0, 50) ?? null,
        country,
      });
      if (error) console.error("page view insert failed", error.message);
    } catch (error) {
      console.error("page view failed", error instanceof Error ? error.message : error);
    }
  });

  return noContent();
}
