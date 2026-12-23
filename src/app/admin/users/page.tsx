import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { dateOnly } from "../_ui/time";
import { Badge, LinkList, PageHeader, SearchForm } from "../_ui/ui";

export const metadata = { title: "Users & Premium" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

type UserRow = { id: string; email: string; created_at: string; last_sign_in_at: string | null; premium_until: string | null; plan_id: string | null };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "premium", label: "Premium only" },
  { key: "moderators", label: "Moderators" },
] as const;

export default async function UsersAdmin({ searchParams }: PageProps<"/admin/users">) {
  await requireAdmin();
  const { q = "", filter: wanted } = (await searchParams) as { q?: string; filter?: string };
  const filter = FILTERS.find((f) => f.key === wanted)?.key ?? "all";
  const db = createAdminClient();
  const [{ data, error }, { data: team }] = await Promise.all([
    db.rpc("admin_find_users", { p_query: q.trim(), p_premium_only: filter === "premium", p_limit: filter === "moderators" ? 200 : 100 }),
    db.from("profiles").select("id, role").neq("role", "user"),
  ]);
  const roles = new Map((team ?? []).map((p) => [p.id as string, p.role as string]));
  let users = (data ?? []) as UserRow[];
  if (filter === "moderators") {
    // The search returns the newest accounts only: look up older moderators one by one.
    const known = new Set(users.map((u) => u.id));
    const older = await Promise.all([...roles.keys()].filter((id) => !known.has(id)).map((id) => db.auth.admin.getUserById(id)));
    const needle = q.trim().toLowerCase();
    users = [
      ...users.filter((u) => roles.has(u.id)),
      ...older.flatMap(({ data: { user } }) =>
        user?.email?.toLowerCase().includes(needle)
          ? [{ id: user.id, email: user.email, created_at: user.created_at, last_sign_in_at: user.last_sign_in_at ?? null, premium_until: null, plan_id: null }]
          : [],
      ),
    ];
  }

  return (
    <>
      <PageHeader title="Users & Premium" description="Find an account by email, see its plan, give or end Premium, and choose who may review wrong-translation reports." />
      <SearchForm placeholder="Search by email" defaultValue={q}>
        {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
      </SearchForm>
      <div className="mb-3 flex gap-2 text-[14px]">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={f.key === "all" ? "/admin/users" : `/admin/users?filter=${f.key}`}
            aria-current={f.key === filter ? "page" : undefined}
            className={f.key === filter ? "font-semibold text-accent-text" : "text-muted"}
          >
            {f.label}
          </Link>
        ))}
      </div>
      {error && <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">{error.message}</p>}
      <LinkList
        empty={filter === "moderators" ? "No moderators yet. Open an account to make it one." : "No accounts found."}
        items={users.map((u) => ({
          href: `/admin/users/${u.id}`,
          title: u.email,
          subtitle: `Joined ${dateOnly(u.created_at)} · last sign-in ${dateOnly(u.last_sign_in_at)}`,
          meta: (
            <span className="flex flex-wrap justify-end gap-1">
              {roles.has(u.id) && <Badge tone="good">{roles.get(u.id)}</Badge>}
              {u.premium_until ? <Badge tone="accent">Premium until {dateOnly(u.premium_until)}</Badge> : <Badge>Free</Badge>}
            </span>
          ),
        }))}
      />
      {users.length >= 100 && <p className="mt-2 text-[13px] text-muted">Showing the newest 100. Search by email to find older accounts.</p>}
    </>
  );
}
