import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { check, int, UserError } from "./actions-kit";

type Db = ReturnType<typeof createAdminClient>;

/** True when the content tables are still empty (the site is showing the built-in starter content). */
export async function contentNotImported(table: "phrase_categories" | "courses" | "expressions"): Promise<boolean> {
  const query = createAdminClient().from(table).select("*", { count: "exact", head: true });
  const { count } = table === "expressions" ? await query.like("category", "slang:%") : await query;
  return !count;
}

/** As long as a section is empty in the database the site shows the built-in content: the first item added would replace all of it. */
export async function requireImported(table: Parameters<typeof contentNotImported>[0]) {
  if (await contentNotImported(table)) {
    throw new UserError("Import the starter content first (menu: Import content → Import everything). Otherwise this one item would replace everything the site shows now.");
  }
}

/** The "Position in the list" field: 1 = first, null (left empty) = last. */
export function positionOf(form: FormData): number | null {
  const n = int(form, "position");
  return n > 0 ? n : null;
}

/**
 * Puts one item at a position of its list and numbers the list again, so two items never share a number.
 * `within` limits the list, e.g. to the phrases of one category.
 */
export async function placeInList(
  db: Db,
  table: "phrase_categories" | "phrases" | "expressions" | "courses" | "units" | "lessons",
  slug: string,
  position: number | null,
  within?: { column: string; value: string; like?: boolean },
) {
  let query = db.from(table).select("slug, sort_order").order("sort_order").order("slug");
  if (within) query = within.like ? query.like(within.column, within.value) : query.eq(within.column, within.value);
  const rows = check(await query) as { slug: string; sort_order: number }[];
  const item = rows.find((r) => r.slug === slug);
  if (!item) return;
  const list = rows.filter((r) => r !== item);
  list.splice(position === null ? list.length : Math.min(position - 1, list.length), 0, item);

  const changed = list.map((r, i) => ({ slug: r.slug, from: r.sort_order, to: i })).filter((r) => r.from !== r.to);
  for (let i = 0; i < changed.length; i += 10) {
    const updates = changed.slice(i, i + 10).map((r) => db.from(table).update({ sort_order: r.to }).eq("slug", r.slug));
    (await Promise.all(updates)).forEach((result) => check(result));
  }
}
