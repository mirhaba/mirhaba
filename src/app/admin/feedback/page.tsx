import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { indexPhrases } from "@/lib/content/model";
import { getDictionaryEntries, getQuickTalk } from "@/lib/content/queries";
import type { FeedbackTopic, Speaks } from "@/lib/feedback";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionForm } from "../_ui/form";
import { dateTime } from "../_ui/time";
import { Badge, PageHeader } from "../_ui/ui";
import { deleteFeedback, setFeedbackStatus } from "./actions";

export const metadata = { title: "Feedback" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

const LIMIT = 200;
const STATUSES = ["new", "done"] as const;
const TOPICS: Record<FeedbackTopic, string> = {
  general: "General",
  quickTalk: "Quick Talk",
  translate: "Translate",
  learn: "Lessons",
  dictionary: "Dictionary",
};

type Row = {
  id: string;
  created_at: string;
  status: (typeof STATUSES)[number];
  lang: "tr" | "sq";
  topic: FeedbackTopic;
  speaks: Speaks | null;
  message: string;
  item: string | null;
  item_text: string | null;
  email: string | null;
};

const pill = (active: boolean) =>
  `rounded-full px-3 py-1 text-[14px] font-medium ${active ? "bg-accent text-on-accent" : "bg-surface-2 text-muted hover:text-foreground"}`;

export default async function FeedbackAdmin({ searchParams }: PageProps<"/admin/feedback">) {
  await requireAdmin();
  const params = (await searchParams) as { status?: string; speaks?: string };
  const status = STATUSES.find((s) => s === params.status) ?? "new";
  const bilingualOnly = params.speaks === "both";

  let query = createAdminClient().from("feedback").select("*").eq("status", status);
  if (bilingualOnly) query = query.eq("speaks", "both");
  const [{ data, error }, { categories }, words] = await Promise.all([
    query.order("created_at", { ascending: false }).limit(LIMIT),
    getQuickTalk(),
    getDictionaryEntries(),
  ]);
  const rows = (data ?? []) as Row[];
  const phrases = indexPhrases(categories);

  /** Where to fix the phrase or word a suggestion is about; null when it no longer exists. */
  const editLink = (item: string | null) => {
    if (!item) return null;
    const [kind, id] = item.split(":");
    if (kind === "word") return words.some((w) => w.slug === id) ? `/admin/dictionary/${id}` : null;
    const category = phrases[id]?.category.slug;
    return category ? `/admin/quick-talk/${category}/${id}` : null;
  };
  const href = (next: { status?: string; both?: boolean }) =>
    `/admin/feedback?status=${next.status ?? status}${(next.both ?? bilingualOnly) ? "&speaks=both" : ""}`;

  return (
    <>
      <PageHeader
        title="Feedback"
        description="Messages from the Beta labels and the feedback page, and “Would you say it differently?” suggestions on phrases and words. People who speak both languages are marked: their corrections are worth reading first."
      />
      <nav className="mb-4 flex flex-wrap gap-2" aria-label="Filter">
        {STATUSES.map((s) => (
          <Link key={s} href={href({ status: s })} aria-current={s === status ? "page" : undefined} className={`${pill(s === status)} capitalize`}>
            {s}
          </Link>
        ))}
        <Link href={href({ both: !bilingualOnly })} aria-current={bilingualOnly ? "true" : undefined} className={`${pill(bilingualOnly)} ml-2`}>
          Speaks both languages
        </Link>
      </nav>
      {error && (
        <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">
          Could not load the feedback: {error.message}. If the table is missing, apply the migration 20261222120000_beta_feedback.sql.
        </p>
      )}
      {!error && !rows.length && <p className="rounded-2xl bg-surface-2 px-4 py-6 text-center text-muted">Nothing here.</p>}
      {rows.length === LIMIT && <p className="mb-3 text-[13px] text-muted">Showing the newest {LIMIT}.</p>}

      <div className="flex flex-col gap-4">
        {rows.map((r) => {
          const edit = editLink(r.item);
          return (
            <article key={r.id} className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-hairline">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px] text-muted">
                {r.speaks === "both" && <Badge tone="accent">Speaks both</Badge>}
                <Badge>{TOPICS[r.topic]}</Badge>
                <Badge>{r.lang === "tr" ? "Turkish site" : "Albanian site"}</Badge>
                {dateTime(r.created_at)}
              </div>
              {r.item_text && (
                <p className="mb-2 rounded-xl bg-surface-2 px-3 py-2 text-[15px]">
                  <span className="text-muted">About: </span>
                  {r.item_text}
                  {edit && (
                    <Link href={edit} className="ml-2 font-medium whitespace-nowrap text-accent-text">
                      Edit it →
                    </Link>
                  )}
                </p>
              )}
              <p className="text-[16px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap">{r.message}</p>
              {r.email && (
                <p className="mt-2 text-[14px]">
                  <span className="text-muted">Wants a reply: </span>
                  <a href={`mailto:${r.email}`} className="font-medium [overflow-wrap:anywhere] text-accent-text">
                    {r.email}
                  </a>
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <ActionForm action={setFeedbackStatus} submitLabel={r.status === "new" ? "Mark as done" : "Move back to new"} inline>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={r.status === "new" ? "done" : "new"} />
                </ActionForm>
                <ActionForm action={deleteFeedback} submitLabel="Delete" confirm="Delete this message for good?" danger inline>
                  <input type="hidden" name="id" value={r.id} />
                </ActionForm>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
