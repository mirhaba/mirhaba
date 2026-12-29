import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { serverEnv } from "@/lib/server-env";
import { getDictionary } from "@/i18n/dictionaries";
import { configurePush, pushTo, sendDueNotifications } from "@/lib/notifications/send";

// Sends the daily reminders that are due (see SQL due_reminders), and planned notifications (Admin → Notifications): called every 15 minutes by
// .github/workflows/reminders.yml (or any scheduler) with `Authorization: Bearer $CRON_SECRET`.

type Due = {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  ui_lang: "tr" | "sq";
  course: "sq" | "tr";
  streak: number;
  streak_at_risk: boolean;
  local_day: string;
};

function authorized(request: Request): boolean {
  const secret = serverEnv("CRON_SECRET");
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!secret) return false;
  const [a, b] = [Buffer.from(given), Buffer.from(secret)];
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });

  const admin = createAdminClient();
  // On their own: a problem here must not stop the reminders, nor the other way round. Planned ones go out without push keys too.
  const notifications = await sendDueNotifications(admin).catch((e) => {
    console.error("notifications: sending failed", e instanceof Error ? e.message : e);
    return { error: "failed" };
  });
  if (!configurePush()) return Response.json({ error: "push not configured", notifications }, { status: 503 });

  const { data, error } = await admin.rpc("due_reminders", { max_rows: 500 });
  if (error) return Response.json({ error: "query failed" }, { status: 500 });
  const due = (data ?? []) as Due[];

  const texts = { tr: (await getDictionary("tr")).reminders, sq: (await getDictionary("sq")).reminders };
  const sent: { id: string; local_day: string }[] = [];
  const gone: string[] = [];
  let failed = 0;

  // Small batches: friendly to the push services and to the function's time limit.
  for (let i = 0; i < due.length; i += 25) {
    await Promise.all(
      due.slice(i, i + 25).map(async (r) => {
        const t = texts[r.ui_lang] ?? texts.tr;
        const title = r.streak_at_risk ? t.streakTitle.replace("{n}", String(r.streak)) : r.course === "tr" ? t.dailyTitleTr : t.dailyTitleSq;
        const body = r.streak_at_risk ? t.streakBody : t.dailyBody;
        // A phone that's off for the evening gets it within 6 hours, or not at all.
        const result = await pushTo(r, { title, body, url: `/${r.ui_lang}/learn`, tag: "daily-reminder" }, 60 * 60 * 6);
        if (result === "sent") sent.push({ id: r.id, local_day: r.local_day });
        else if (result === "gone") gone.push(r.id); // unsubscribed / expired
        else failed++;
      }),
    );
  }

  if (sent.length || gone.length) {
    const { error: markError } = await admin.rpc("mark_reminders_sent", { sent, gone });
    if (markError) return Response.json({ error: "mark failed", sent: sent.length }, { status: 500 });
  }
  return Response.json({ due: due.length, sent: sent.length, removed: gone.length, failed, notifications });
}
