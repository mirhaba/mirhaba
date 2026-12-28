// Copies src/content/*.ts into the database. Safe to run any number of times: it only ADDS what's missing and fills fields that
// are still empty. It never overwrites an edit made in the admin dashboard.
//
//  - importStarterContent: everything. For an empty database. On a site in use it also brings back starter words, phrases and
//    lessons that were deleted there on purpose.
//  - importNewContent: only what was added in December 2026 (src/content/more): new words, phrases and lessons, the grammar
//    courses, and Gheg texts for the first ones. Nothing that was changed or deleted comes back.
//
// Used by Admin → Import and by `npm run db:import`. No "server-only" import, so the script can
// run it in plain Node; it always receives a service-role client.

import type { SupabaseClient } from "@supabase/supabase-js";
import { categories, firstCategories, replies, type Category, type Reply } from "../../content/quick-talk.ts";
import { slang, type SlangEntry } from "../../content/slang.ts";
import { sources } from "../../content/sources.ts";
import { firstTracks, grammarTracks, newTracks, tracks, type Track } from "../../content/lessons.ts";
import { ghegReplies, ghegTexts, newCategories, newPhrases, newReplies } from "../../content/more/quick-talk.ts";
import { newUnits } from "../../content/more/topics.ts";
import { ghegWords, newWords } from "../../content/more/words.ts";
import { slugs } from "./model.ts";

export type ImportReport = Record<
  "sources" | "replies" | "categories" | "phrases" | "words" | "tracks" | "units" | "lessons" | "lessonItems" | "ghegTexts",
  number
>;
type Content = { replies: Reply[]; categories: Category[]; words: SlangEntry[]; tracks: Track[] };

async function check<T>(promise: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<NonNullable<T>> {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data as NonNullable<T>;
}

/** Every row of a table, however many: the database hands out at most 1000 at a time. */
async function all<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const part = (await check(page(from, from + 999))) as T[];
    rows.push(...part);
    if (part.length < 1000) return rows;
  }
}

/** Several at a time: one by one, more than a thousand small writes would take longer than a page request may. */
async function each<T>(items: T[], work: (item: T, index: number) => Promise<void>, atOnce = 8) {
  let next = 0;
  await Promise.all(
    Array.from({ length: atOnce }, async () => {
      while (next < items.length) {
        const i = next++;
        await work(items[i], i);
      }
    }),
  );
}

export const importStarterContent = (db: SupabaseClient) =>
  importContent(db, { replies: Object.values(replies), categories, words: slang, tracks });

export const importNewContent = (db: SupabaseClient) =>
  importContent(db, {
    replies: Object.values(newReplies),
    categories: [...firstCategories.map((c) => ({ ...c, phrases: newPhrases[c.slug] ?? [] })), ...newCategories].filter((c) => c.phrases.length),
    words: newWords,
    tracks: [...grammarTracks, ...firstTracks.map((t) => ({ ...t, units: newUnits[t.slug] ?? [] })), ...newTracks].filter((t) => t.units.length),
  });

async function importContent(db: SupabaseClient, content: Content): Promise<ImportReport> {
  const report: ImportReport = { sources: 0, replies: 0, categories: 0, phrases: 0, words: 0, tracks: 0, units: 0, lessons: 0, lessonItems: 0, ghegTexts: 0 };

  // Before that update, Prishtina texts are stored under the name of Gheg: adding Gheg texts would mix them up.
  const ready = await db.from("lessons").select("guide_tr").limit(0);
  if (ready.error) throw new Error("The database update 20261228120000_gheg_albanian is missing. Apply it first, then import.");

  // ---- Sources
  const haveSources = new Set((await check(db.from("content_sources").select("id"))).map((r: { id: string }) => r.id));
  const newSources = Object.entries(sources)
    .map(([id, s], i) => ({ id, label: s.label, url: s.url ?? null, sort_order: i }))
    .filter((s) => !haveSources.has(s.id));
  if (newSources.length) await check(db.from("content_sources").insert(newSources));
  report.sources = newSources.length;

  // ---- Reply buttons and Quick Talk
  type Expression = { slug: string; term: string | null; category: string | null; sort_order: number };
  const expressions = await all<Expression>((from, to) => db.from("expressions").select("slug, term, category, sort_order").order("slug").range(from, to));
  const haveExpr = new Map(expressions.map((e) => [e.slug, e]));
  await each(
    content.replies.filter((r) => !haveExpr.has(slugs.reply(r.id))),
    async (reply) => {
      await check(
        db.rpc("admin_upsert_expression", {
          p_slug: slugs.reply(reply.id),
          p_category: "reply",
          p_tr: reply.tr,
          p_sq: reply.sq,
          p_sq_kosovo: reply.sqKosovo ?? null,
          p_sq_gheg: reply.sqGheg ?? null,
        }),
      );
      report.replies++;
    },
  );

  // New rows go after the ones that are there: their order is the admin's.
  const after = (rows: { sort_order: number }[]) => rows.reduce((max, r) => Math.max(max, r.sort_order + 1), 0);
  type CategoryRow = { slug: string; sort_order: number; phrases: { slug: string; sort_order: number }[] };
  const cats = (await check(db.from("phrase_categories").select("slug, sort_order, phrases(slug, sort_order)"))) as unknown as CategoryRow[];
  const haveCats = new Map(cats.map((c) => [c.slug, c]));
  const havePhrases = new Set(cats.flatMap((c) => c.phrases.map((p) => p.slug)));
  const firstCat = after(cats);
  for (const [ci, category] of content.categories.entries()) {
    if (haveCats.has(category.slug)) continue;
    await check(
      db.from("phrase_categories").insert({
        slug: category.slug,
        name_tr: category.name.tr,
        name_sq: category.name.sq,
        icon: category.icon,
        sort_order: firstCat + ci,
        basic_pack: category.basic,
      }),
    );
    report.categories++;
  }
  const missingPhrases = content.categories.flatMap((category) => {
    const first = after(haveCats.get(category.slug)?.phrases ?? []);
    return category.phrases.map((phrase, pi) => ({ phrase, category: category.slug, position: first + pi })).filter(({ phrase }) => !havePhrases.has(slugs.phrase(phrase.id)));
  });
  await each(missingPhrases, async ({ phrase, category, position }) => {
    await check(
      db.rpc("admin_save_phrase", {
        p_slug: slugs.phrase(phrase.id),
        p_category_slug: category,
        p_tr: phrase.tr,
        p_sq: phrase.sq,
        p_slots: phrase.slot ?? null,
        p_reply_slugs: (phrase.replies ?? []).map(slugs.reply),
        p_audio: phrase.audio ?? null,
        p_sort_order: position,
        p_sq_kosovo: phrase.sqKosovo ?? null,
        p_audio_kosovo: phrase.audioKosovo ?? null,
        p_sq_gheg: phrase.sqGheg ?? null,
        p_audio_gheg: phrase.audioGheg ?? null,
      }),
    );
    report.phrases++;
  });

  // ---- Dictionary
  const firstWord = after(expressions.filter((e) => e.category?.startsWith("slang:")));
  await each(content.words, async (entry, i) => {
    const slug = slugs.word(entry.slug);
    const existing = haveExpr.get(slug);
    if (existing?.term) return; // already imported with all fields (or edited): leave it alone
    if (!existing) {
      await check(
        db.rpc("admin_upsert_expression", {
          p_slug: slug,
          p_category: `slang:${entry.kind}`,
          p_tr: entry.tr,
          p_sq: entry.sqStandard,
          p_sq_kosovo: entry.sqKosovo ?? null,
          p_tr_dialect: entry.kind === "turkish_slang" ? "turkish_slang" : "standard",
          p_sq_gheg: entry.sqGheg ?? null,
        }),
      );
    }
    await check(
      db
        .from("expressions")
        .update({
          register: entry.register,
          notes_tr: entry.meaning.tr,
          notes_sq: entry.meaning.sq,
          term: entry.term.text,
          term_lang: entry.term.lang,
          origin: entry.origin ?? null,
          example_tr: entry.example?.tr ?? null,
          example_sq: entry.example?.sq ?? null,
          sources: entry.sources,
          verified: entry.verified,
          sort_order: firstWord + i,
        })
        .eq("slug", slug),
    );
    report.words++;
  });

  report.ghegTexts = await fillGheg(db);

  // ---- Lessons
  type Placed = { id: string; slug: string; sort_order: number };
  const courses = (await check(db.from("courses").select("id, slug, description_tr, sort_order"))) as (Placed & { description_tr: string })[];
  const units = (await check(db.from("units").select("id, slug, course_id, sort_order"))) as (Placed & { course_id: string })[];
  const lessons = (await check(db.from("lessons").select("id, slug, unit_id, sort_order, situation_sq, lesson_items(id)"))) as (Placed & {
    unit_id: string;
    situation_sq: string;
    lesson_items: { id: string }[];
  })[];
  const courseBySlug = new Map(courses.map((c) => [c.slug, c]));
  const unitBySlug = new Map(units.map((u) => [u.slug, u]));
  const lessonBySlug = new Map(lessons.map((l) => [l.slug, l]));
  const firstCourse = after(courses);
  const beforeAll = courses.reduce((min, c) => Math.min(min, c.sort_order), 0) - grammarTracks.length;

  const missingLessons: { unitId: string; lesson: Track["units"][number]["lessons"][number]; position: number }[] = [];
  for (const [ti, track] of content.tracks.entries()) {
    let course: { id: string; description_tr: string } | undefined = courseBySlug.get(track.slug);
    const trackFields = { description_tr: track.description.tr, description_sq: track.description.sq, icon: track.icon };
    if (!course) {
      // The alphabet and grammar courses come first, also on a site that already has lessons.
      const grammar = grammarTracks.findIndex((g) => g.slug === track.slug);
      const sort_order = courses.length && grammar >= 0 ? beforeAll + grammar : firstCourse + ti;
      const [row] = await check(
        db
          .from("courses")
          .insert({ slug: track.slug, title_tr: track.title.tr, title_sq: track.title.sq, sort_order, is_free: true, ...trackFields })
          .select("id, description_tr"),
      );
      course = row;
      report.tracks++;
    } else if (!course.description_tr) {
      await check(db.from("courses").update(trackFields).eq("id", course.id));
    }

    const firstUnit = after(units.filter((u) => u.course_id === course!.id));
    for (const [ui, unit] of track.units.entries()) {
      let unitId = unitBySlug.get(unit.slug)?.id;
      if (!unitId) {
        const [row] = await check(
          db
            .from("units")
            .insert({ course_id: course!.id, slug: unit.slug, title_tr: unit.title.tr, title_sq: unit.title.sq, sort_order: firstUnit + ui, is_free: unit.isFree })
            .select("id"),
        );
        unitId = row!.id as string;
        report.units++;
      }
      const firstLesson = after(lessons.filter((l) => l.unit_id === unitId));
      for (const [li, lesson] of unit.lessons.entries()) missingLessons.push({ unitId, lesson, position: firstLesson + li });
    }
  }

  await each(missingLessons, async ({ unitId, lesson, position }) => {
    const existing = lessonBySlug.get(lesson.slug);
    if (!existing) {
      await check(
        db.from("lessons").insert({
          unit_id: unitId,
          slug: lesson.slug,
          title_tr: lesson.title.tr,
          title_sq: lesson.title.sq,
          situation: lesson.situation.tr,
          situation_sq: lesson.situation.sq,
          guide_tr: lesson.guide?.tr ?? null,
          guide_sq: lesson.guide?.sq ?? null,
          sort_order: position,
        }),
      );
      report.lessons++;
    } else if (!existing.situation_sq) {
      await check(db.from("lessons").update({ situation_sq: lesson.situation.sq }).eq("id", existing.id));
    }
    if (!existing || existing.lesson_items.length === 0) {
      await check(
        db.rpc("admin_save_lesson_items", {
          p_lesson_slug: lesson.slug,
          p_items: lesson.items.map((item) => ({ id: item.id, sq: item.sq, tr: item.tr, note_tr: item.note?.tr ?? "", note_sq: item.note?.sq ?? "" })),
        }),
      );
      report.lessonItems += lesson.items.length;
    }
  });

  return report;
}

/**
 * Gheg texts for the first phrases, reply buttons and words. Only added where there is none yet and the Turkish text still means
 * what the Gheg one says; the standard and Prishtina texts are never touched. Returns how many were added.
 */
async function fillGheg(db: SupabaseClient): Promise<number> {
  type Row = { id: string; slug: string; variants: { lang: string; dialect: string; text: string }[]; phrases: { id: string; slots: Record<string, string>[] | null }[] };
  const wanted = [...ghegTexts.map((t) => slugs.phrase(t.id)), ...ghegReplies.map((r) => slugs.reply(r.id)), ...Object.keys(ghegWords).map(slugs.word)];
  const rows = (await check(db.from("expressions").select("id, slug, variants(lang, dialect, text), phrases(id, slots)").in("slug", wanted))) as unknown as Row[];
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const turkish = (row: Row) => row.variants.find((v) => v.lang === "tr")?.text ?? "";
  const add: { expression_id: string; lang: "sq"; dialect: "gheg"; text: string }[] = [];
  const offer = (row: Row | undefined, text: string | undefined, fits: (tr: string) => boolean) => {
    if (row && text && fits(turkish(row)) && !row.variants.some((v) => v.lang === "sq" && v.dialect === "gheg")) add.push({ expression_id: row.id, lang: "sq", dialect: "gheg", text });
  };
  for (const g of ghegTexts) offer(bySlug.get(slugs.phrase(g.id)), g.gheg, (tr) => g.tr.includes(tr));
  for (const r of ghegReplies) offer(bySlug.get(slugs.reply(r.id)), r.gheg, (tr) => tr === r.tr);
  for (const [slug, gheg] of Object.entries(ghegWords)) offer(bySlug.get(slugs.word(slug)), gheg, () => true);
  if (add.length) await check(db.from("variants").upsert(add, { onConflict: "expression_id,lang,dialect", ignoreDuplicates: true }).select("id"));

  // Fill-in options ("dhëmbi" → "dhambi").
  let options = 0;
  for (const g of ghegTexts) {
    const row = bySlug.get(slugs.phrase(g.id));
    if (!g.slot || !row || !g.tr.includes(turkish(row))) continue;
    for (const phrase of row.phrases) {
      const slots = phrase.slots?.map((o) => (g.slot![o.sq] && !o.sqGheg ? { ...o, sqGheg: g.slot![o.sq] } : o));
      if (!slots || JSON.stringify(slots) === JSON.stringify(phrase.slots)) continue;
      await check(db.from("phrases").update({ slots }).eq("id", phrase.id));
      options++;
    }
  }
  return add.length + options;
}
