import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { MAX_REWARDED_INVITES } from "@/lib/referral";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionForm } from "../../_ui/form";
import { dateTime as date } from "../../_ui/time";
import { Badge, Card, Field, Grid, inputClass, PageHeader, Select } from "../../_ui/ui";
import { endPremium, grantPremium, setModerator } from "../actions";

export const metadata = { title: "User" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

export default async function UserAdmin({ params }: PageProps<"/admin/users/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = createAdminClient();
  const [{ data: auth }, { data: subs }, { data: profile }, { data: usage }, invites] = await Promise.all([
    db.auth.admin.getUserById(id),
    db.from("subscriptions").select("id, plan_id, status, current_period_end, provider_ref, created_at").eq("user_id", id).order("created_at", { ascending: false }),
    db.from("profiles").select("ui_lang, role, marketing_opt_in, age_confirmed_at").eq("id", id).maybeSingle(),
    db.from("usage_counters").select("day, text_translations").eq("user_id", id).order("day", { ascending: false }).limit(7),
    loadInvites(db, id),
  ]);
  const user = auth?.user;
  if (!user) notFound();
  const active = activeSubscription(subs ?? []);

  return (
    <>
      <PageHeader
        title={user.email ?? id}
        back={{ href: "/admin/users", label: "Users" }}
        actions={
          <Link href={`/admin/notifications/new?to=${id}`} className="inline-flex h-10 items-center rounded-full bg-surface-2 px-4 text-[15px] font-semibold ring-1 ring-hairline hover:bg-hairline">
            Send a notification
          </Link>
        }
      />
      <div className="flex flex-col gap-6">
        <Card title="Account">
          <dl className="grid gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
            <Info label="Plan">{active ? <Badge tone="accent">Premium until {date(active.current_period_end)}</Badge> : <Badge>Free</Badge>}</Info>
            <Info label="Joined">{date(user.created_at)}</Info>
            <Info label="Last sign-in">{date(user.last_sign_in_at)}</Info>
            <Info label="Interface language">{profile?.ui_lang ?? "—"}</Info>
            <Info label="Consent given">{date(profile?.age_confirmed_at)}</Info>
            <Info label="Marketing emails">{profile?.marketing_opt_in ? "Yes" : "No"}</Info>
            <Info label="Translations (last 7 days)">
              {(usage ?? []).map((u) => `${u.day.slice(5)}: ${u.text_translations}`).join(" · ") || "none"}
            </Info>
          </dl>
        </Card>

        <Card title="Invites" description="Each friend who joins with an invite link gives both people 7 days of Premium.">
          <dl className="grid gap-x-6 gap-y-4 text-[15px] sm:grid-cols-2">
            <Info label="Invited by">
              {!invites.by ? (
                <LoadFailed />
              ) : !invites.by.length ? (
                "Nobody"
              ) : (
                <Person id={invites.by[0].id} email={invites.by[0].email} at={invites.by[0].at} />
              )}
            </Info>
            <Info label={invites.friends ? `Friends invited (${invites.friends.length} of ${MAX_REWARDED_INVITES})` : "Friends invited"}>
              {!invites.friends ? (
                <LoadFailed />
              ) : !invites.friends.length ? (
                "None yet"
              ) : (
                <ul className="space-y-1">
                  {invites.friends.map((friend) => (
                    <li key={friend.id}>
                      <Person {...friend} />
                    </li>
                  ))}
                </ul>
              )}
            </Info>
          </dl>
        </Card>

        <Card title="Give Premium" description="Adds one billing period (or a number of free days). If Premium is active, it's added on top. The person gets an email and a notification about it.">
          <ActionForm action={grantPremium} submitLabel="Give Premium">
            <input type="hidden" name="user_id" value={id} />
            <Grid cols={3}>
              <Field label="Plan">
                <Select name="plan" defaultValue="monthly">
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </Select>
              </Field>
              <Field label="Length">
                <Select name="length" defaultValue="period">
                  <option value="period">One billing period</option>
                  <option value="days">Number of days →</option>
                </Select>
              </Field>
              <Field label="Days (if chosen)">
                <input name="days" type="number" min={1} max={3660} defaultValue={30} className={inputClass} />
              </Field>
            </Grid>
            {/* On by default while Mirhaba is in beta: remove defaultChecked when it's over. */}
            <label className="flex w-fit items-center gap-2 text-[15px]">
              <input type="checkbox" name="early_gift" defaultChecked className="h-5 w-5 accent-[var(--accent)]" />
              Say it&apos;s a gift for early (beta) users
            </label>
          </ActionForm>
        </Card>

        {active && (
          <Card title="End Premium now">
            <ActionForm action={endPremium} submitLabel="End Premium" danger confirm="End this account's Premium right now?">
              <input type="hidden" name="user_id" value={id} />
            </ActionForm>
          </Card>
        )}

        <Card
          title="Moderator"
          description="A moderator can approve or reject “Wrong translation?” reports from their own account page. They can't open this admin or see other people's accounts."
        >
          {profile?.role === "admin" ? (
            <p className="text-[15px] text-muted">This account has the database role “admin”, which includes moderating.</p>
          ) : (
            <ActionForm
              action={setModerator}
              submitLabel={profile?.role === "moderator" ? "Remove as moderator" : "Make moderator"}
              danger={profile?.role === "moderator"}
              inline
            >
              <input type="hidden" name="user_id" value={id} />
              <input type="hidden" name="role" value={profile?.role === "moderator" ? "user" : "moderator"} />
            </ActionForm>
          )}
        </Card>

        <Card title="Subscription history">
          {(subs ?? []).length ? (
            <ul className="space-y-1 text-[14px]">
              {(subs ?? []).map((s) => (
                <li key={s.id}>
                  {s.plan_id} · <b>{s.status}</b> · ends {date(s.current_period_end)} {s.provider_ref && <span className="text-muted">· {s.provider_ref}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">Never had Premium.</p>
          )}
        </Card>
      </div>
    </>
  );
}

type Invited = { id: string | null; email: string | null; at: string };

/** Who invited this account (nobody or one person), and whom it invited. null = couldn't be loaded. */
async function loadInvites(db: ReturnType<typeof createAdminClient>, id: string): Promise<{ by: Invited[] | null; friends: Invited[] | null }> {
  // Without an address (the lookup failed) the link shows the account's id.
  const person = async (userId: string | null, at: string): Promise<Invited> => ({
    id: userId,
    email: userId ? ((await db.auth.admin.getUserById(userId)).data.user?.email ?? null) : null,
    at,
  });
  const [by, friends] = await Promise.all([
    db.from("referrals").select("referrer_id, created_at").eq("referred_id", id),
    db.from("referrals").select("referred_id, created_at").eq("referrer_id", id).order("created_at", { ascending: false }),
  ]);
  for (const { error } of [by, friends]) if (error) console.error("admin: invites", error.message);
  const [inviter, invited] = await Promise.all([
    by.data && Promise.all(by.data.map((r) => person(r.referrer_id, r.created_at))),
    friends.data && Promise.all(friends.data.map((r) => person(r.referred_id, r.created_at))),
  ]);
  return { by: inviter, friends: invited };
}

/** The subscription that is active right now, if any (same rule as has_active_subscription). */
function activeSubscription<T extends { status: string; current_period_end: string }>(subs: T[]): T | undefined {
  const now = Date.now();
  return subs.find((s) => s.status === "active" && new Date(s.current_period_end).getTime() > now);
}

function Person({ id, email, at }: Invited) {
  return (
    <>
      {id ? (
        <Link href={`/admin/users/${id}`} className="font-medium text-accent-text [overflow-wrap:anywhere] hover:underline">
          {email ?? id}
        </Link>
      ) : (
        "A deleted account"
      )}{" "}
      <span className="text-[14px] text-muted">· {date(at)}</span>
    </>
  );
}

const LoadFailed = () => (
  <span role="alert" className="text-accent-text">
    Couldn&apos;t be loaded. Reload the page to try again.
  </span>
);

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
