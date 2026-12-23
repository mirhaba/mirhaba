import type { NextRequest } from "next/server";
import { hasLocale, LOCALE_COOKIE } from "@/i18n/config";
import { redirectTo } from "@/lib/request-origin";
import { createClient } from "@/lib/supabase/server";
import { localeOfPath, safeNextPath } from "@/lib/safe-redirect";
import { completeSignIn } from "@/lib/sign-in";

/**
 * Google sign-in (and PKCE email links) land here with a one-time `code`; custom email templates
 * may send a `token_hash` instead. We swap either for a session (httpOnly cookies) and continue to
 * `next` in the user's saved language.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const lang = localeOfPath(next);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const fail = () => redirectTo(`/${lang}/login?error=${tokenHash || searchParams.get("via") === "link" ? "link" : "oauth"}&next=${encodeURIComponent(next)}`);
  if (!code && !tokenHash) return fail();

  const supabase = await createClient();
  const { data, error } = tokenHash
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type === "signup" || type === "magiclink" ? type : "email" })
    : await supabase.auth.exchangeCodeForSession(code!);
  if (error || !data.user) return fail();

  // This device's choice (cookie) wins; else the account's; else the language the flow started in.
  const chosen = request.cookies.get(LOCALE_COOKIE)?.value;
  const signedIn = await completeSignIn(supabase, data.user.id, { next, lang: hasLocale(chosen) ? chosen : null, fallbackLang: lang });

  const response = redirectTo(signedIn.path);
  response.cookies.set(LOCALE_COOKIE, signedIn.lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
