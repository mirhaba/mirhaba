"use server";

import { importNewContent, importStarterContent, type ImportReport } from "@/lib/content/starter";
import { adminAction, ok, refreshContent, type ActionResult } from "@/lib/admin/actions-kit";

const NAMES: Record<keyof ImportReport, string> = {
  sources: "sources",
  replies: "reply buttons",
  categories: "Quick Talk categories",
  phrases: "phrases",
  words: "dictionary words",
  tracks: "lesson tracks",
  units: "units",
  lessons: "lessons",
  lessonItems: "lesson words",
  ghegTexts: "Gheg texts for phrases and words that were already there",
};

function summary(report: ImportReport): string {
  const added = (Object.entries(report) as [keyof ImportReport, number][]).filter(([, n]) => n > 0).map(([k, n]) => `${n} ${NAMES[k]}`);
  return added.length ? `Added: ${added.join(", ")}` : "Nothing to add, everything is already there.";
}

/** Only what was added in December 2026. For a site that is in use. */
export async function importNew(): Promise<ActionResult> {
  return adminAction({ action: "content.import_new" }, async ({ db }) => {
    const report = await importNewContent(db);
    refreshContent();
    return ok(summary(report));
  });
}

export async function importStarter(): Promise<ActionResult> {
  return adminAction({ action: "content.import_starter" }, async ({ db }) => {
    const report = await importStarterContent(db);
    refreshContent();
    return ok(summary(report));
  });
}
