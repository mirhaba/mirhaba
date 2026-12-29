"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// A person's own notifications. Runs as the signed-in user: the SQL functions only ever touch their own rows.

const ids = z.array(z.uuid()).min(1).max(100);

export async function markNotificationsRead(input: unknown): Promise<{ ok: boolean }> {
  const parsed = ids.safeParse(input);
  if (!parsed.success) return { ok: false };
  const { error } = await (await createClient()).rpc("mark_notifications_read", { p_ids: parsed.data });
  return { ok: !error };
}

/** Takes one off the person's list. */
export async function dismissNotification(input: unknown): Promise<{ ok: boolean }> {
  const parsed = z.uuid().safeParse(input);
  if (!parsed.success) return { ok: false };
  const { error } = await (await createClient()).rpc("dismiss_notification", { p_id: parsed.data });
  return { ok: !error };
}
