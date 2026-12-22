// Beta feedback: the parts shared by the form, the server action, the admin page and tests.
// Plain values and functions only (no Next.js or Node imports), so `npm test` can load it.

/** What a message can be about. The same ids are used in the database, in `?about=` links and in messages/*.json. */
export const FEEDBACK_TOPICS = ["general", "quickTalk", "translate", "learn", "dictionary"] as const;
export type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number];

/** The features that carry the Beta label. */
export type BetaFeature = Exclude<FeedbackTopic, "general">;

/** Languages the person speaks; "both" = Turkish and Albanian, the people whose corrections help most. */
export type Speaks = "tr" | "sq" | "both";

/** The same limits as the checks on the `feedback` table. */
export const MAX_FEEDBACK_CHARS = 2000;
export const MAX_FEEDBACK_ITEM_CHARS = 500;
export const FEEDBACK_ITEM_ID = /^(phrase|word):[a-z0-9-]{1,80}$/;

export function isFeedbackTopic(value: unknown): value is FeedbackTopic {
  return (FEEDBACK_TOPICS as readonly unknown[]).includes(value);
}

export function speaksOf(languages: { tr: boolean; sq: boolean }): Speaks | null {
  if (languages.tr && languages.sq) return "both";
  return languages.tr ? "tr" : languages.sq ? "sq" : null;
}

/** The feedback page, optionally opened on one feature. */
export function feedbackPath(lang: "tr" | "sq", about?: FeedbackTopic): string {
  return `/${lang}/feedback${about ? `?about=${about}` : ""}`;
}

/** Chrome on Windows ignores mailto: links of 2,048 characters or more. */
const MAX_MAILTO_CHARS = 2000;

/**
 * "Send it by email instead", offered when saving fails, so nobody loses what they wrote.
 * A very long message is cut (with "…") so the link still opens; the form keeps the whole text.
 */
export function feedbackMailto(to: string, subject: string, message: string): string {
  const start = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=`;
  const ellipsis = encodeURIComponent("…");
  // Half of a broken emoji (a lone surrogate, e.g. from a bad paste) would make encodeURIComponent throw.
  const clean = message.replace(/[\uD800-\uDFFF]/gu, "\uFFFD").replace(/\r?\n/g, "\r\n"); // mail links want CRLF
  let body = "";
  for (const char of clean) {
    const next = encodeURIComponent(char);
    if (start.length + body.length + next.length + ellipsis.length > MAX_MAILTO_CHARS) return start + body + ellipsis;
    body += next;
  }
  return start + body;
}
