import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionForm } from "../_ui/form";
import { dateOnly, dateTime } from "../_ui/time";
import { Badge, Card, LinkList, PageHeader, SearchForm } from "../_ui/ui";
import { setEarlyPremium } from "./actions";
import { WaitingList } from "./waiting-list";

export const metadata = { title: "Users & Premium" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

const Header = () => (
  <PageHeader title="Users & Premium" description="Find an account by email, see its plan, give or end Premium, and choose who may review wrong-translation reports." />
);

function Filters({ current }: { current: (typeof FILTERS)[number]["key"] }) {
  return (
    <nav aria-label="Filter" className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-[14px]">
      {FILTERS.map((f) => (
        <Link
          key={f.key}
          href={f.key === "all" ? "/admin/users" : `/admin/users?filter=${f.key}`}
          aria-current={f.key === current ? "page" : undefined}
          className={f.key === current ? "font-semibold text-accent-text" : "text-muted"}
        >
          {f.label}
        </Link>
      ))}
    </nav>
  );
}

type WaitingRow = { id: string; email: string; created_at: string; last_sign_in_at: string | null };

/** Everyone who was promised the Premium gift and doesn't have it yet, longest waiting first, with the button right there. */
async function WaitingForPremium() {
  const db = createAdminClient();
  const [{ data, error }, { data: setting }] = await Promise.all([
    db.rpc("admin_waiting_for_premium"),
    db.from("site_settings").select("value").eq("key", "early_premium").maybeSingle(),
  ]);
  const people = (data ?? []) as WaitingRow[];
  const promised = setting?.value !== false;
  return (
    <>
      <Header />
      <Filters current="waiting" />
      {error && <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">{error.message}</p>}
      <div className="flex flex-col gap-6">
        <Card
          title={people.length ? `${people.length} waiting` : "Nobody is waiting"}
          description="They see “your Premium gift is on its way” until you give it. Then they get an email and a notification. An account is on this list until you give it Premium once."
        >
          <WaitingList people={people.map((u) => ({ id: u.id, email: u.email, joined: dateTime(u.created_at) }))} />
        </Card>
        <Card
          title="The promise to new accounts"
          description={
            promised
              ? "On: the sign-up page, welcome screen, prices, FAQ and the pop-up say that everyone who joins now gets Premium as a gift."
              : "Off: new accounts aren't told anything. Whoever joined while it was on stays on this list."
          }
        >
          <ActionForm action={setEarlyPremium} submitLabel={promised ? "Stop promising it" : "Promise it again"} danger={promised} inline>
            <input type="hidden" name="on" value={promised ? "0" : "1"} />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}

type UserRow = { id: string; email: string; created_at: string; last_sign_in_at: string | null; premium_until: string | null; plan_id: string | null };

const FILTERS = [
  { key: "all", label: "All" },
  { key: "waiting", label: "Waiting for Premium" },
  { key: "premium", label: "Premium only" },
  { key: "moderators", label: "Moderators" },
] as const;

export default async function UsersAdmin({ searchParams }: PageProps<"/admin/users">) {
  await requireAdmin();
  const { q = "", filter: wanted } = (await searchParams) as { q?: string; filter?: string };
  const filter = FILTERS.find((f) => f.key === wanted)?.key ?? "all";
  if (filter === "waiting") return <WaitingForPremium />;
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
      <Header />
      <SearchForm placeholder="Search by email" defaultValue={q}>
        {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
      </SearchForm>
      <Filters current={filter} />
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
