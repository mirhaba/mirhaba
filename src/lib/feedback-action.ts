"use server";

import { z } from "zod";
import { hasLocale, type Locale } from "@/i18n/config";
import { FEEDBACK_ITEM_ID, FEEDBACK_TOPICS, MAX_FEEDBACK_CHARS, MAX_FEEDBACK_ITEM_CHARS } from "@/lib/feedback";
import { checkLimit, clientIp } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

export type FeedbackResult = { ok: true } | { ok: false; error: "empty" | "invalidEmail" | "tooMany" | "failed" };

const inputSchema = z.object({
  lang: z.custom<Locale>((v) => typeof v === "string" && hasLocale(v)),
  topic: z.enum(FEEDBACK_TOPICS),
  speaks: z.enum(["tr", "sq", "both"]).nullable(),
  message: z.string().trim().min(1).max(MAX_FEEDBACK_CHARS),
  /** Optional: only when the person wants a reply. */
  email: z.string().trim().toLowerCase().max(254).pipe(z.union([z.literal(""), z.email()])),
  /** Set for a suggestion about one phrase or dictionary word. */
  item: z
    .object({ id: z.string().regex(FEEDBACK_ITEM_ID), text: z.string().trim().min(1).max(MAX_FEEDBACK_ITEM_CHARS) })
    .nullable(),
});

/**
 * Saves a message for Admin → Feedback. Works without an account, and stores no name, account or IP
 * address. Written with the service role, since no API role may touch `feedback`.
 */
export async function sendFeedback(raw: z.input<typeof inputSchema>): Promise<FeedbackResult> {
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) {
    // Only what the person can fix gets its own message; the form already prevents the rest.
    const { issues } = parsed.error;
    if (issues.some((i) => i.path[0] === "message" && i.code === "too_small")) return { ok: false, error: "empty" };
    return { ok: false, error: issues.some((i) => i.path[0] === "email") ? "invalidEmail" : "failed" };
  }
  if (!(await checkLimit("feedbackIp", await clientIp()))) return { ok: false, error: "tooMany" };

  const { lang, topic, speaks, message, email, item } = parsed.data;
  const { error } = await createAdminClient()
    .from("feedback")
    .insert({ lang, topic, speaks, message, email: email || null, item: item?.id ?? null, item_text: item?.text ?? null });
  if (error) {
    console.error("feedback insert failed", error.message);
    return { ok: false, error: "failed" };
  }
  return { ok: true };
}
