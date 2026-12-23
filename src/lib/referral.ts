// Invite links ("invite a friend, you both get 7 days of Premium"). Shared constants and rules.
// No imports: tested in tests/referral.test.ts.

/** httpOnly cookie holding the invite code from /r/<code> until the claim is answered with yes or no. */
export const REFERRAL_COOKIE = "MIRHABA_REF";
export const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
/** Friends one person can be rewarded for (also enforced in SQL claim_referral). */
export const MAX_REWARDED_INVITES = 10;
export const REFERRAL_DAYS = 7;

export const isReferralCode = (code: string) => /^[A-Z2-9]{8}$/.test(code);

/**
 * What an invite link is worth right now. "unknown" = couldn't be checked (error, or too many tries):
 * the code is kept, because it may well be good, but nothing is promised.
 */
export type InviteState = "open" | "closed" | "unknown";

type Answer<T> = { data?: T | null; count?: number | null; error: { message: string } | null };

/** Does the code exist, and can its owner still be rewarded? */
export async function inviteState(
  code: string,
  ask: {
    allowed: () => Promise<boolean>;
    owner: (code: string) => PromiseLike<Answer<{ user_id: string }>>;
    invited: (userId: string) => PromiseLike<Answer<unknown>>;
  },
): Promise<InviteState> {
  if (!isReferralCode(code)) return "closed";
  if (!(await ask.allowed())) return "unknown";
  const owner = await ask.owner(code);
  if (owner.error) throw new Error(owner.error.message);
  if (!owner.data) return "closed";
  const { count, error } = await ask.invited(owner.data.user_id);
  if (error || typeof count !== "number") throw new Error(error?.message ?? "no count");
  return count < MAX_REWARDED_INVITES ? "open" : "closed";
}

/** "later" = no definite answer (error, or too many tries): keep the code and ask again another time. */
export type ClaimOutcome = "rewarded" | "refused" | "later";

/** Redeems a code with claim_referral, which answers true (both rewarded) or false (never for this account). */
export async function claimOutcome(
  code: string,
  ask: { allowed: () => Promise<boolean>; claim: (code: string) => PromiseLike<Answer<unknown>> },
): Promise<ClaimOutcome> {
  if (!isReferralCode(code)) return "refused";
  if (!(await ask.allowed())) return "later";
  const { data, error } = await ask.claim(code);
  if (error) throw new Error(error.message);
  return data === true ? "rewarded" : data === false ? "refused" : "later";
}
