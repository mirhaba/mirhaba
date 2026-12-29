"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { adminAction, check, ok, str, UserError, type ActionResult } from "@/lib/admin/actions-kit";
import { AUDIENCES, BODY_MAX, cleanLink, fromKosovo, KINDS, TITLE_MAX } from "@/lib/notifications/model";
import { sendNotificationPushes } from "@/lib/notifications/send";
import { siteUrl } from "@/lib/site";
import type { createAdminClient } from "@/lib/supabase/admin";
import { dateTime } from "../_ui/time";

type Db = ReturnType<typeof createAdminClient>;
const ID = /^[0-9a-f-]{36}$/;

/** Hands it out now (the number of people is known right away); the phones follow after the answer. */
async function sendNow(db: Db, id: string): Promise<string> {
  check(await db.rpc("deliver_notifications"));
  after(() => sendNotificationPushes(db).catch((e) => console.error("notifications: sending failed", e instanceof Error ? e.message : e)));
  const { count } = await db.from("notification_recipients").select("*", { count: "exact", head: true }).eq("notification_id", id);
  return `Sent to ${count ?? 0} ${count === 1 ? "person" : "people"}`;
}

async function findPerson(db: Db, email: string): Promise<string> {
  if (!email) throw new UserError("Write the email address of the person.");
  const found = check(await db.rpc("admin_find_users", { p_query: email, p_premium_only: false, p_limit: 200 })) as { id: string; email: string }[];
  const person = found.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!person) throw new UserError(`No account with the address ${email}.`);
  return person.id;
}

/** Texts, icon and link: can be changed at any time, also after sending. */
function contentOf(form: FormData, { finished, lang }: { finished: boolean; lang: string }) {
  const kind = str(form, "kind");
  if (!(KINDS as readonly string[]).includes(kind)) throw new UserError("Pick an icon.");
  const texts = { title_tr: str(form, "title_tr"), title_sq: str(form, "title_sq"), body_tr: str(form, "body_tr"), body_sq: str(form, "body_sq") };
  for (const [key, value] of Object.entries(texts)) {
    const isTitle = key.startsWith("title");
    const name = `${key.endsWith("tr") ? "Turkish" : "Albanian"} ${isTitle ? "title" : "text"}`;
    const max = isTitle ? TITLE_MAX : BODY_MAX;
    // Windows line breaks count as one, like in the form's counter.
    if (value.replaceAll("\r\n", "\n").length > max) throw new UserError(`The ${name} is too long (max ${max} characters).`);
    if (!finished) continue;
    if (!value && !(lang && !key.endsWith(lang))) throw new UserError(`The ${name} is missing. Only one language? Choose it under “Language”.`);
    const gap = /\[[^\]]+\]/.exec(value);
    if (gap) throw new UserError(`Fill in ${gap[0]} in the ${name} first.`);
  }
  const link = cleanLink(str(form, "link"), siteUrl);
  if (link === null) throw new UserError("That link doesn't work. Use a page of the site (/learn) or an address that starts with https://");
  return {
    kind,
    title_tr: texts.title_tr,
    title_sq: texts.title_sq,
    body_tr: texts.body_tr.replaceAll("\r\n", "\n"),
    body_sq: texts.body_sq.replaceAll("\r\n", "\n"),
    link: link || null,
  };
}

/** Creates a notification, or changes one. "When" decides: send now, at a time, or keep as a draft. */
export async function saveNotification(_: ActionResult, form: FormData): Promise<ActionResult> {
  const existing = str(form, "id");
  const id = existing || crypto.randomUUID();
  const when = str(form, "when");
  const action = existing ? "notification.update" : when === "now" ? "notification.send" : "notification.create";

  const result = await adminAction({ action, target: id }, async ({ admin, db }) => {
    if (!ID.test(id)) throw new UserError("Unknown notification.");
    const audience = str(form, "audience");
    const sent = existing
      ? check(await db.from("notifications").select("delivered_at, lang, audience").eq("id", id).maybeSingle())
      : null;
    if (existing && !sent) throw new UserError("This notification was deleted meanwhile.");

    if (sent?.delivered_at) {
      const row = { ...contentOf(form, { finished: true, lang: sent.lang ?? "" }), for_newcomers: sent.audience !== "person" && form.get("for_newcomers") === "on" };
      check(await db.from("notifications").update(row).eq("id", id));
      return ok("Saved. Everyone who has it sees the new text.");
    }

    if (!["now", "later", "draft"].includes(when)) throw new UserError("Choose when to send it.");
    if (!(AUDIENCES as readonly string[]).includes(audience)) throw new UserError("Choose who gets it.");
    const lang = audience === "person" ? "" : str(form, "lang");
    if (!["", "tr", "sq"].includes(lang)) throw new UserError("Choose a language.");

    let publishAt: string | null = null;
    if (when === "now") publishAt = new Date().toISOString();
    if (when === "later") {
      publishAt = fromKosovo(str(form, "at"));
      if (!publishAt) throw new UserError("Choose the day and time.");
      if (Date.parse(publishAt) < Date.now()) throw new UserError("That time is already over. Choose a later one, or “Now”.");
    }

    const row = {
      ...contentOf(form, { finished: when !== "draft", lang }),
      audience,
      user_id: audience === "person" ? await findPerson(db, str(form, "email")) : null,
      lang: lang || null,
      for_newcomers: audience !== "person" && form.get("for_newcomers") === "on",
      push: form.get("push") === "on",
      publish_at: publishAt,
    };
    if (existing) {
      // "delivered_at is null": a planned one may have gone out while the form was open.
      const changed = check(await db.from("notifications").update(row).eq("id", id).is("delivered_at", null).select("id"));
      if (!changed.length) throw new UserError("It was sent while you were editing. Reload the page: the text can still be changed.");
    } else {
      check(await db.from("notifications").insert({ id, ...row, created_by: admin.id }));
    }
    if (when === "now") return ok(await sendNow(db, id));
    return ok(publishAt ? `Planned for ${dateTime(publishAt)}` : "Draft saved");
  });

  if (!existing && result?.ok) redirect(`/admin/notifications/${id}`);
  return result;
}

/** Takes it back: it disappears from everyone's list. (What a phone already showed stays there.) */
export async function deleteNotification(_: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id");
  const result = await adminAction({ action: "notification.delete", target: id }, async ({ db }) => {
    if (!ID.test(id)) throw new UserError("Unknown notification.");
    check(await db.from("notifications").delete().eq("id", id));
    return ok("Deleted");
  });
  if (result?.ok) redirect("/admin/notifications");
  return result;
}
