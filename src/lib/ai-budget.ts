import "server-only";
import { serverEnv } from "@/lib/server-env";
import { createAdminClient } from "@/lib/supabase/admin";

/** AI_DAILY_SPEND_CAP_EUR: what all AI calls together may cost per day (UTC). */
export const DAILY_CAP_EUR = Number(serverEnv("AI_DAILY_SPEND_CAP_EUR") ?? 5) || 5;

/** False once today's cap is reached: an attack (or a bug) can never produce a huge bill. */
export async function withinAiBudget(): Promise<boolean> {
  const { data } = await createAdminClient().rpc("ai_budget_available", { cap_eur: DAILY_CAP_EUR });
  return data === true;
}
