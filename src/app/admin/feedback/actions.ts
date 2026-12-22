"use server";

import { adminAction, check, ok, str, UserError, type ActionResult } from "@/lib/admin/actions-kit";

const ID = /^[0-9a-f-]{36}$/;

/** Mark a message as done, or move it back to new. */
export async function setFeedbackStatus(_: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id");
  const status = str(form, "status");
  return adminAction({ action: `feedback.${status}`, target: id }, async ({ db }) => {
    if (!ID.test(id) || !["new", "done"].includes(status)) throw new UserError("Unknown message.");
    check(await db.from("feedback").update({ status }).eq("id", id));
    return ok(status === "done" ? "Marked as done" : "Moved back to new");
  });
}

/** Delete a message for good: spam, or someone asked for theirs to be removed. */
export async function deleteFeedback(_: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id");
  return adminAction({ action: "feedback.delete", target: id }, async ({ db }) => {
    if (!ID.test(id)) throw new UserError("Unknown message.");
    check(await db.from("feedback").delete().eq("id", id));
    return ok("Deleted");
  });
}
