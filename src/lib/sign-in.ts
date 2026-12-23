import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hasLocale, type Locale } from "@/i18n/config";
import { afterLoginPath, safeNextPath } from "@/lib/safe-redirect";

/**
 * The end of every sign-in (password, email link, Google): saves the language to the account if it changed and
 * says where to go: the one-time consent first if it is missing, then on to `next`.
 *
 * `lang`: the language the person is using right now, or null when unknown (then the account's language).
 * It wins over the account's: taking the stored one instead switched people back on every sign-in.
 */
export async function completeSignIn(
  supabase: SupabaseClient,
  userId: string,
  { next, lang, fallbackLang = "tr" }: { next: string | null | undefined; lang: Locale | null; fallbackLang?: Locale },
): Promise<{ path: string; lang: Locale }> {
  const { data: profile } = await supabase.from("profiles").select("ui_lang, age_confirmed_at").eq("id", userId).single();
  const uiLang = lang ?? (hasLocale(profile?.ui_lang) ? profile.ui_lang : fallbackLang);
  if (profile && profile.ui_lang !== uiLang) await supabase.from("profiles").update({ ui_lang: uiLang }).eq("id", userId);
  return { lang: uiLang, path: afterLoginPath(safeNextPath(next, uiLang), uiLang, !!profile?.age_confirmed_at) };
}
