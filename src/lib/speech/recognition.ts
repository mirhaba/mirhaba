import type { Locale } from "@/i18n/config";

// Minimal typing for the Web Speech API (not in TypeScript's DOM lib everywhere).
export type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

/** The browser's speech recognition, or null. Having it doesn't mean it knows Albanian (Safari doesn't). */
export function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const SPEECH_LANG: Record<Locale, string> = { tr: "tr-TR", sq: "sq-AL" };

/**
 * The words understood so far. Chrome on some Androids repeats what it already had at the start of the next piece
 * ("merhaba", "merhaba nasılsın"): the longer piece then replaces the shorter one instead of being added.
 */
export function joinResults(results: ArrayLike<ArrayLike<{ transcript: string }>>): string {
  let text = "";
  for (const result of Array.from(results)) {
    const piece = (result[0]?.transcript ?? "").replace(/\s+/g, " ").trim();
    if (piece) text = piece.toLowerCase().startsWith(text.toLowerCase()) ? piece : `${text} ${piece}`;
  }
  return text;
}
