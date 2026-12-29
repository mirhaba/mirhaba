"use server";

import { adminAction, check, int, ok, refreshUiText, str, UserError, type ActionResult } from "@/lib/admin/actions-kit";
import { sendPremiumGrantedEmail } from "@/lib/email/premium-granted";
import { notifyPremiumGranted } from "@/lib/notifications/premium";
import { dateOnly } from "../_ui/time";

const uuid = (value: string) => {
  if (!/^[0-9a-f-]{36}$/.test(value)) throw new UserError("Unknown user.");
  return value;
};

/** Give Premium: one billing period of the plan, or a number of free days. Extends an active one. Tells the person (email, notification). */
export async function grantPremium(_: ActionResult, form: FormData): Promise<ActionResult> {
  const userId = str(form, "user_id");
  return adminAction({ action: "admin.premium.grant", target: userId }, async ({ db }) => {
    const plan = str(form, "plan");
    if (!["monthly", "yearly"].includes(plan)) throw new UserError("Pick a plan.");
    const days = str(form, "length") === "days" ? int(form, "days") : null;
    if (days !== null && (days < 1 || days > 3660)) throw new UserError("Days must be between 1 and 3660.");
    const until = check(await db.rpc("activate_subscription", { uid: uuid(userId), plan, ref: null, days })) as unknown as string;
    const given = `Premium until ${dateOnly(until)}`;
    const earlyGift = form.get("early_gift") === "on";
    // Premium is already active here: a failed message must not look like a failed grant (a retry would add the time twice).
    await notifyPremiumGranted(db, userId, until, { gift: earlyGift }).catch((error) =>
      console.error("premium notification failed", error instanceof Error ? error.message : error),
    );
    try {
      return ok(`${given}. Email sent to ${await sendPremiumGrantedEmail(db, userId, until, { earlyGift })}.`);
    } catch (error) {
      console.error("premium email failed", error);
      return ok(`${given}, but the email was not sent: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  });
}

/**
 * New accounts are told "Premium is a gift, on its way" (sign-up, welcome screen, dashboard, prices, pop-up), or not.
 * Whoever joined while it was on keeps the promise.
 */
export async function setEarlyPremium(_: ActionResult, form: FormData): Promise<ActionResult> {
  const on = str(form, "on") === "1";
  return adminAction({ action: `settings.early_premium.${on ? "on" : "off"}` }, async ({ db }) => {
    // Only a real change: the time of the last one decides who was promised it.
    check(await db.from("site_settings").update({ value: on }).eq("key", "early_premium").neq("value", JSON.stringify(on)));
    refreshUiText();
    return ok(on ? "New accounts are promised Premium" : "New accounts aren't promised Premium any more");
  });
}

/** Make someone a moderator (reviews "Wrong translation?" reports, nothing else) or take that back. */
export async function setModerator(_: ActionResult, form: FormData): Promise<ActionResult> {
  const userId = str(form, "user_id");
  const role = str(form, "role") === "moderator" ? "moderator" : "user";
  return adminAction({ action: `admin.role.${role}`, target: userId }, async ({ db }) => {
    // The database role "admin" is given by hand only (SQL), so it is never changed from here.
    const changed = check(await db.from("profiles").update({ role }).eq("id", uuid(userId)).neq("role", "admin").select("id"));
    if (!changed.length) throw new UserError("Not changed: this account doesn't exist any more, or it has the database role “admin”.");
    return ok(role === "moderator" ? "Moderator now" : "No longer a moderator");
  });
}

/** End Premium now (e.g. refund or mistake). Payments, once live, are refunded separately at the bank. */
export async function endPremium(_: ActionResult, form: FormData): Promise<ActionResult> {
  const userId = str(form, "user_id");
  return adminAction({ action: "admin.premium.end", target: userId }, async ({ db }) => {
    check(
      await db
        .from("subscriptions")
        .update({ status: "canceled", current_period_end: new Date().toISOString(), cancel_at_period_end: false })
        .eq("user_id", uuid(userId))
        .eq("status", "active"),
    );
    return ok("Premium ended");
  });
}
