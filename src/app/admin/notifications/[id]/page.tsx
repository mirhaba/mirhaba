import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { stateOf, toKosovo } from "@/lib/notifications/model";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionForm } from "../../_ui/form";
import { dateTime } from "../../_ui/time";
import { Badge, Card, PageHeader } from "../../_ui/ui";
import { deleteNotification } from "../actions";
import { audienceText, COLUMNS, emailOf, loadReach, pushIsSetUp, type Row } from "../data";
import { NotificationForm } from "../form";

export const metadata = { title: "Notification" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

export default async function NotificationAdmin({ params }: PageProps<"/admin/notifications/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = createAdminClient();
  const [{ data, error }, { data: numbers }, reach] = await Promise.all([
    db.from("notifications").select(COLUMNS).eq("id", id).maybeSingle(),
    db.rpc("admin_notification_stats", { p_ids: [id] }),
    loadReach(db),
  ]);
  if (error) throw new Error(error.message);
  const n = data as Row | null;
  if (!n) notFound();
  const state = stateOf(n);
  const email = await emailOf(db, n.user_id);
  const stats = ((numbers ?? []) as { recipients: number; seen: number; on_phone: number }[])[0] ?? { recipients: 0, seen: 0, on_phone: 0 };

  return (
    <>
      <PageHeader
        title={n.title_tr || n.title_sq || "Draft"}
        back={{ href: n.automatic ? "/admin/notifications?filter=automatic" : "/admin/notifications", label: "Notifications" }}
        actions={
          <Link href={`/admin/notifications/new?copy=${id}`} className="inline-flex h-10 items-center rounded-full bg-surface-2 px-4 text-[15px] font-semibold ring-1 ring-hairline hover:bg-hairline">
            Use again
          </Link>
        }
      />
      <div className="flex flex-col gap-6">
        <Card>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] sm:grid-cols-4">
            <Info label="Status">
              {state === "sent" ? <Badge tone="good">Sent</Badge> : state === "scheduled" ? <Badge tone="warn">Planned</Badge> : <Badge>Draft</Badge>}
              <span className="mt-1 block text-[13px] text-muted">{state === "draft" ? "Nobody has seen it" : dateTime(n.delivered_at ?? n.publish_at)}</span>
            </Info>
            <Info label="Who gets it">
              {n.audience === "person" && n.user_id ? (
                <Link href={`/admin/users/${n.user_id}`} className="font-medium text-accent-text [overflow-wrap:anywhere]">
                  {email || n.user_id}
                </Link>
              ) : (
                audienceText(n)
              )}
            </Info>
            <Info label="Seen">{state === "sent" ? `${stats.seen} of ${stats.recipients}` : "—"}</Info>
            <Info label="On the phone">{state !== "sent" ? (n.push ? "Yes" : "No") : n.push ? `${stats.on_phone} of ${stats.recipients}` : "Not sent to phones"}</Info>
          </dl>
        </Card>

        <NotificationForm
          values={{
            id,
            state,
            kind: n.kind,
            title_tr: n.title_tr,
            title_sq: n.title_sq,
            body_tr: n.body_tr,
            body_sq: n.body_sq,
            link: n.link ?? "",
            audience: n.audience,
            email,
            lang: n.lang ?? "",
            for_newcomers: n.for_newcomers,
            push: n.push,
            at: n.publish_at ? toKosovo(n.publish_at) : "",
          }}
          reach={reach}
          pushReady={pushIsSetUp()}
        />

        <Card title="Delete" description={state === "sent" ? "It disappears from everyone's list. What a phone has already shown stays there." : "It is never sent."}>
          <ActionForm action={deleteNotification} submitLabel="Delete" danger confirm={state === "sent" ? "Delete it for everyone?" : "Delete this notification?"}>
            <input type="hidden" name="id" value={id} />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
