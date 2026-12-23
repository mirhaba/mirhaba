"use server";

import { hasLocale } from "@/i18n/config";
import { withinAiBudget } from "@/lib/ai-budget";
import { getEntitlement } from "@/lib/billing/entitlement";
import { requireMember } from "@/lib/member";
import { checkLimit, checkLimits, clientIp } from "@/lib/rate-limit";
import { MAX_RECORDING_BYTES, plainType, RECORDING_TYPES } from "@/lib/speech/recording";
import { speechConfigured, SpeechUnavailable, transcribe } from "@/lib/speech/transcribe";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TranslateError } from "../actions";

export type HeardResult = { ok: true; /** "" = nothing understandable was said. */ text: string } | { ok: false; error: TranslateError };

/**
 * Turns a short recording into text, for phones that can't do it themselves. The text goes back to the phone,
 * which shows it and then translates it like any other text (that is what counts against the daily quota).
 */
export async function hear(form: FormData): Promise<HeardResult> {
  const lang = String(form.get("lang") ?? "");
  const audio = form.get("audio");
  if (!hasLocale(lang) || !(audio instanceof File) || !audio.size || audio.size > MAX_RECORDING_BYTES || !RECORDING_TYPES[plainType(audio.type)]) {
    return { ok: false, error: "generic" };
  }

  const { userId, error } = await requireMember();
  if (error) return { ok: false, error };
  if (!(await checkLimits([["speechUser", userId], ["speechIp", await clientIp()]]))) return { ok: false, error: "slowDown" };
  const { premium } = await getEntitlement();
  if (!(await checkLimit(premium ? "speechDayPremium" : "speechDayFree", userId))) return { ok: false, error: "limit" };
  if (!speechConfigured() || !(await withinAiBudget())) return { ok: false, error: "busy" };

  try {
    const { text, costEur } = await transcribe(audio, lang);
    if (costEur) await createAdminClient().rpc("record_ai_spend", { input_tokens: 0, output_tokens: 0, cost_eur: costEur });
    return { ok: true, text };
  } catch (error) {
    // The reason only: never what was said.
    console.error("speech to text failed", error instanceof Error ? error.message : error);
    return { ok: false, error: error instanceof SpeechUnavailable ? "busy" : "generic" };
  }
}
