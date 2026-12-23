import "server-only";
import { getDictionary } from "@/i18n/dictionaries";
import { fill } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import type { createAdminClient } from "@/lib/supabase/admin";
import { emailDate, emailRecipient } from "./recipient";
import { sendEmail } from "./send";

/**
 * Tells an inviter that a friend joined with their link and until when their Premium now runs, in their
 * interface language. Says nothing about who the friend is. Call it once per rewarded claim, with the new
 * member's id. Throws when it couldn't be sent.
 */
export async function sendFriendJoinedEmail(db: ReturnType<typeof createAdminClient>, friendId: string): Promise<void> {
  const { data: referral, error } = await db.from("referrals").select("referrer_id").eq("referred_id", friendId).maybeSingle();
  if (error) throw new Error(error.message);
  const inviterId: string | null | undefined = referral?.referrer_id;
  if (!inviterId) throw new Error("the inviter's account no longer exists");

  const [{ email, lang }, { data: premium, error: unknown }] = await Promise.all([
    emailRecipient(db, inviterId),
    db
      .from("subscriptions")
      .select("current_period_end")
      .eq("user_id", inviterId)
      .eq("status", "active")
      .order("current_period_end", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (unknown || !premium) throw new Error(unknown?.message ?? "the inviter has no active Premium");

  const t = (await getDictionary(lang)).emails.friendJoined;
  const until = fill(t.until, { date: emailDate(premium.current_period_end, lang) });
  await sendEmail(email, t.subject, {
    lang,
    siteUrl,
    preview: until,
    title: t.title,
    paragraphs: [t.joined, until],
    button: { label: t.button, href: `${siteUrl}/${lang}/app` },
    note: t.note,
    footer: t.footer,
  });
}
