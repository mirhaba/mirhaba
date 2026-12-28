"use server";

import { redirect } from "next/navigation";
import { slugs } from "@/lib/content/model";
import { placeInList, positionOf, requireImported } from "@/lib/admin/data";
import { adminAction, check, checkSaved, ok, optional, refreshContent, required, slugOf, str, UserError, type ActionResult } from "@/lib/admin/actions-kit";

const KINDS = ["kosovan", "gheg", "regional", "slang", "loanword", "turkish_slang"];
const REGISTERS = ["neutral", "casual", "vulgar"];
const ORIGINS = ["albanian", "turkish", "serbian", "german", "english", "latin"];

export async function saveWord(_: ActionResult, form: FormData): Promise<ActionResult> {
  const original = str(form, "original");
  const slug = original || slugOf(form, "slug", "URL slug");
  let created = false;
  const result = await adminAction({ action: original ? "content.word.update" : "content.word.create", target: slugs.word(slug) }, async ({ db }) => {
    const kind = str(form, "kind");
    const register = str(form, "register");
    const origin = str(form, "origin");
    const termLang = str(form, "term_lang");
    if (!KINDS.includes(kind) || !REGISTERS.includes(register) || (origin && !ORIGINS.includes(origin)) || !["tr", "sq"].includes(termLang)) {
      throw new UserError("Pick a value from each list.");
    }
    // Everything is checked before the first write, so an error never leaves half a word behind.
    const texts = {
      p_slug: slugs.word(slug),
      p_category: `slang:${kind}`,
      p_tr: required(form, "tr", "Turkish", 200),
      p_sq: required(form, "sq_standard", "Standard Albanian", 200),
      p_sq_kosovo: optional(form, "sq_kosovo"),
      p_sq_gheg: optional(form, "sq_gheg"),
      p_tr_dialect: kind === "turkish_slang" ? "turkish_slang" : "standard",
    };
    const details = {
      term: required(form, "term", "Headword", 200),
      term_lang: termLang,
      register,
      origin: origin || null,
      notes_tr: required(form, "meaning_tr", "Meaning (Turkish)", 1000),
      notes_sq: required(form, "meaning_sq", "Meaning (Albanian)", 1000),
      example_sq: optional(form, "example_sq"),
      example_tr: optional(form, "example_tr"),
      sources: form.getAll("sources").map(String),
      verified: form.get("verified") === "on",
    };
    await requireImported("expressions");
    if (!original) {
      // These two addresses are pages of the admin itself.
      if (slug === "new" || slug === "sources") throw new UserError(`"${slug}" is taken by the admin itself. Pick another URL slug.`);
      const exists = check(await db.from("expressions").select("slug").eq("slug", slugs.word(slug)).maybeSingle());
      if (exists) throw new UserError("A word with this URL slug already exists.");
    }
    check(await db.rpc("admin_upsert_expression", texts));
    checkSaved(await db.from("expressions").update(details).eq("slug", slugs.word(slug)).select("slug"));
    await placeInList(db, "expressions", slugs.word(slug), positionOf(form), { column: "category", value: "slang:%", like: true });
    refreshContent();
    created = !original;
    return ok(original ? "Saved" : "Word added");
  });
  if (created) redirect(`/admin/dictionary/${slug}`);
  return result;
}

export async function deleteWord(_: ActionResult, form: FormData): Promise<ActionResult> {
  const slug = str(form, "slug");
  let deleted = false;
  const result = await adminAction({ action: "content.word.delete", target: slugs.word(slug) }, async ({ db }) => {
    check(await db.from("expressions").delete().eq("slug", slugs.word(slug)));
    refreshContent();
    deleted = true;
  });
  if (deleted) redirect("/admin/dictionary");
  return result;
}

export async function saveSource(_: ActionResult, form: FormData): Promise<ActionResult> {
  const original = str(form, "original");
  const id = original || str(form, "id");
  return adminAction({ action: original ? "content.source.update" : "content.source.create", target: id }, async ({ db }) => {
    if (!/^[a-zA-Z0-9_-]{1,40}$/.test(id)) throw new UserError("Id: letters, numbers, - and _ only.");
    const url = str(form, "url");
    if (url && !url.startsWith("https://")) throw new UserError("The link must start with https://");
    const row = { label: required(form, "label", "Label", 300), url: url || null };
    if (original) {
      checkSaved(await db.from("content_sources").update(row).eq("id", id).select("id"));
    } else {
      await requireImported("expressions");
      const last = check(await db.from("content_sources").select("sort_order").order("sort_order", { ascending: false }).limit(1));
      check(await db.from("content_sources").insert({ id, ...row, sort_order: (last[0]?.sort_order ?? -1) + 1 }));
    }
    refreshContent();
    return ok(original ? "Saved" : "Source added");
  });
}

export async function deleteSource(_: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id");
  return adminAction({ action: "content.source.delete", target: id }, async ({ db }) => {
    const used = check(await db.from("expressions").select("slug").contains("sources", [id]).limit(1));
    if (used.length) throw new UserError("Some words still use this source. Remove it from them first.");
    check(await db.from("content_sources").delete().eq("id", id));
    refreshContent();
    return ok("Deleted");
  });
}
