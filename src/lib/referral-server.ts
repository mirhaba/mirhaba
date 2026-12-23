import "server-only";
import { cookies } from "next/headers";
import { after } from "next/server";
import { sendFriendJoinedEmail } from "@/lib/email/friend-joined";
import { checkLimit, clientIp } from "@/lib/rate-limit";
import { claimOutcome, inviteState, REFERRAL_COOKIE, type ClaimOutcome, type InviteState } from "@/lib/referral";
import { createAdminClient } from "@/lib/supabase/admin";
import { within } from "@/lib/supabase/outage";
import type { createClient } from "@/lib/supabase/server";

const reason = (error: unknown) => (error instanceof Error ? error.message : error);

/** Checks an invite link before anything is promised. Never throws and never waits long: opening a link must work. */
export async function checkInvite(code: string): Promise<InviteState> {
  try {
    const db = createAdminClient(); // the visitor is signed out, and codes are private
    const ip = await clientIp();
    return await within(
      inviteState(code, {
        allowed: () => checkLimit("referralCheckIp", ip),
        owner: (c) => db.from("referral_codes").select("user_id").eq("code", c).maybeSingle(),
        invited: (id) => db.from("referrals").select("referred_id", { count: "exact", head: true }).eq("referrer_id", id),
      }),
    );
  } catch (error) {
    console.error("invite check failed", reason(error));
    return "unknown";
  }
}

/**
 * Redeems the invite code in the cookie, if there is one: 7 days of Premium for both (SQL checks: new account,
 * not self, once, inviter cap). True when that happened now. The cookie only goes after a definite yes or no, so
 * the dashboard can try again. Never throws: an invite must not break what the person was doing.
 * Only for server actions (cookies are read-only while a page renders).
 */
export async function claimInvite(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<boolean> {
  const jar = await cookies();
  const code = jar.get(REFERRAL_COOKIE)?.value;
  if (code === undefined) return false;

  let outcome: ClaimOutcome = "later";
  try {
    outcome = await claimOutcome(code, {
      allowed: () => checkLimit("referralUser", userId),
      claim: (c) => supabase.rpc("claim_referral", { p_code: c }),
    });
  } catch (error) {
    console.error("invite claim failed", reason(error));
  }
  if (outcome !== "later") jar.delete(REFERRAL_COOKIE);
  if (outcome === "rewarded") {
    // After the answer, so the new member doesn't wait for it. The reward stays, whatever happens to the email.
    after(() => sendFriendJoinedEmail(createAdminClient(), userId).catch((error) => console.error("friend-joined email failed", reason(error))));
  }
  return outcome === "rewarded";
}
