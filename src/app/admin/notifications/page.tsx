import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { stateOf } from "@/lib/notifications/model";
import { createAdminClient } from "@/lib/supabase/admin";
import { dateTime } from "../_ui/time";
import { Badge, LinkList, PageHeader } from "../_ui/ui";
import { audienceText, COLUMNS, pushIsSetUp, type Row } from "./data";

export const metadata = { title: "Notifications" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

const LIMIT = 200;
const FILTERS = [
  { key: "all", label: "All" },
  { key: "sent", label: "Sent" },
  { key: "scheduled", label: "Planned" },
  { key: "draft", label: "Drafts" },
  { key: "automatic", label: "Automatic" },
] as const;
type Stats = { notification_id: string; recipients: number; seen: number; on_phone: number };

export default async function NotificationsAdmin({ searchParams }: PageProps<"/admin/notifications">) {
  await requireAdmin();
  const { filter: wanted } = (await searchParams) as { filter?: string };
  const filter = FILTERS.find((f) => f.key === wanted)?.key ?? "all";
  const db = createAdminClient();

  let query = db.from("notifications").select(COLUMNS).eq("automatic", filter === "automatic");
  if (filter === "sent") query = query.not("delivered_at", "is", null);
  if (filter === "scheduled") query = query.is("delivered_at", null).not("publish_at", "is", null);
  if (filter === "draft") query = query.is("publish_at", null);
  const { data, error } = await query.order("created_at", { ascending: false }).limit(LIMIT);
  const rows = (data ?? []) as Row[];
  const { data: numbers } = rows.length ? await db.rpc("admin_notification_stats", { p_ids: rows.map((r) => r.id) }) : { data: [] };
  const stats = new Map(((numbers ?? []) as Stats[]).map((s) => [s.notification_id, s]));

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Messages for your members: at the bell in Mirhaba, and on the phone for people who switched that on."
        actions={
          <Link href="/admin/notifications/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-[15px] font-semibold text-on-accent hover:bg-accent-pressed">
            <Plus aria-hidden="true" className="h-4 w-4" />
            New notification
          </Link>
        }
      />
      {!pushIsSetUp() && (
        <p className="mb-4 rounded-xl bg-amber-500/15 px-4 py-3 text-[15px] text-amber-800 dark:text-amber-200">
          Phone notifications aren&apos;t set up yet, so messages only appear inside Mirhaba.{" "}
          <Link href="/admin/system" className="font-semibold underline">
            See what is missing
          </Link>
        </p>
      )}
      <nav aria-label="Filter" className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/notifications" : `/admin/notifications?filter=${f.key}`}
            aria-current={f.key === filter ? "page" : undefined}
            className={`rounded-full px-3 py-1 text-[14px] font-medium ${f.key === filter ? "bg-accent text-on-accent" : "bg-surface-2 text-muted hover:text-foreground"}`}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {filter === "automatic" && <p className="mb-3 text-[14px] text-muted">Written by the site itself when you give someone Premium.</p>}
      {error && (
        <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">
          Could not load the notifications: {error.message}. If the table is missing, apply the migration 20261229120000_notifications.sql.
        </p>
      )}
      {!error && (
        <LinkList
          empty="Nothing here yet."
          items={rows.map((n) => {
            const state = stateOf(n);
            const s = stats.get(n.id);
            const titles = [n.title_tr, n.title_sq].filter(Boolean);
            return {
              href: `/admin/notifications/${n.id}`,
              title: titles[0] ?? "(no title yet)",
              subtitle: `${titles[1] ? `${titles[1]} · ` : ""}${audienceText(n)} · ${state === "draft" ? `written ${dateTime(n.created_at)}` : dateTime(n.delivered_at ?? n.publish_at)}`,
              meta: (
                <span className="flex flex-wrap justify-end gap-1">
                  {state === "sent" && (
                    <Badge tone="good">
                      Seen by {s?.seen ?? 0} of {s?.recipients ?? 0}
                    </Badge>
                  )}
                  {!!s?.on_phone && <Badge>{s.on_phone} on the phone</Badge>}
                  {state === "scheduled" && <Badge tone="warn">Planned</Badge>}
                  {state === "draft" && <Badge>Draft</Badge>}
                </span>
              ),
            };
          })}
        />
      )}
      {rows.length === LIMIT && <p className="mt-2 text-[13px] text-muted">Showing the newest {LIMIT}.</p>}
    </>
  );
}
