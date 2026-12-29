import "server-only";
import webpush from "web-push";
import { serverEnv } from "@/lib/server-env";
import type { createAdminClient } from "@/lib/supabase/admin";
import { textsIn, type Lang, type Texts } from "./model";

type Db = ReturnType<typeof createAdminClient>;

/** Sets up web push. False while the keys aren't set: nothing can be sent to phones then. */
export function configurePush(): boolean {
  const publicKey = serverEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY");
  const privateKey = serverEnv("VAPID_PRIVATE_KEY");
  if (!publicKey || !privateKey) return false;
  webpush.setVapidDetails(serverEnv("VAPID_SUBJECT") ?? "mailto:hello@mirhaba.app", publicKey, privateKey);
  return true;
}

export type Device = { endpoint: string; p256dh: string; auth: string };
export type PushMessage = { title: string; body: string; url: string; tag: string };

/** "gone": this address no longer exists (notifications switched off in the browser, app removed). */
export async function pushTo(device: Device, message: PushMessage, ttlSeconds: number): Promise<"sent" | "gone" | "failed"> {
  try {
    await webpush.sendNotification({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, JSON.stringify(message), {
      TTL: ttlSeconds,
      urgency: "normal",
      timeout: 10_000,
    });
    return "sent";
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    return status === 404 || status === 410 ? "gone" : "failed";
  }
}

type Claimed = Device & Texts & { notification_id: string; user_id: string; subscription_id: string; ui_lang: Lang };

/**
 * Sends every notification that phones are still waiting for. Safe to call at any time and from several places at once:
 * the database gives each one out only once. It is on the person's list in Mirhaba in any case.
 */
export async function sendNotificationPushes(db: Db): Promise<{ sent: number; removed: number; failed: number }> {
  const total = { sent: 0, removed: 0, failed: 0 };
  if (!configurePush()) return total;
  for (;;) {
    const { data, error } = await db.rpc("claim_notification_pushes", { p_limit: 100 });
    if (error) throw new Error(error.message);
    const batch = (data ?? []) as Claimed[];
    if (!batch.length) return total;

    const sent: { notification_id: string; user_id: string }[] = [];
    const gone: string[] = [];
    for (let i = 0; i < batch.length; i += 25) {
      await Promise.all(
        batch.slice(i, i + 25).map(async (row) => {
          const { title, body } = textsIn(row, row.ui_lang);
          const url = `/${row.ui_lang}/app/notifications`;
          const result = await pushTo(row, { title, body, url, tag: `notification-${row.notification_id}` }, 60 * 60 * 24);
          if (result === "sent") sent.push({ notification_id: row.notification_id, user_id: row.user_id });
          else if (result === "gone") gone.push(row.subscription_id);
          else total.failed++;
        }),
      );
    }
    total.sent += sent.length;
    total.removed += gone.length;
    const { error: unmarked } = await db.rpc("mark_notification_pushes", { sent, gone });
    if (unmarked) console.error("notifications: could not note what was sent", unmarked.message);
  }
}

/** Hands out everything whose time has come, on the site and on phones. */
export async function sendDueNotifications(db: Db) {
  const { data, error } = await db.rpc("deliver_notifications");
  if (error) throw new Error(error.message);
  return { notifications: (data ?? 0) as number, ...(await sendNotificationPushes(db)) };
}
