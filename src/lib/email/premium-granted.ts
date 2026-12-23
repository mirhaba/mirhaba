import "server-only";
import { getDictionary } from "@/i18n/dictionaries";
import { fill } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import type { createAdminClient } from "@/lib/supabase/admin";
import { emailDate, emailRecipient } from "./recipient";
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
  const { email, lang } = await emailRecipient(db, userId);
  const t = (await getDictionary(lang)).emails.premiumGranted;
  const untilText = fill(t.until, { date: emailDate(until, lang) });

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
