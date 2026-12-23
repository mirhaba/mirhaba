import Link from "next/link";
import { KOSOVO_TIME } from "@/i18n/config";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { Card, PageHeader } from "../_ui/ui";

export const metadata = { title: "Analytics" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

const RANGES = [7, 30, 90, 365] as const;

type Row = { key: string; views?: number; visitors?: number; sessions?: number };
type Day = { day: string; views: number; visitors: number; signed_in: number };
type Summary = {
  since: string;
  totals: Record<"views" | "visitors" | "sessions" | "signed_in_users" | "signed_in_views" | "anonymous_visitors" | "persistent_visitors", number>;
  daily: Day[];
  pages: Row[];
  referrers: Row[];
  campaigns: Row[];
  devices: Row[];
  browsers: Row[];
  os: Row[];
  countries: Row[];
  locales: Row[];
};

const nf = new Intl.NumberFormat("en-GB");
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => {
  if (code === "??") return "Unknown";
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
};
const LOCALES: Record<string, string> = { tr: "Turkish site (/tr)", sq: "Albanian site (/sq)", "??": "Unknown" };
const DEVICES: Record<string, string> = { desktop: "Desktop", mobile: "Phone", tablet: "Tablet", other: "Other" };

export default async function AnalyticsAdmin({ searchParams }: PageProps<"/admin/analytics">) {
  await requireAdmin();
  const raw = Number((await searchParams).days);
  const days = (RANGES as readonly number[]).includes(raw) ? raw : 30;

  const { data, error } = await createAdminClient().rpc("analytics_summary", { p_days: days, p_tz: KOSOVO_TIME });
  const s = data as Summary | null;
  const t = s?.totals;

  const stats = t
    ? [
        { label: "Visitors", value: t.visitors, hint: "Different people (see note below)" },
        { label: "Page views", value: t.views, hint: t.sessions ? `${(t.views / t.sessions).toFixed(1)} pages per visit` : undefined },
        { label: "Visits", value: t.sessions, hint: "A visit ends after 30 min without a page" },
        { label: "Signed-in users", value: t.signed_in_users, hint: `${nf.format(t.signed_in_views)} page views while signed in` },
        { label: "Anonymous visitors", value: t.anonymous_visitors, hint: "Not signed in" },
        { label: "Accepted cookies", value: t.persistent_visitors, hint: "Counted across days" },
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Who visits the site, from where and on what. Counted in our own database (free, no outside service). Bots and your own admin visits are left out."
        actions={
          <nav aria-label="Time range" className="flex gap-1 rounded-full bg-surface-2 p-1 ring-1 ring-hairline">
            {RANGES.map((r) => (
              <Link
                key={r}
                href={`/admin/analytics?days=${r}`}
                aria-current={r === days ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-[14px] font-semibold ${r === days ? "bg-surface text-foreground shadow-card" : "text-muted hover:text-foreground"}`}
              >
                {r === 365 ? "1 year" : `${r} days`}
              </Link>
            ))}
          </nav>
        }
      />
      {error && (
        <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">
          Could not load analytics: {error.message}. If the table is missing, run the database migration (supabase db push).
        </p>
      )}

      {s && t && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((x) => (
              <div key={x.label} className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
                <p className="text-[13px] font-medium text-muted">{x.label}</p>
                <p className="mt-1 text-[28px] font-bold tabular-nums">{nf.format(x.value)}</p>
                {x.hint && <p className="text-[12px] text-muted">{x.hint}</p>}
              </div>
            ))}
          </div>

          <Card title="Visitors per day" description="Hover a day for page views and signed-in users. Kosovo time." className="mt-6">
            <DailyChart daily={s.daily} />
          </Card>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Breakdown title="Top pages" rows={s.pages} metric="views" unit="Views" extra="visitors" empty="No page views yet." />
            <Breakdown title="Where visits come from" description="The site that linked here; “(direct)” = typed in, app or bookmark." rows={s.referrers} metric="sessions" unit="Visits" empty="No visits yet." />
            <Breakdown title="Countries" rows={s.countries.map((r) => ({ ...r, key: countryName(r.key) }))} metric="visitors" unit="Visitors" empty="No country data (only on Vercel)." />
            <Breakdown title="Devices" rows={s.devices.map((r) => ({ ...r, key: DEVICES[r.key] ?? r.key }))} metric="visitors" unit="Visitors" empty="No data yet." />
            <Breakdown title="Browsers" rows={s.browsers} metric="visitors" unit="Visitors" empty="No data yet." />
            <Breakdown title="Operating systems" rows={s.os} metric="visitors" unit="Visitors" empty="No data yet." />
            <Breakdown title="Site language" rows={s.locales.map((r) => ({ ...r, key: LOCALES[r.key] ?? r.key }))} metric="visitors" unit="Visitors" empty="No data yet." />
            {s.campaigns.length > 0 && (
              <Breakdown title="Campaigns (utm_source)" description="Links shared with ?utm_source=… or ?ref=…" rows={s.campaigns} metric="sessions" unit="Visits" empty="" />
            )}
          </div>

          <p className="mt-6 max-w-3xl text-[13px] text-muted">
            Privacy: no IP addresses are stored. Visitors who declined analytics cookies are counted with an id that changes every day, so the same
            person on two days counts as two visitors. Page views older than 13 months are deleted automatically.
          </p>
        </>
      )}
    </>
  );
}

function DailyChart({ daily }: { daily: Day[] }) {
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const label = (day: string) => fmt.format(new Date(`${day}T00:00:00Z`));
  const every = Math.ceil(daily.length / 8); // ~8 date labels whatever the range
  const total = daily.reduce((n, d) => n + d.visitors, 0);

  if (!total) return <p className="rounded-xl bg-surface-2 px-4 py-6 text-center text-[15px] text-muted">No visitors in this period yet.</p>;

  return (
    <>
      <div className="flex">
        <div className="flex h-48 flex-col justify-between pr-2 text-right text-[11px] text-muted tabular-nums" aria-hidden="true">
          <span>{nf.format(max)}</span>
          <span>0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative flex h-48 items-end gap-[2px] border-b border-hairline" role="img" aria-label={`Visitors per day, ${total} in total`}>
            {daily.map((d) => (
              <div key={d.day} className="group relative flex h-full min-w-0 flex-1 items-end" tabIndex={0}>
                <div
                  className="w-full rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-80"
                  style={{ height: d.visitors ? `${Math.max(2, (d.visitors / max) * 100)}%` : 0 }}
                />
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-surface px-2.5 py-1.5 text-[12px] whitespace-nowrap shadow-card ring-1 ring-hairline group-hover:block group-focus:block">
                  <p className="font-semibold">{label(d.day)}</p>
                  <p className="tabular-nums">{nf.format(d.visitors)} visitors</p>
                  <p className="text-muted tabular-nums">{nf.format(d.views)} page views</p>
                  <p className="text-muted tabular-nums">{nf.format(d.signed_in)} signed in</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-[2px] text-[11px] text-muted" aria-hidden="true">
            {daily.map((d, i) => (
              <span key={d.day} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">
                {i % every === 0 ? label(d.day) : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-[14px] font-medium text-accent-text">Show as table</summary>
        <div className="mt-2 max-h-72 overflow-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="text-[12px] text-muted">
              <tr>
                <th className="py-1 font-medium">Day</th>
                <th className="py-1 text-right font-medium">Visitors</th>
                <th className="py-1 text-right font-medium">Page views</th>
                <th className="py-1 text-right font-medium">Signed in</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map((d) => (
                <tr key={d.day} className="border-t border-hairline">
                  <td className="py-1">{label(d.day)}</td>
                  <td className="py-1 text-right tabular-nums">{nf.format(d.visitors)}</td>
                  <td className="py-1 text-right tabular-nums">{nf.format(d.views)}</td>
                  <td className="py-1 text-right tabular-nums">{nf.format(d.signed_in)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

function Breakdown({
  title,
  description,
  rows,
  metric,
  unit,
  extra,
  empty,
}: {
  title: string;
  description?: string;
  rows: Row[];
  metric: "views" | "visitors" | "sessions";
  unit: string;
  extra?: "visitors";
  empty: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r[metric] ?? 0));
  return (
    <Card title={title} description={description}>
      {rows.length ? (
        <table className="w-full table-fixed text-left text-[14px]">
          <thead className="text-[12px] text-muted">
            <tr>
              <th className="relative py-1 font-medium">
                <span className="sr-only">{title}</span>
              </th>
              {extra && <th className="w-20 py-1 text-right font-medium">Visitors</th>}
              <th className="w-20 py-1 text-right font-medium">{unit}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td className="py-[1px]">
                  {/* The bar's length is the number on the right (one hue, magnitude only). */}
                  <span
                    className="block truncate rounded-md px-2 py-1"
                    title={r.key}
                    style={{ background: `linear-gradient(to right, var(--accent-soft) ${((r[metric] ?? 0) / max) * 100}%, transparent 0)` }}
                  >
                    {r.key}
                  </span>
                </td>
                {extra && <td className="py-1 text-right text-muted tabular-nums">{nf.format(r[extra] ?? 0)}</td>}
                <td className="py-1 text-right font-semibold tabular-nums">{nf.format(r[metric] ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-[15px] text-muted">{empty}</p>
      )}
    </Card>
  );
}
