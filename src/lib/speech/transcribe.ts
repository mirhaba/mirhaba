import "server-only";
import type { Locale } from "@/i18n/config";
import { serverEnv } from "@/lib/server-env";
import { plainType, RECORDING_TYPES } from "./recording";
import { HINTS, meaningfulText, type Segment } from "./whisper-text";

// Speech to text for phones that can't do it themselves: Safari doesn't know Albanian, Firefox and many
// in-app browsers have no speech recognition at all. Whisper on Groq, with the same key as the translations.
// The recording is passed on and forgotten: never stored, never logged.

const ENDPOINT = "https://api.groq.com/openai/v1/audio/transcriptions";
/** The large model on purpose: "whisper-large-v3-turbo" is cheaper but mishears Albanian far more often. */
const MODEL = serverEnv("STT_MODEL") || "whisper-large-v3";
/** Price of the large model (USD, used as EUR: slightly too much, the safe side). Short recordings are billed as 10 seconds. */
const PER_HOUR = 0.111;
const MIN_BILLED_SECONDS = 10;
const TIMEOUT_MS = 20_000;

/** Groq is overloaded, over its limits or unreachable: worth trying again in a moment. */
export class SpeechUnavailable extends Error {}

const isMock = () => process.env.TRANSLATION_MOCK === "1" && process.env.VERCEL_ENV !== "production";

/** Can the server turn recordings into text? Without it, phones that can't do it themselves get the keyboard. */
export const speechConfigured = () => isMock() || !!serverEnv("GROQ_API_KEY");

/** What was said, or "" when nothing understandable was. */
export async function transcribe(audio: File, lang: Locale): Promise<{ text: string; costEur: number }> {
  if (isMock()) {
    await new Promise((r) => setTimeout(r, 400));
    return { text: lang === "tr" ? "Anahtarım kayboldu." : "Sa është qiraja?", costEur: 0 };
  }

  const type = plainType(audio.type);
  const form = new FormData();
  form.set("file", new File([audio], `speech.${RECORDING_TYPES[type]}`, { type }));
  form.set("model", MODEL);
  form.set("language", lang);
  form.set("prompt", HINTS[lang]);
  form.set("temperature", "0");
  form.set("response_format", "verbose_json");

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${serverEnv("GROQ_API_KEY")}` },
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    throw new SpeechUnavailable(error instanceof Error ? error.message : String(error));
  }
  if (!response.ok) {
    const reason = `groq speech ${response.status}: ${(await response.text().catch(() => "")).slice(0, 300)}`;
    throw response.status === 429 || response.status >= 500 ? new SpeechUnavailable(reason) : new Error(reason);
  }

  const result = (await response.json()) as { text?: string; duration?: number; segments?: Segment[] };
  const seconds = Math.max(MIN_BILLED_SECONDS, result.duration ?? 0);
  return { text: meaningfulText(result.text ?? "", lang, result.segments), costEur: (seconds / 3600) * PER_HOUR };
}
