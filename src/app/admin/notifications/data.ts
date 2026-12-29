import "server-only";
import type { Audience, Kind, Texts } from "@/lib/notifications/model";
import { serverEnv } from "@/lib/server-env";
import type { createAdminClient } from "@/lib/supabase/admin";
import type { Reach } from "./form";

type Db = ReturnType<typeof createAdminClient>;

export type Row = Texts & {
  id: string;
  kind: Kind;
  link: string | null;
  audience: Audience;
  user_id: string | null;
  lang: "tr" | "sq" | null;
  for_newcomers: boolean;
  push: boolean;
  automatic: boolean;
  publish_at: string | null;
  delivered_at: string | null;
  created_at: string;
};
export const COLUMNS =
  "id, kind, title_tr, title_sq, body_tr, body_sq, link, audience, user_id, lang, for_newcomers, push, automatic, publish_at, delivered_at, created_at";

export async function loadReach(db: Db): Promise<Reach> {
  const { data, error } = await db.rpc("admin_notification_reach");
  if (error) console.error("admin: notification reach", error.message);
  return (data ?? []) as Reach;
}

export const pushIsSetUp = () => !!serverEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY") && !!serverEnv("VAPID_PRIVATE_KEY");

export async function emailOf(db: Db, userId: string | null): Promise<string> {
  return userId ? ((await db.auth.admin.getUserById(userId)).data.user?.email ?? "") : "";
}

/** "Everyone · Turkish site" */
export function audienceText(n: Pick<Row, "audience" | "lang">): string {
  const who = { all: "Everyone", premium: "Premium members", free: "Without Premium", person: "One person" }[n.audience];
  return n.lang ? `${who} · ${n.lang === "tr" ? "Turkish" : "Albanian"} site` : who;
}
