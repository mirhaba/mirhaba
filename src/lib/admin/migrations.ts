import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * One thing that each database update (supabase/migrations) adds, so the admin can tell when one was never
 * applied. Add a line here with every new migration that creates a table, a column or a bucket.
 */
const PROBES: { migration: string; feature: string; table: string; column: string }[] = [
  { migration: "20261122120000_admin_cms", feature: "editing content in the admin", table: "fixed_translations", column: "source_normalized" },
  { migration: "20261122155720_raiaccept_payments", feature: "card payments", table: "payments", column: "reference" },
  { migration: "20261125120000_engagement", feature: "reminders, own phrases and invites", table: "push_subscriptions", column: "endpoint" },
  { migration: "20261126120000_translation_reports_and_argo", feature: "wrong-translation reports", table: "corrections", column: "source_text" },
  { migration: "20261217130000_premium_waitlist", feature: "the Premium waitlist", table: "premium_waitlist", column: "email" },
  { migration: "20261220120000_site_analytics", feature: "analytics", table: "page_views", column: "id" },
  { migration: "20261222120000_beta_feedback", feature: "feedback", table: "feedback", column: "id" },
  { migration: "20261228120000_gheg_albanian", feature: "Gheg texts and grammar pages", table: "lessons", column: "guide_tr" },
  { migration: "20261229120000_notifications", feature: "notifications and the Premium gift note", table: "notifications", column: "publish_at" },
];
const BUCKET = { migration: "20261217120000_audio_bucket", feature: "recording phrases", bucket: "audio" };

// PostgREST / Postgres: no such table, no such column.
const NOT_THERE = ["PGRST205", "PGRST204", "42P01", "42703"];

export type DatabaseCheck = { missing: { migration: string; feature: string }[]; problem?: string };

/** Reads nothing but the structure (zero rows). `problem`: the check itself didn't work. */
export async function checkMigrations(): Promise<DatabaseCheck> {
  try {
    const db = createAdminClient();
    const [answers, bucket] = await Promise.all([
      Promise.all(PROBES.map(({ table, column }) => db.from(table).select(column).limit(0))),
      db.storage.getBucket(BUCKET.bucket),
    ]);
    const missing: { migration: string; feature: string }[] = [];
    let problem: string | undefined;
    answers.forEach(({ error }, i) => {
      if (!error) return;
      if (NOT_THERE.includes(error.code)) missing.push({ migration: PROBES[i].migration, feature: PROBES[i].feature });
      else problem ??= error.message;
    });
    if (bucket.error) {
      if (/not found/i.test(bucket.error.message)) missing.push({ migration: BUCKET.migration, feature: BUCKET.feature });
      else problem ??= bucket.error.message;
    }
    return { missing: missing.sort((a, b) => a.migration.localeCompare(b.migration)), problem };
  } catch (error) {
    return { missing: [], problem: error instanceof Error ? error.message : "The check could not run." };
  }
}
