"use server";

import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { categoryIcons } from "@/components/icons";
import { slugs } from "@/lib/content/model";
import { ALBANIAN_FORMS, type AlbanianForm } from "@/lib/preferences-schema";
import { normalizeForAudio } from "@/lib/audio-key";
import { MAX_RECORDING_BYTES, plainType, RECORDING_TYPES } from "@/lib/speech/recording";
import { recordingPath } from "@/lib/admin/audio";
import { placeInList, positionOf, requireImported } from "@/lib/admin/data";
import {
  adminAction,
  check,
  checkSaved,
  jsonList,
  ok,
  refreshContent,
  required,
  slugOf,
  str,
  UserError,
  type ActionResult,
} from "@/lib/admin/actions-kit";

// ---------------------------------------------------------------- Categories

export async function saveCategory(_: ActionResult, form: FormData): Promise<ActionResult> {
  const isNew = !str(form, "original");
  const slug = isNew ? slugOf(form, "slug") : str(form, "original");
  let created = false;
  const result = await adminAction({ action: isNew ? "content.category.create" : "content.category.update", target: slug }, async ({ db }) => {
    const icon = str(form, "icon");
    if (!categoryIcons[icon]) throw new UserError("Pick an icon from the list.");
    const row = {
      name_tr: required(form, "name_tr", "Turkish name", 60),
      name_sq: required(form, "name_sq", "Albanian name", 60),
      icon,
      basic_pack: form.get("basic") === "on",
    };
    if (isNew) {
      // "/admin/quick-talk/replies" is the page with the reply buttons.
      if (slug === "replies") throw new UserError('"replies" is taken by the admin itself. Pick another slug.');
      await requireImported("phrase_categories");
      check(await db.from("phrase_categories").insert({ slug, ...row }));
      created = true;
    } else {
      checkSaved(await db.from("phrase_categories").update(row).eq("slug", slug).select("slug"));
    }
    await placeInList(db, "phrase_categories", slug, positionOf(form));
    refreshContent();
    return ok(isNew ? "Category created" : "Saved");
  });
  if (created) redirect(`/admin/quick-talk/${slug}`);
  return result;
}

export async function deleteCategory(_: ActionResult, form: FormData): Promise<ActionResult> {
  const slug = str(form, "slug");
  let deleted = false;
  const result = await adminAction({ action: "content.category.delete", target: slug }, async ({ db }) => {
    const cat = check(await db.from("phrase_categories").select("id, phrases(count)").eq("slug", slug).single()) as unknown as {
      id: string;
      phrases: { count: number }[];
    };
    if ((cat.phrases[0]?.count ?? 0) > 0) throw new UserError("Delete or move its phrases first.");
    check(await db.from("phrase_categories").delete().eq("id", cat.id));
    refreshContent();
    deleted = true;
  });
  if (deleted) redirect("/admin/quick-talk");
  return result;
}

// ---------------------------------------------------------------- Phrases

/** How the database calls the three kinds of Albanian. */
const DIALECT = { standard: "standard", gheg: "gheg", kosovan: "prishtina" } as const;

/** The Gheg or Prishtina text from a form: empty when left out or the same as the standard text. */
function otherText(form: FormData, field: "sq_kosovo" | "sq_gheg", standard: string, max: number): string {
  const text = str(form, field);
  if (text.length > max) throw new UserError(`${field === "sq_gheg" ? "Gheg" : "Prishtina"}: at most ${max} characters.`);
  return text === standard ? "" : text;
}

export async function savePhrase(_: ActionResult, form: FormData): Promise<ActionResult> {
  const original = str(form, "original"); // phrase id, empty for a new one
  const id = original || `p${randomBytes(4).toString("hex")}`;
  const category = str(form, "category");
  let createdIn = "";
  const result = await adminAction({ action: original ? "content.phrase.update" : "content.phrase.create", target: slugs.phrase(id) }, async ({ db }) => {
    const tr = required(form, "tr", "Turkish text", 500);
    const sq = required(form, "sq", "Standard Albanian text", 500);
    const kosovar = otherText(form, "sq_kosovo", sq, 500);
    const gheg = otherText(form, "sq_gheg", sq, 500);
    const slots = jsonList<{ tr?: string; sq?: string; sqKosovo?: string; sqGheg?: string }>(form, "slots")
      .map((s) => ({ tr: (s.tr ?? "").trim(), sq: (s.sq ?? "").trim(), sqKosovo: (s.sqKosovo ?? "").trim(), sqGheg: (s.sqGheg ?? "").trim() }))
      .filter((s) => s.tr || s.sq || s.sqKosovo || s.sqGheg)
      .map(({ sqKosovo, sqGheg, ...s }) => ({
        ...s,
        ...(sqKosovo && sqKosovo !== s.sq ? { sqKosovo } : {}),
        ...(sqGheg && sqGheg !== s.sq ? { sqGheg } : {}),
      }));
    if (slots.some((s) => !s.tr || !s.sq)) throw new UserError("Every fill-in option needs both Turkish and standard Albanian.");
    const texts = [tr, sq, kosovar, gheg].filter(Boolean);
    if (slots.length && !texts.every((t) => t.includes("{slot}"))) {
      throw new UserError('With fill-in options, every text must contain "{slot}" where the option goes.');
    }
    if (!slots.length && texts.some((t) => t.includes("{slot}"))) {
      throw new UserError('The text contains "{slot}", but there are no fill-in options. Add at least one, or take "{slot}" out.');
    }
    const audio = str(form, "audio");
    // Without a Gheg or Prishtina text there is no place for its recording (it said a text that is gone now).
    const audioKosovar = kosovar ? str(form, "audio_kosovo") : "";
    const audioGheg = gheg ? str(form, "audio_gheg") : "";
    if ([audio, audioKosovar, audioGheg].some((path) => path && !audioPathAllowed(path))) {
      throw new UserError("Audio must be a path like /audio/g1.mp3 or an https:// link.");
    }

    const group = check(await db.from("phrase_categories").select("id").eq("slug", category).maybeSingle());
    if (!group) throw new UserError("Not saved: this category isn't in the database. Import the starter content first.");
    const before = original
      ? check(await db.from("expressions").select("variants(lang, dialect, text, audio_path)").eq("slug", slugs.phrase(id)).maybeSingle())
      : null;
    if (original && !before) throw new UserError("Not saved: this phrase was deleted meanwhile.");
    // A recording says the text it was made for. If only the text changes, "Listen" would say the old one.
    const saysOldText = (dialect: (typeof DIALECT)[AlbanianForm], path: string, text: string) => {
      const said = before?.variants.find((v) => v.lang === "sq" && v.dialect === dialect);
      return !!path && said?.audio_path === path && normalizeForAudio(said.text) !== normalizeForAudio(text);
    };
    const oldRecording = saysOldText("standard", audio, sq) || saysOldText("prishtina", audioKosovar, kosovar) || saysOldText("gheg", audioGheg, gheg);

    check(
      await db.rpc("admin_save_phrase", {
        p_slug: slugs.phrase(id),
        p_category_slug: category,
        p_tr: tr,
        p_sq: sq,
        p_slots: slots.length ? slots : null,
        p_reply_slugs: form.getAll("replies").map((r) => slugs.reply(String(r))),
        p_audio: audio || null,
        p_sort_order: 0, // placed right below
        p_sq_kosovo: kosovar || null,
        p_audio_kosovo: audioKosovar || null,
        p_sq_gheg: gheg || null,
        p_audio_gheg: audioGheg || null,
      }),
    );
    const moved = !!original && category !== str(form, "original_category"); // the position was meant for the old list
    await placeInList(db, "phrases", slugs.phrase(id), moved ? null : positionOf(form), { column: "category_id", value: group.id });
    refreshContent();
    // New phrase, or moved to another category: go to the list it's in now.
    if (!original || moved) createdIn = category;
    return ok(oldRecording ? "Saved. The recording still says the old Albanian text: record it again, or remove it." : "Saved");
  });
  if (createdIn) redirect(`/admin/quick-talk/${createdIn}`);
  return result;
}

export async function deletePhrase(_: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id");
  const category = str(form, "category");
  let deleted = false;
  const result = await adminAction({ action: "content.phrase.delete", target: slugs.phrase(id) }, async ({ db }) => {
    // Removes it from everyone's synced favourites too (cascade).
    check(await db.from("phrases").delete().eq("slug", slugs.phrase(id)));
    check(await db.from("expressions").delete().eq("slug", slugs.phrase(id)));
    refreshContent();
    deleted = true;
  });
  if (deleted) redirect(`/admin/quick-talk/${category}`);
  return result;
}

// ---------------------------------------------------------------- Reply buttons

export async function saveReply(_: ActionResult, form: FormData): Promise<ActionResult> {
  const original = str(form, "original");
  const id = original || slugOf(form, "id", "Id");
  return adminAction({ action: original ? "content.reply.update" : "content.reply.create", target: slugs.reply(id) }, async ({ db }) => {
    if (!original) {
      const exists = check(await db.from("expressions").select("slug").eq("slug", slugs.reply(id)).maybeSingle());
      if (exists) throw new UserError("A reply with this id already exists.");
    }
    const sq = required(form, "sq", "Standard Albanian", 120);
    check(
      await db.rpc("admin_upsert_expression", {
        p_slug: slugs.reply(id),
        p_category: "reply",
        p_tr: required(form, "tr", "Turkish", 120),
        p_sq: sq,
        p_sq_kosovo: otherText(form, "sq_kosovo", sq, 120) || null,
        p_sq_gheg: otherText(form, "sq_gheg", sq, 120) || null,
      }),
    );
    refreshContent();
    return ok(original ? "Saved" : "Reply added");
  });
}

export async function deleteReply(_: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id");
  return adminAction({ action: "content.reply.delete", target: slugs.reply(id) }, async ({ db }) => {
    const expr = check(await db.from("expressions").select("id").eq("slug", slugs.reply(id)).single());
    check(await db.from("reply_buttons").delete().eq("expression_id", expr.id));
    check(await db.from("expressions").delete().eq("id", expr.id));
    refreshContent();
    return ok("Deleted");
  });
}

// ---------------------------------------------------------------- Recorded audio

/** Public paths, https links, and the local Supabase (http) while developing. */
function audioPathAllowed(audio: string) {
  if (/^(\/|https:\/\/)/.test(audio)) return true;
  return process.env.NODE_ENV !== "production" && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(audio);
}

export type AudioUploadResult = { ok: boolean; message: string; url?: string };

/**
 * Saves a native-speaker recording of a phrase (Admin → phrase → Record): uploads it to the
 * public "audio" bucket and sets it as the audio of the phrase's standard, Gheg or Prishtina text, which the app
 * plays before the generated voice. Called from the recorder, not a form, so it returns the new URL too.
 */
export async function uploadPhraseAudio(form: FormData): Promise<AudioUploadResult> {
  const id = str(form, "id");
  const file = form.get("file");
  const dialect = DIALECT[ALBANIAN_FORMS.find((f) => f === str(form, "form")) ?? "standard"];
  let url = "";
  const result = await adminAction({ action: "content.phrase.audio", target: slugs.phrase(id) }, async ({ db }) => {
    if (!/^[a-z0-9-]{1,80}$/i.test(id)) throw new UserError("Unknown phrase.");
    if (!(file instanceof File) || file.size === 0) throw new UserError("The recording is empty. Try again.");
    if (file.size > MAX_RECORDING_BYTES) throw new UserError("The recording is too long. Keep it to a few seconds.");
    const type = plainType(file.type);
    const ext = RECORDING_TYPES[type];
    if (!ext) throw new UserError(`This browser recorded "${file.type || "unknown"}", which can't be saved. Try Chrome or Safari.`);

    const expression = check(await db.from("expressions").select("id, variants(lang, dialect, text)").eq("slug", slugs.phrase(id)).single());
    const said = expression.variants.find((v) => v.lang === "sq" && v.dialect === dialect)?.text;
    if (!said) throw new UserError("This text isn't saved yet. Save the phrase first, then record it.");
    // A new name each time, so phones never keep playing an old cached recording.
    const path = recordingPath(id, said, ext);
    const upload = await db.storage.from("audio").upload(path, file, { contentType: type, cacheControl: "31536000", upsert: false });
    if (upload.error) throw new Error(`Upload failed: ${upload.error.message}`);
    url = db.storage.from("audio").getPublicUrl(path).data.publicUrl;

    check(await db.from("variants").update({ audio_path: url }).eq("expression_id", expression.id).eq("lang", "sq").eq("dialect", dialect).select("id"));
    refreshContent();
    return ok("Recording saved");
  });
  return { ...(result ?? { ok: false, message: "Something went wrong." }), ...(result?.ok ? { url } : {}) };
}
