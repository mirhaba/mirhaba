import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { indexLessons, indexPhrases, slugs } from "@/lib/content/model";
import { getDictionaryEntries, getQuickTalk, getTracks } from "@/lib/content/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { dateTime } from "../_ui/time";
import { PageHeader } from "../_ui/ui";

export const metadata = { title: "Activity log" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

const LIMIT = 300;
type Row = { id: number | string; actor: string | null; action: string; target: string | null; details: { by?: string } | null; at: string };

const VERBS: Record<string, string> = { create: "Added", update: "Changed", delete: "Deleted", audio: "Recorded" };
const THINGS: Record<string, string> = {
  category: "category",
  phrase: "phrase",
  reply: "reply button",
  word: "word",
  source: "source",
  track: "track",
  unit: "unit",
  lesson: "lesson",
  ui_text: "UI text",
};
const LABELS: Record<string, string> = {
  "content.import_starter": "Imported the starter content",
  "translation.fixed.create": "Added a fixed translation",
  "translation.fixed.update": "Changed a fixed translation",
  "translation.fixed.delete": "Deleted a fixed translation",
  "report.approved": "Approved a report",
  "report.fixed": "Saved a report as a fixed translation",
  "report.rejected": "Rejected a report",
  "report.pending": "Moved a report back to waiting",
  "correction.approved": "Approved a report (moderator)",
  "correction.rejected": "Rejected a report (moderator)",
  "correction.pending": "Moved a report back to waiting (moderator)",
  "feedback.done": "Marked feedback as done",
  "feedback.new": "Moved feedback back to new",
  "feedback.delete": "Deleted feedback",
  "waitlist.remove": "Took an address off the Premium waitlist",
  "notification.create": "Wrote a notification",
  "notification.send": "Sent a notification",
  "notification.update": "Changed a notification",
  "notification.delete": "Deleted a notification",
  "settings.early_premium.on": "Switched the Premium gift for new accounts on",
  "settings.early_premium.off": "Switched the Premium gift for new accounts off",
  "admin.premium.grant": "Gave Premium",
  "admin.premium.end": "Ended Premium",
  "admin.role.moderator": "Made someone a moderator",
  "admin.role.user": "Removed a moderator",
  "admin.payment.recheck": "Re-checked a payment",
  "admin.payment.refund": "Sent a refund",
  "subscription.activate": "Premium switched on",
  "payment.succeeded": "Payment received",
  "payment.refunded": "Payment refunded",
  "payment.premium_revoked": "Took Premium back after a refund",
};

function labelOf(action: string): string {
  if (LABELS[action]) return LABELS[action];
  const [, thing, verb] = action.split(".");
  return VERBS[verb] && THINGS[thing] ? `${VERBS[verb]} ${THINGS[thing]}` : action;
}

const isAboutUser = (action: string) => /^(admin\.(premium|role)\.|subscription\.)/.test(action);
const isAboutReport = (action: string) => /^(report|correction)\./.test(action);
const short = (text: string) => (text.length > 60 ? `${text.slice(0, 57)}…` : text);

export default async function ActivityAdmin() {
  await requireAdmin();
  const db = createAdminClient();
  const [{ data, error }, { categories, replies }, words, tracks] = await Promise.all([
    db
      .from("audit_log")
      .select("id, actor, action, target, details, at")
      // A review made in the admin is logged twice: by the action (with a name) and by the database (without).
      .or("actor.not.is.null,action.not.like.correction.%")
      .order("at", { ascending: false })
      .limit(LIMIT),
    getQuickTalk(),
    getDictionaryEntries(),
    getTracks(),
  ]);
  const rows = (data ?? []) as Row[];

  // Accounts are logged by id: look up the email of whoever did it, and of whom it was about.
  const ids = [...new Set(rows.flatMap((r) => [r.details?.by ? null : r.actor, isAboutUser(r.action) ? r.target : null]))].filter((id) => id !== null);
  const emails = new Map<string, string>();
  await Promise.all(
    ids.slice(0, 100).map(async (id) => {
      const { data: found } = await db.auth.admin.getUserById(id);
      if (found.user?.email) emails.set(id, found.user.email);
    }),
  );

  // Reports are logged by id too: show the sentence they were about.
  const reportIds = [...new Set(rows.filter((r) => isAboutReport(r.action)).map((r) => r.target))].filter((id) => id !== null).slice(0, 100);
  const { data: reports } = reportIds.length ? await db.from("corrections").select("id, source_text, free_text, status").in("id", reportIds) : { data: null };
  const reportById = new Map((reports ?? []).map((r) => [r.id as string, r]));

  const phrases = indexPhrases(categories);
  const { lessonBySlug } = indexLessons(tracks);
  const units = tracks.flatMap((t) => t.units);

  /** What it was about, by name and with a link while it exists; a deleted item keeps its id. */
  const itemOf = ({ action, target }: Row): { text: string; href?: string } => {
    if (!target) return { text: "" };
    if (isAboutUser(action)) return { text: emails.get(target) ?? "deleted account", href: emails.has(target) ? `/admin/users/${target}` : undefined };
    if (/payment/.test(action)) return { text: "Payments", href: "/admin/payments" };
    if (isAboutReport(action)) {
      const report = reportById.get(target);
      return report ? { text: short(report.source_text ?? report.free_text ?? ""), href: `/admin/reports?status=${report.status}` } : { text: "" };
    }
    if (action === "notification.delete") return { text: "" };
    if (action.startsWith("notification.")) return { text: "Open", href: `/admin/notifications/${target}` };
    if (action.startsWith("feedback.")) return { text: "" }; // only an id nobody can read
    if (action === "translation.fixed.update") return { text: "Open", href: `/admin/translations/${target}` };
    switch (action.split(".")[1]) {
      case "category": {
        const c = categories.find((x) => x.slug === target);
        return c ? { text: c.name.tr, href: `/admin/quick-talk/${target}` } : { text: target };
      }
      case "phrase": {
        const found = phrases[slugs.phraseId(target)];
        return found ? { text: found.phrase.tr, href: `/admin/quick-talk/${found.category.slug}/${found.phrase.id}` } : { text: slugs.phraseId(target) };
      }
      case "reply": {
        const reply = replies[slugs.replyId(target)];
        return reply ? { text: `${reply.sq} · ${reply.tr}`, href: "/admin/quick-talk/replies" } : { text: slugs.replyId(target) };
      }
      case "word": {
        const word = words.find((w) => w.slug === slugs.wordSlug(target));
        return word ? { text: word.term.text, href: `/admin/dictionary/${word.slug}` } : { text: slugs.wordSlug(target) };
      }
      case "track": {
        const track = tracks.find((t) => t.slug === target);
        return track ? { text: track.title.tr, href: `/admin/lessons/track/${target}` } : { text: target };
      }
      case "unit": {
        const unit = units.find((u) => u.slug === target);
        return unit ? { text: unit.title.tr, href: `/admin/lessons/unit/${target}` } : { text: target };
      }
      case "lesson": {
        const ref = lessonBySlug[target];
        return ref ? { text: ref.lesson.title.tr, href: `/admin/lessons/${target}` } : { text: target };
      }
      case "ui_text":
        return { text: target, href: `/admin/texts?q=${encodeURIComponent(target)}` };
      default:
        return { text: target };
    }
  };

  return (
    <>
      <PageHeader
        title="Activity log"
        description={`Who changed what: content, reports, accounts, Premium and payments. Newest first, last ${LIMIT}. Kosovo time.`}
      />
      {error && <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">{error.message}</p>}
      <div className="overflow-x-auto rounded-2xl bg-surface shadow-card ring-1 ring-hairline">
        <table className="w-full min-w-[640px] text-left text-[14px]">
          <thead className="bg-surface-2 text-[12px] text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">When</th>
              <th className="px-3 py-2 font-medium">Who</th>
              <th className="px-3 py-2 font-medium">What</th>
              <th className="px-3 py-2 font-medium">Item</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const item = itemOf(r);
              return (
                <tr key={r.id} className="border-t border-hairline">
                  <td className="px-3 py-2 whitespace-nowrap text-muted">{dateTime(r.at)}</td>
                  <td className="px-3 py-2">{r.details?.by ?? (r.actor ? (emails.get(r.actor) ?? "deleted account") : "the site itself")}</td>
                  <td className="px-3 py-2 font-medium" title={r.action}>
                    {labelOf(r.action)}
                  </td>
                  <td className="px-3 py-2 text-muted [overflow-wrap:anywhere]">
                    {item.href ? (
                      <Link href={item.href} className="text-accent-text">
                        {item.text}
                      </Link>
                    ) : (
                      item.text
                    )}
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-muted">
                  Nothing yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
