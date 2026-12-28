"use server";

import { createHash } from "node:crypto";
import { z } from "zod";
import { hasLocale, type Locale } from "@/i18n/config";
import { findGlossaryMatches } from "@/lib/glossary";
import { glossaryFingerprint } from "@/lib/translate/engine";
import { ALBANIAN_FORMS } from "@/lib/preferences-schema";
import { FREE_TEXT_TRANSLATIONS_PER_DAY, MAX_TRANSLATION_CHARS, PAID_TEXT_TRANSLATIONS_PER_DAY } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";
import { withinAiBudget } from "@/lib/ai-budget";
import { getEntitlement } from "@/lib/billing/entitlement";
import { requireMember } from "@/lib/member";
import { createClient } from "@/lib/supabase/server";
import { checkLimit, checkLimits, clientIp } from "@/lib/rate-limit";
import {
  PROMPT_VERSION,
  translateWithAi,
  TranslationRefused,
  TranslationUnavailable,
} from "@/lib/translate/translator";

export type TranslateError = "auth" | "consent" | "slowDown" | "empty" | "tooLong" | "limit" | "busy" | "refused" | "generic";

export type TranslateResult =
  | {
      ok: true;
      translation: string;
      notes: { term: string; meaning: string }[];
      /** Translations left today; null for paid accounts. */
      remaining: number | null;
    }
  | { ok: false; error: TranslateError; remaining?: number | null };

const inputSchema = z.object({
  lang: z.custom<Locale>((v) => typeof v === "string" && hasLocale(v)),
  // Generous upper bound before whitespace is collapsed; the real limit is checked below.
  text: z.string().max(MAX_TRANSLATION_CHARS * 4),
  direction: z.enum(["tr-sq", "sq-tr"]),
  variant: z.enum(ALBANIAN_FORMS),
  /** Said, not typed (live conversation). */
  spoken: z.boolean().optional(),
});

export async function translateText(raw: z.input<typeof inputSchema>): Promise<TranslateResult> {
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "generic" };
  const { lang, direction, spoken = false } = parsed.data;
  const variant = direction === "tr-sq" ? parsed.data.variant : "standard";

  // Collapse whitespace; the text is otherwise sent exactly as typed.
  const text = parsed.data.text.replace(/\s+/g, " ").trim();
  if (!text) return { ok: false, error: "empty" };
  if (text.length > MAX_TRANSLATION_CHARS) return { ok: false, error: "tooLong" };

  // 1) Who is asking? Translation needs an account (free tier is counted per user).
  const { userId, error: notMember } = await requireMember();
  if (notMember) return { ok: false, error: notMember };

  // Bursts (scripts, stuck buttons). Checked before the daily quota so blocked bursts cost nothing.
  if (!(await checkLimits([["translateUser", userId], ["translateIp", await clientIp()]]))) {
    return { ok: false, error: "slowDown" };
  }

  const admin = createAdminClient();

  // 2) Count it against today's quota (atomic, can't be raced past the limit).
  const { premium: paid } = await getEntitlement();
  const limit = paid ? PAID_TEXT_TRANSLATIONS_PER_DAY : FREE_TEXT_TRANSLATIONS_PER_DAY;
  const { data: left, error: quotaError } = await admin.rpc("consume_text_translation", { uid: userId, daily_limit: limit });
  if (quotaError) return { ok: false, error: "generic" };
  if (left === -1) return { ok: false, error: "limit", remaining: paid ? null : 0 };
  const remaining = paid ? null : (left as number);
  /** A failed try doesn't count. Returns what is left after giving it back. */
  const refund = async () => {
    const { error } = await admin.rpc("refund_text_translation", { uid: userId });
    return remaining === null || error ? remaining : remaining + 1;
  };

  // 3) Fixed translation from the admin dashboard: exact text (case/accents/spacing ignored) → their answer.
  const { data: fixed } = await admin.rpc("find_fixed_translation", { p_direction: direction, p_variant: variant, p_text: text });
  const fixedRow = (fixed as { translation: string; notes: { term: string; meaning_tr?: string; meaning_sq?: string }[] }[] | null)?.[0];
  if (fixedRow) {
    const notes = fixedRow.notes
      .map((n) => ({ term: n.term, meaning: (lang === "sq" ? n.meaning_sq : n.meaning_tr) ?? "" }))
      .filter((n) => n.term && n.meaning);
    return { ok: true, translation: fixedRow.translation, notes, remaining };
  }

  // 4) Slang glossary for this text. Matched for every AI request and part of the cache key, so
  //    adding or fixing a glossary word takes effect at once instead of a cached answer winning.
  const glossary = await findGlossaryMatches(text, direction, variant);

  // 5) Cache: same text, same direction/style/reader language/glossary → same answer, no AI call.
  //    Only a hash of the input is stored, never the input itself.
  const hash = createHash("sha256")
    .update([PROMPT_VERSION, direction, variant, lang, glossaryFingerprint(glossary, variant), ...(spoken ? ["spoken"] : []), text].join("|"))
    .digest("hex");
  const { data: cached } = await admin.from("translation_cache").select("output, hits").eq("hash", hash).maybeSingle();
  if (cached) {
    await admin.from("translation_cache").update({ hits: cached.hits + 1, last_hit_at: new Date().toISOString() }).eq("hash", hash);
    try {
      const output = JSON.parse(cached.output) as { translation: string; notes: { term: string; meaning: string }[] };
      return { ok: true, translation: output.translation, notes: output.notes, remaining };
    } catch {
      // corrupt row: fall through to a fresh translation
    }
  }

  // 6) Global spending cap: an attack (or a bug) can never produce a huge bill.
  if (!(await withinAiBudget())) {
    return { ok: false, error: "busy", remaining: await refund() };
  }

  // 7) Translate by meaning, with the slang glossary for any slang in the text.
  try {
    const result = await translateWithAi({ text, direction, variant, uiLang: lang, glossary, spoken });

    await Promise.all([
      admin.rpc("record_ai_spend", {
        input_tokens: result.usage.inputTokens,
        output_tokens: result.usage.outputTokens,
        cost_eur: result.usage.costEur,
      }),
      admin.from("translation_cache").upsert({
        hash,
        source_lang: direction === "tr-sq" ? "tr" : "sq",
        target_dialect: variant === "kosovan" ? "prishtina" : variant,
        output: JSON.stringify({ translation: result.translation, notes: result.notes }),
      }),
    ]);

    return { ok: true, translation: result.translation, notes: result.notes, remaining };
  } catch (error) {
    const remaining = await refund();
    if (error instanceof TranslationRefused) return { ok: false, error: "refused", remaining };
    if (error instanceof TranslationUnavailable) return { ok: false, error: "busy", remaining };
    console.error("translate failed", error instanceof Error ? error.message : error);
    return { ok: false, error: "generic", remaining };
  }
}

const correctionSchema = z.object({
  direction: z.enum(["tr-sq", "sq-tr"]),
  variant: z.enum(ALBANIAN_FORMS).optional(),
  source: z.string().trim().min(1).max(MAX_TRANSLATION_CHARS),
  translation: z.string().trim().min(1).max(4000),
  suggestion: z.string().trim().min(1).max(1000),
});

/**
 * "Wrong translation?" → the moderation queue (`corrections`, status pending), with the source
 * text, the app's output and the user's fix in their own columns, so admins can turn the report
 * into a glossary word or a fixed translation (Admin → Reports).
 */
export async function submitCorrection(raw: z.input<typeof correctionSchema>): Promise<{ ok: boolean }> {
  const parsed = correctionSchema.safeParse(raw);
  if (!parsed.success) return { ok: false };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false };
  if (!(await checkLimit("correctionUser", auth.user.id))) return { ok: false };

  const { direction, source, translation, suggestion } = parsed.data;
  const variant = direction === "tr-sq" ? (parsed.data.variant ?? "kosovan") : "standard";
  const legacy = `[${direction}] ${source}\n→ ${translation}`.slice(0, 1000);
  let { error } = await supabase.from("corrections").insert({
    user_id: auth.user.id,
    // Short summary for older readers (and the "variant_id or free_text" check).
    free_text: `[${direction}] ${source}`.slice(0, 1000),
    direction,
    variant,
    source_text: source,
    output_text: translation,
    suggestion,
    prompt_version: PROMPT_VERSION,
  });
  // Database without migration 20261126120000 yet (no source_text/output_text columns, code 42703 or
  // PGRST204): save the report the old way instead of losing it.
  if (error && (error.code === "42703" || error.code === "PGRST204")) {
    ({ error } = await supabase.from("corrections").insert({ user_id: auth.user.id, free_text: legacy, suggestion }));
  }
  if (error) console.error("correction insert failed", error.message);
  return { ok: !error };
}
