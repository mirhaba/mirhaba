"use client";

import { createContext, use, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/dictionaries";

type Texts = {
  error: Messages["error"];
  /** "Write to us" on the error screen. */
  contact: string;
  /** Both languages: the 404 screen adds one line in the other one. */
  notFound: Record<Locale, Messages["notFound"]>;
};

const PageTexts = createContext<Texts | null>(null);

/**
 * The few texts of the error and 404 screens, handed over by the server layout. Those screens are browser
 * code on every page, so importing messages/*.json there made every visitor download all texts twice.
 */
export function PageTextsProvider({ texts, children }: { texts: Texts; children: ReactNode }) {
  return <PageTexts value={texts}>{children}</PageTexts>;
}

export function usePageTexts(): Texts {
  const texts = use(PageTexts);
  if (!texts) throw new Error("usePageTexts needs <PageTextsProvider> (src/app/[lang]/layout.tsx)");
  return texts;
}
