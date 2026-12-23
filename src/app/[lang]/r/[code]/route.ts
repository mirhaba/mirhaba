import type { NextRequest } from "next/server";
import { hasLocale } from "@/i18n/config";
import { REFERRAL_COOKIE, REFERRAL_COOKIE_MAX_AGE } from "@/lib/referral";
import { checkInvite } from "@/lib/referral-server";
import { redirectTo } from "@/lib/request-origin";

/**
 * Invite link: /tr/r/ABCD2345 (a bare /r/ABCD2345 gets the visitor's language from the proxy).
 * Remembers the code in a cookie and opens sign-up. The code is redeemed once the new account
 * gives its first consent (see claimInvite), never before, so links can't be farmed by visiting.
 *
 * `invited=1` shows "7 days of Premium for both", so it is only added for a code that can still keep that
 * promise. An unknown code, or an inviter at the limit, opens the normal sign-up. When the check itself
 * fails, the code is kept but nothing is promised.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/[lang]/r/[code]">) {
  const { lang: rawLang, code: rawCode } = await params;
  const lang = hasLocale(rawLang) ? rawLang : "tr";
  const code = rawCode.toUpperCase();
  const state = await checkInvite(code);

  const response = redirectTo(`/${lang}/login?mode=signup${state === "open" ? "&invited=1" : ""}`);
  if (state !== "closed") {
    response.cookies.set(REFERRAL_COOKIE, code, {
      path: "/",
      maxAge: REFERRAL_COOKIE_MAX_AGE,
      sameSite: "lax",
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
    });
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
