import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageHeader } from "../../_ui/ui";
import { COLUMNS, emailOf, loadReach, pushIsSetUp, type Row } from "../data";
import { NotificationForm, type Values } from "../form";
import { TEMPLATES } from "../templates";

export const metadata = { title: "New notification" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

const EMPTY: Values = {
  state: "draft",
  kind: "news",
  title_tr: "",
  title_sq: "",
  body_tr: "",
  body_sq: "",
  link: "",
  audience: "all",
  email: "",
  lang: "",
  for_newcomers: false,
  push: true,
  at: "",
};
const UUID = /^[0-9a-f-]{36}$/;

/** `?template=` starts from a ready text, `?copy=` from an earlier notification, `?to=` is for one person. */
export default async function NewNotification({ searchParams }: PageProps<"/admin/notifications/new">) {
  await requireAdmin();
  const { template: key, copy, to } = (await searchParams) as { template?: string; copy?: string; to?: string };
  const db = createAdminClient();
  const template = TEMPLATES.find((t) => t.key === key);
  const [reach, email, { data: source }] = await Promise.all([
    loadReach(db),
    to && UUID.test(to) ? emailOf(db, to) : "",
    copy && UUID.test(copy) ? db.from("notifications").select(COLUMNS).eq("id", copy).maybeSingle() : { data: null },
  ]);
  const original = source as Row | null;

  const texts = original ?? template;
  const values: Values = {
    ...EMPTY,
    ...(texts && {
      kind: texts.kind,
      title_tr: texts.title_tr,
      title_sq: texts.title_sq,
      body_tr: texts.body_tr,
      body_sq: texts.body_sq,
      link: texts.link ?? "",
      for_newcomers: texts.for_newcomers ?? false,
    }),
    ...(original && { audience: original.audience, lang: original.lang ?? "", push: original.push, email: await emailOf(db, original.user_id) }),
    ...(email && { audience: "person" as const, email, lang: "" as const, for_newcomers: false }),
  };
  const start = (t: string) => `/admin/notifications/new?template=${t}${to ? `&to=${encodeURIComponent(to)}` : ""}`;

  return (
    <>
      <PageHeader title="New notification" back={{ href: "/admin/notifications", label: "Notifications" }} />
      <nav aria-label="Start from a ready text" className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-[14px] text-muted">Start from:</span>
        {TEMPLATES.map((t) => (
          <Link
            key={t.key}
            href={start(t.key)}
            aria-current={t.key === template?.key ? "true" : undefined}
            className={`rounded-full px-3 py-1 text-[14px] font-medium ${t.key === template?.key ? "bg-accent text-on-accent" : "bg-surface-2 text-muted hover:text-foreground"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <NotificationForm key={`${key}-${copy}-${to}`} values={values} reach={reach} pushReady={pushIsSetUp()} />
    </>
  );
}
