"use server";

import { z } from "zod";
import { hasLocale, type Locale } from "@/i18n/config";
import { checkLimit, clientIp } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type WaitlistResult = { ok: true } | { ok: false; error: "invalid" | "tooMany" | "failed" };

const inputSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  lang: z.custom<Locale>((v) => typeof v === "string" && hasLocale(v)),
});

/**
 * "Tell me when Premium launches": stores the email once (signing up again is fine and changes nothing).
 * Written with the service role, since no API role may touch `premium_waitlist`.
 */
export async function joinWaitlist(raw: z.input<typeof inputSchema>): Promise<WaitlistResult> {
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "invalid" };
  if (!(await checkLimit("waitlistIp", await clientIp()))) return { ok: false, error: "tooMany" };

  const { data: auth } = await (await createClient()).auth.getUser();
  const { error } = await createAdminClient()
    .from("premium_waitlist")
    .upsert(
      { email: parsed.data.email, lang: parsed.data.lang, user_id: auth.user?.id ?? null },
      { onConflict: "email", ignoreDuplicates: true },
    );
  if (error) {
    console.error("waitlist insert failed", error.message);
    return { ok: false, error: "failed" };
  }
  return { ok: true };
}
