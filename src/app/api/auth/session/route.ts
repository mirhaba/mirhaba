import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { LOCALE_COOKIE, locales } from "@/i18n/config";
import { isSameOrigin } from "@/lib/request-origin";
import { completeSignIn } from "@/lib/sign-in";
import { createClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  access_token: z.string().min(20).max(8192),
  refresh_token: z.string().min(1).max(1024),
  /** The page the link landed on: its language, and where the person was going. */
  lang: z.enum(locales),
  next: z.string().max(2048).nullish(),
});

/**
 * Email sign-in links (implicit flow) deliver the session in the URL fragment, which only the
 * browser can read. AuthLinkHandler posts the tokens here so the session is stored the same way
 * as every other sign-in: in httpOnly cookies set by the server (plus the signed-in hint).
 * setSession() verifies the access token with Supabase before anything is written.
 * Answers with the page to open: a new account gives its one-time consent first, like after every other sign-in.
 */
export async function POST(request: NextRequest) {
  // Same-origin only: stops another site from signing a visitor into someone else's account.
  if (!isSameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ ok: false }, { status: 400 });

  const { access_token, refresh_token, lang, next } = body.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error || !data.user) return NextResponse.json({ ok: false }, { status: 401 });

  const { path } = await completeSignIn(supabase, data.user.id, { next, lang });
  const response = NextResponse.json({ ok: true, next: path });
  response.cookies.set(LOCALE_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
