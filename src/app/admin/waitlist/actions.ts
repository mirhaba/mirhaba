"use server";

import { adminAction, check, ok, required, type ActionResult } from "@/lib/admin/actions-kit";

/** Someone asked to be taken off the list. The log says that it happened, not which address: that was the point. */
export async function removeFromWaitlist(_: ActionResult, form: FormData): Promise<ActionResult> {
  return adminAction({ action: "waitlist.remove" }, async ({ db }) => {
    check(await db.from("premium_waitlist").delete().eq("email", required(form, "email", "Email", 254)));
    return ok("Removed");
  });
}
