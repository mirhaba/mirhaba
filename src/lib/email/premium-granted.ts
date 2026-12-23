import "server-only";
import { defaultLocale, hasLocale, intlLocale, KOSOVO_TIME } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fill } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import type { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "./send";

/**
 * Tells someone an admin gave them Premium (or more of it), in their interface language.
 * `earlyGift`: say it's a gift for being an early (beta) user.
 * Returns the address it went to; throws when it couldn't be sent.
 */
export async function sendPremiumGrantedEmail(
  db: ReturnType<typeof createAdminClient>,
  userId: string,
  until: string,
  { earlyGift }: { earlyGift: boolean },
): Promise<string> {
  const [{ data: auth, error }, { data: profile }] = await Promise.all([
    db.auth.admin.getUserById(userId),
    db.from("profiles").select("ui_lang").eq("id", userId).maybeSingle(),
  ]);
  if (error) throw new Error(error.message);
  const email = auth.user?.email;
  if (!email) throw new Error("this account has no email address");

  const lang = hasLocale(profile?.ui_lang) ? profile.ui_lang : defaultLocale;
  const t = (await getDictionary(lang)).emails.premiumGranted;
  const date = new Intl.DateTimeFormat(intlLocale[lang], { dateStyle: "long", timeZone: KOSOVO_TIME }).format(new Date(until));
  const untilText = fill(t.until, { date });

  await sendEmail(email, earlyGift ? t.giftSubject : t.subject, {
    lang,
    siteUrl,
    preview: untilText,
    title: earlyGift ? t.giftTitle : t.title,
    paragraphs: [...(earlyGift ? [t.giftIntro] : []), untilText, t.includes],
    button: { label: t.button, href: `${siteUrl}/${lang}/app` },
    note: t.noRenewal,
    footer: t.footer,
  });
  return email;
}
