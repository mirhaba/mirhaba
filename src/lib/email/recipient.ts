import "server-only";
import { defaultLocale, hasLocale, intlLocale, KOSOVO_TIME, type Locale } from "@/i18n/config";
import type { createAdminClient } from "@/lib/supabase/admin";

/** Where to write to someone, and in which language (their interface language). Throws when there is no address. */
export async function emailRecipient(db: ReturnType<typeof createAdminClient>, userId: string): Promise<{ email: string; lang: Locale }> {
  const [{ data: auth, error }, { data: profile }] = await Promise.all([
    db.auth.admin.getUserById(userId),
    db.from("profiles").select("ui_lang").eq("id", userId).maybeSingle(),
  ]);
  if (error) throw new Error(error.message);
  const email = auth.user?.email;
  if (!email) throw new Error("this account has no email address");
  return { email, lang: hasLocale(profile?.ui_lang) ? profile.ui_lang : defaultLocale };
}

/** "1 Ocak 2027" / "1 janar 2027", in Kosovo time. */
export const emailDate = (iso: string, lang: Locale) =>
  new Intl.DateTimeFormat(intlLocale[lang], { dateStyle: "long", timeZone: KOSOVO_TIME }).format(new Date(iso));
