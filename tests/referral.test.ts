// npm test: invite links. A reward is never lost to an error, and nothing is promised that can't be kept.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { claimOutcome, inviteState, isReferralCode, MAX_REWARDED_INVITES, REFERRAL_DAYS } from "../src/lib/referral.ts";

const CODE = "ABCD2345";
const yes = async () => true;
const no = async () => false;
const failed = { data: null, count: null, error: { message: "connection lost" } };
const never = async (): Promise<never> => assert.fail("must not be asked");

test("codes are 8 characters from the invite alphabet", () => {
  assert.ok(isReferralCode(CODE));
  for (const bad of ["", "abcd2345", "ABCD234", "ABCD23456", "ABCD0123", "ABCD 345", "../ADMIN"]) assert.ok(!isReferralCode(bad), bad);
});

test("claim: only true and false are definite answers", async () => {
  const claim = (data: unknown) => claimOutcome(CODE, { allowed: yes, claim: async () => ({ data, error: null }) });
  assert.equal(await claim(true), "rewarded");
  assert.equal(await claim(false), "refused");
  assert.equal(await claim(null), "later");
});

test("claim: a rate limit keeps the code, and doesn't ask the database", async () => {
  assert.equal(await claimOutcome(CODE, { allowed: no, claim: never }), "later");
});

test("claim: an error is thrown, never taken for a no", async () => {
  await assert.rejects(claimOutcome(CODE, { allowed: yes, claim: async () => failed }), /connection lost/);
  await assert.rejects(claimOutcome(CODE, { allowed: yes, claim: () => Promise.reject(new Error("timeout")) }), /timeout/);
});

test("claim: a damaged cookie is refused for good", async () => {
  assert.equal(await claimOutcome("nonsense", { allowed: never, claim: never }), "refused");
});

const owner = async () => ({ data: { user_id: "u1" }, error: null });
const invited = (count: number) => async () => ({ count, error: null });

test("link: promised only while the inviter can still be rewarded", async () => {
  assert.equal(await inviteState(CODE, { allowed: yes, owner, invited: invited(0) }), "open");
  assert.equal(await inviteState(CODE, { allowed: yes, owner, invited: invited(MAX_REWARDED_INVITES - 1) }), "open");
  assert.equal(await inviteState(CODE, { allowed: yes, owner, invited: invited(MAX_REWARDED_INVITES) }), "closed");
});

test("link: an unknown or impossible code is closed", async () => {
  assert.equal(await inviteState(CODE, { allowed: yes, owner: async () => ({ data: null, error: null }), invited: never }), "closed");
  assert.equal(await inviteState("nope", { allowed: never, owner: never, invited: never }), "closed");
});

test("link: too many tries learn nothing about the code", async () => {
  assert.equal(await inviteState(CODE, { allowed: no, owner: never, invited: never }), "unknown");
});

test("link: a failed check is an error, not an unknown code", async () => {
  await assert.rejects(inviteState(CODE, { allowed: yes, owner: async () => failed, invited: never }), /connection lost/);
  await assert.rejects(inviteState(CODE, { allowed: yes, owner, invited: async () => failed }), /connection lost/);
});

test("the numbers are the same as in the database function", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261125120000_engagement.sql", import.meta.url), "utf8");
  const claim = sql.slice(sql.indexOf("function public.claim_referral"));
  assert.match(claim, new RegExp(`>= ${MAX_REWARDED_INVITES} then`));
  assert.match(claim, new RegExp(`null,\\s+${REFERRAL_DAYS}\\);`));
});
