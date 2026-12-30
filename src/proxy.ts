import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { defaultLocale, hasLocale, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { corsFor, parseOrigins } from "@/lib/cors";
import { safeNextPath } from "@/lib/safe-redirect";
import { siteUrl } from "@/lib/site";
import { sessionCookieWrites } from "@/lib/supabase/cookies";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
import { fetchWithin, identifyStrictly, within } from "@/lib/supabase/outage";

function pickLocale(request: NextRequest): Locale {
  const fromCookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (hasLocale(fromCookie)) return fromCookie;

  // Albanian browsers get Albanian; everyone else gets Turkish (the default).
  const accept = request.headers.get("accept-language") ?? "";
  const first = accept.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  return first === "sq" ? "sq" : defaultLocale;
}

/** Routes that need a fresh session. Everything else (Quick Talk!) never waits on auth. */
const AUTH_ROUTE = /^\/(tr|sq)\/(app|login|translate|checkout)(\/|$)/;
/**
 * A Premium lesson reads the session while the page renders, where a renewed one can't be saved (cookies are
 * read-only there): the browser would keep the used-up token and be signed out a little later. So it is renewed
 * here first. Without a session, or while it is still valid, this costs no request.
 */
const LESSON_ROUTE = /^\/(tr|sq)\/learn\/[^/]+$/;
const hasSession = (request: NextRequest) => request.cookies.getAll().some((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name));

const corsOrigins = parseOrigins(process.env.CORS_ALLOWED_ORIGINS).add(siteUrl);

/** /api requests only get CORS headers here; sessions and checks stay in the route handlers. */
function apiCors(request: NextRequest): NextResponse {
  const { preflight, allowed, headers } = corsFor(
    {
      method: request.method,
      pathname: request.nextUrl.pathname,
      origin: request.headers.get("origin"),
      requestedMethod: request.headers.get("access-control-request-method"),
    },
    corsOrigins,
  );
  if (preflight) return new NextResponse(null, { status: allowed ? 204 : 403, headers });
  return NextResponse.next({ headers });
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) return apiCors(request);
  const segment = pathname.split("/")[1];

  // The admin dashboard lives outside the locales (/admin) and always needs a fresh session.
  const isAdmin = segment === "admin";

  // 1) Locale prefix: "/" → "/tr", "/foo" → "/tr/foo".
  if (!hasLocale(segment) && !isAdmin) {
    // Pages are only ever opened with GET. A POST here is Vercel Web Analytics reporting a view
    // (/_vercel/insights/view or /<unique-path>/view): a redirect would lose it.
    if (request.method === "POST") return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // The bare start page ("/tr", "/sq") follows the language the person chose on this device. Apps
  // installed before the manifest's start_url became "/" (iPhones keep it) and old bookmarks open
  // "/tr"; without this an Albanian speaker would land in Turkish every time. Deeper links are kept.
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;
  // Only for real page loads: a router prefetch runs before any click, so redirecting it by the old
  // cookie would get cached and undo the language switch. (The matcher below leaves prefetches out: here
  // they can't be told apart, Next.js removes that header.)
  // Locale start pages only: "/admin" is also a single segment and must never be redirected here.
  if (!isAdmin && pathname === `/${segment}` && hasLocale(remembered) && remembered !== segment) {
    const url = request.nextUrl.clone();
    url.pathname = `/${remembered}`;
    return NextResponse.redirect(url);
  }

  const needsUser = AUTH_ROUTE.test(pathname) || isAdmin;
  if (!needsUser && !(LESSON_ROUTE.test(pathname) && hasSession(request))) return NextResponse.next();

  // 2) Refresh the Supabase session (rotates tokens into httpOnly cookies) and guard routes.
  let response = NextResponse.next({ request });
  const client = createServerClient(supabaseUrl, supabasePublishableKey, {
    global: { fetch: fetchWithin(4_000) },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of sessionCookieWrites(cookiesToSet)) response.cookies.set(name, value, options);
        // Auth responses must never be cached by a CDN.
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });
  const supabase = identifyStrictly(client);

  if (!needsUser) {
    // Renews an expired session; the lesson page itself verifies the user.
    await within(supabase.auth.getSession()).catch(() => {});
    return response;
  }

  // getUser() asks Supabase to verify the token; never trust the cookie alone.
  let user: User | null;
  try {
    ({
      data: { user },
    } = await supabase.auth.getUser());
  } catch {
    // Supabase doesn't answer. Asking a member to sign in would be wrong, and that doesn't work now either: the page
    // asks again and shows "try again". (Every page and action checks the user itself; nothing opens up here.)
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const redirectKeepingCookies = (to: string) => {
    const redirect = NextResponse.redirect(new URL(to, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  if (isAdmin && !user) {
    // Whether this account is an admin (ADMIN_EMAILS) is checked by the admin layout and every action.
    return redirectKeepingCookies(`/${pickLocale(request)}/login?next=${encodeURIComponent(pathname + search)}`);
  }

  const isApp = /^\/(tr|sq)\/(app|checkout)(\/|$)/.test(pathname);
  if (isApp && !user) {
    return redirectKeepingCookies(`/${segment}/login?next=${encodeURIComponent(pathname + search)}`);
  }
  const LOGIN = /^\/(tr|sq)\/login(\/|$)/;
  if (LOGIN.test(pathname) && user) {
    // Already signed in (e.g. in another tab): go where the link was going, never back to the login page.
    const next = safeNextPath(request.nextUrl.searchParams.get("next"), hasLocale(segment) ? segment : undefined);
    return redirectKeepingCookies(LOGIN.test(next) ? `/${segment}/app` : next);
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/**
 * Where this file runs. It runs before the CDN's ready-made pages and every run is server time (Vercel: 4 hours a month), so
 * public pages are left out: for them it would do nothing. One page view loads about 24 links in advance; those are left out
 * too, except where a session or a redirect depends on it. A new page that needs a session must be added here and to AUTH_ROUTE.
 * Next.js reads this at build time: no variables. The cookies are LOCALE_COOKIE and SIGNED_IN_HINT. Checked by tests/proxy.test.ts.
 */
export const config = {
  matcher: [
    // CORS headers only.
    "/api/:path*",
    // Addresses without a language ("/", "/learn") and /admin. Not: Next internals, metadata/PWA files, anything with an extension.
    "/((?!(?:tr|sq)(?:/|$)|_next|api|monitoring|icons|manifest.webmanifest|sw.js|robots.txt|sitemap.xml|.*\\..*).*)",
    // The start page, only when this device remembers the other language.
    { source: "/tr", has: [{ type: "cookie", key: "MIRHABA_LOCALE", value: "sq" }], missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/sq", has: [{ type: "cookie", key: "MIRHABA_LOCALE", value: "tr" }], missing: [{ type: "header", key: "next-router-prefetch" }] },
    // Pages with an account: always.
    "/:lang(tr|sq)/:area(app|login|checkout)/:path*",
    // Translate, for everyone and for links loaded in advance only when signed in (the session may need renewing).
    { source: "/:lang(tr|sq)/translate/:path*", missing: [{ type: "header", key: "next-router-prefetch" }] },
    { source: "/:lang(tr|sq)/translate/:path*", has: [{ type: "cookie", key: "MIRHABA_SIGNED_IN", value: "1" }] },
    // Lessons, when signed in (a Premium lesson reads the session).
    { source: "/:lang(tr|sq)/learn/:lesson", has: [{ type: "cookie", key: "MIRHABA_SIGNED_IN", value: "1" }] },
  ],
};
