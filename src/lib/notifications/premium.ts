import "server-only";
import { after } from "next/server";
import { getDictionary } from "@/i18n/dictionaries";
import { emailDate } from "@/lib/email/recipient";
import { fill } from "@/lib/format";
import type { createAdminClient } from "@/lib/supabase/admin";
import { sendDueNotifications } from "./send";

/** Puts "your Premium is active" on someone's list (and phone). `gift`: thank them for being an early user. */
export async function notifyPremiumGranted(
  db: ReturnType<typeof createAdminClient>,
  userId: string,
  until: string,
  { gift }: { gift: boolean },
): Promise<void> {
  const [tr, sq] = (await Promise.all([getDictionary("tr"), getDictionary("sq")])).map((d) => d.notifications);
  const { error } = await db.from("notifications").insert({
    kind: "gift",
    title_tr: gift ? tr.giftTitle : tr.premiumTitle,
    title_sq: gift ? sq.giftTitle : sq.premiumTitle,
    body_tr: fill(gift ? tr.giftBody : tr.premiumBody, { date: emailDate(until, "tr") }),
    body_sq: fill(gift ? sq.giftBody : sq.premiumBody, { date: emailDate(until, "sq") }),
    link: "/learn",
    audience: "person",
    user_id: userId,
    push: true,
    automatic: true,
    publish_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  after(() => sendDueNotifications(db).catch((e) => console.error("notifications: sending failed", e instanceof Error ? e.message : e)));
}
