import { after, NextResponse } from "next/server";
import { sendNotificationPushes } from "@/lib/notifications/send";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * How many unread notifications the signed-in person has (the bell in the header). Asking also hands out planned
 * notifications whose time has come, so they arrive even without the timer in .github/workflows/reminders.yml.
 */
export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return NextResponse.json({ unread: null }, { headers });
    const { data, error } = await supabase.rpc("receive_notifications").single<{ unread: number; push_waiting: boolean }>();
    if (error) throw new Error(error.message);
    if (data.push_waiting) {
      after(() => sendNotificationPushes(createAdminClient()).catch((e) => console.error("notifications: sending failed", e instanceof Error ? e.message : e)));
    }
    return NextResponse.json({ unread: data.unread }, { headers });
  } catch (error) {
    console.error("notifications: count failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}
