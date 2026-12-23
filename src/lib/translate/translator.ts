import "server-only";
import type { Locale } from "@/i18n/config";
import type { SlangEntry } from "@/content/slang";
import { serverEnv } from "@/lib/server-env";
import {
  cloudflare,
  glossaryNote,
  groq,
  targetName,
  translateWithBackup,
  type AlbanianVariant,
  type Direction,
  type Note,
  type Provider,
} from "./engine";

// Prompt, glossary matching and the calls to the providers live in ./engine.ts (shared with the regression run).
export { PROMPT_VERSION, TranslationRefused, TranslationUnavailable } from "./engine";
export type { AlbanianVariant, Direction } from "./engine";

export type TranslationResult = {
  translation: string;
  notes: Note[];
  usage: { inputTokens: number; outputTokens: number; costEur: number };
};

// Per-million-token prices for the default model (USD; used as EUR, which slightly over-counts: the safe side).
// Counted toward the daily spending cap even while a free plan covers them.
const PRICE: Record<Provider["name"], { in: number; out: number }> = {
  groq: { in: 0.15, out: 0.6 },
  cloudflare: { in: 0.35, out: 0.75 },
};

/** Groq first, then Cloudflare (the same model, its own free daily allowance). Only what has its keys set. */
function providers(): Provider[] {
  const groqKey = serverEnv("GROQ_API_KEY");
  const account = serverEnv("CLOUDFLARE_ACCOUNT_ID");
  const token = serverEnv("CLOUDFLARE_AI_TOKEN");
  return [...(groqKey ? [groq(groqKey, serverEnv("TRANSLATION_MODEL"))] : []), ...(account && token ? [cloudflare(account, token)] : [])];
}

function isMock() {
  return process.env.TRANSLATION_MOCK === "1" && process.env.VERCEL_ENV !== "production";
}

export async function translateWithAi(input: {
  text: string;
  direction: Direction;
  variant: AlbanianVariant;
  uiLang: Locale;
  /** Entries matched for this text (`findGlossaryMatches`). Always sent with the request when non-empty. */
  glossary: SlangEntry[];
  spoken?: boolean;
}): Promise<TranslationResult> {
  if (isMock()) {
    // Local development without an API key: TRANSLATION_MOCK=1. Never active on Vercel production.
    await new Promise((r) => setTimeout(r, 600));
    return {
      translation: `[mock → ${targetName(input.direction, input.variant)}] ${input.text}`,
      notes: input.glossary.slice(0, 3).map((g) => glossaryNote(g, input.uiLang)),
      usage: { inputTokens: 0, outputTokens: 0, costEur: 0 },
    };
  }

  // 15 s per try, two tries in all: a person is waiting at a door.
  const result = await translateWithBackup(input, providers(), {
    timeoutMs: 15_000,
    onFailure: (reason) => console.warn("translation provider failed:", reason),
  });
  const price = PRICE[result.provider];
  return {
    translation: result.translation,
    notes: result.notes,
    usage: {
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      costEur: (result.inputTokens * price.in + result.outputTokens * price.out) / 1_000_000,
    },
  };
}
