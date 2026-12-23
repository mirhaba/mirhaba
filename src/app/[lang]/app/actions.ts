"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { defaultLocale, hasLocale, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { checkLimit } from "@/lib/rate-limit";
import { passwordProblem, type PasswordProblem } from "@/lib/password";
import { TERMS_VERSION } from "@/lib/consent";
import { MAX_REWARDED_INVITES } from "@/lib/referral";
import { claimInvite } from "@/lib/referral-server";

type Result = { ok: true } | { ok: false };

const langSchema = z.custom<Locale>((v) => typeof v === "string" && hasLocale(v));

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect(`/${defaultLocale}/login`);
  return { supabase, user: data.user };
}

/**
 * First-login consent: 16+ and terms/privacy (required), marketing (optional).
 * A new account that arrived through an invite link is rewarded here (`invited: true`).
 */
export async function acceptConsent(input: { accepted: boolean; marketing: boolean }): Promise<Result | { ok: true; invited: boolean }> {
  const parsed = z.object({ accepted: z.literal(true), marketing: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false };
  const { supabase, user } = await requireUser();

  const rows = (["terms", "privacy", "age_16"] as const).map((type) => ({
    user_id: user.id,
    type,
    version: TERMS_VERSION,
    granted: true,
  }));
  rows.push({ user_id: user.id, type: "marketing" as never, version: TERMS_VERSION, granted: parsed.data.marketing });

  const { error: consentError } = await supabase.from("consents").insert(rows);
  if (consentError) return { ok: false };

  const { error } = await supabase
    .from("profiles")
    .update({ age_confirmed_at: new Date().toISOString(), marketing_opt_in: parsed.data.marketing })
    .eq("id", user.id);
  if (error) return { ok: false };

  // Invite link: if this doesn't get an answer, the dashboard tries again (retryInvite).
  return { ok: true, invited: await claimInvite(supabase, user.id) };
}

/** The dashboard found an invite code that is still waiting (the claim at the consent step got no answer): try again. */
export async function retryInvite(): Promise<{ rewarded: boolean }> {
  const { supabase, user } = await requireUser();
  return { rewarded: await claimInvite(supabase, user.id) };
}

export type InviteInfo = { ok: true; code: string; invited: number; max: number } | { ok: false };

/** The signed-in person's invite code (made on first use) and how many friends joined with it. */
export async function getInviteInfo(): Promise<InviteInfo> {
  const { supabase, user } = await requireUser();
  if (!(await checkLimit("inviteInfoUser", user.id))) return { ok: false };
  const [{ data: code, error }, { count }] = await Promise.all([
    supabase.rpc("my_referral_code"),
    supabase.from("referrals").select("referred_id", { count: "exact", head: true }).eq("referrer_id", user.id),
  ]);
  if (error || typeof code !== "string") return { ok: false };
  return { ok: true, code, invited: count ?? 0, max: MAX_REWARDED_INVITES };
}

export async function setMarketing(enabled: boolean): Promise<Result> {
  if (typeof enabled !== "boolean") return { ok: false };
  const { supabase, user } = await requireUser();
  const [{ error: a }, { error: b }] = await Promise.all([
    supabase.from("profiles").update({ marketing_opt_in: enabled }).eq("id", user.id),
    supabase.from("consents").insert({ user_id: user.id, type: "marketing", version: TERMS_VERSION, granted: enabled }),
  ]);
  return a || b ? { ok: false } : { ok: true };
}

/** Saves the interface language on the profile and in the cookie, then reloads in that language. */
export async function setLanguage(input: string): Promise<Result> {
  const lang = langSchema.safeParse(input);
  if (!lang.success) return { ok: false };
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("profiles").update({ ui_lang: lang.data }).eq("id", user.id);
  if (error) return { ok: false };
  (await cookies()).set(LOCALE_COOKIE, lang.data, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  redirect(`/${lang.data}/app`);
}

/**
 * "local" = this device, "global" = every device (revokes all refresh tokens and ends the reminders sent to
 * them). The browser then loads the start page anew, so nothing personal stays in the open tab.
 */
export async function signOut(input: { everywhere: boolean }): Promise<Result> {
  const supabase = await createClient();
  if (input.everywhere) {
    const { data } = await supabase.auth.getUser();
    if (data.user) await supabase.from("push_subscriptions").delete().eq("user_id", data.user.id);
  }
  const { error } = await supabase.auth.signOut({ scope: input.everywhere ? "global" : "local" });
  return error ? { ok: false } : { ok: true };
}

/**
 * GDPR erasure: deletes the auth user (cascades to profile, progress, favourites…) and the address on the
 * Premium waitlist, which has no account of its own. The browser then clears its copy of the data.
 */
export async function deleteAccount(): Promise<Result> {
  const { supabase, user } = await requireUser();
  const waitlist = createAdminClient().from("premium_waitlist");
  const removed = await Promise.all([
    waitlist.delete().eq("user_id", user.id),
    ...(user.email ? [waitlist.delete().eq("email", user.email.toLowerCase())] : []),
  ]);
  for (const { error } of removed) if (error) console.error("account deletion: waitlist", error.message);

  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false };
  // The user no longer exists; clear the session cookies locally.
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  return { ok: true };
}

export type PasswordResult = { ok: true } | { ok: false; error: PasswordProblem | "same" | "reauth" | "tooMany" | "generic" };

/** Set a password (accounts that signed in with email codes) or change it. The session proves who it is. */
export async function setPassword(password: unknown): Promise<PasswordResult> {
  if (typeof password !== "string") return { ok: false, error: "generic" };
  const { supabase, user } = await requireUser();
  const problem = passwordProblem(password, user.email);
  if (problem) return { ok: false, error: problem };
  if (!(await checkLimit("setPasswordUser", user.id))) return { ok: false, error: "tooMany" };

  // password_set: lets the account page say "Change password" from now on.
  const { error } = await supabase.auth.updateUser({ password, data: { password_set: true } });
  if (!error) return { ok: true };
  if (error.code === "same_password") return { ok: false, error: "same" };
  if (error.code === "weak_password") return { ok: false, error: "tooCommon" };
  if (error.code === "reauthentication_needed" || error.code === "reauthentication_not_valid") return { ok: false, error: "reauth" };
  if (error.status === 429) return { ok: false, error: "tooMany" };
  return { ok: false, error: "generic" };
}
