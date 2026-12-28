// Translation regression run: translates every case in evals/translation/cases.json with the
// app's own prompt, glossary matching and model (src/lib/translate/engine.ts), then scores it.
//
//   npm run eval                      all 116 cases on Cloudflare; writes evals/translation/last-run.json
//   npm run eval -- --only=slang      only cases with this tag or id (comma-separated); writes nothing
//   npm run eval -- --provider=groq   on Groq instead. Its free plan (100 a day) is too small for a full run, and every
//                                     case is taken from what visitors can translate that day
//   npm run eval -- --provider=groq --tpm=30000   pace for a higher Groq limit (default 8000 tokens/min; 0 = no pacing)
//
// Run it after EVERY prompt, model or glossary-format change and commit last-run.json:
// `npm run eval:check` fails while the recorded run doesn't match the current setup.
//
// Cloudflare runs the same model with its own free allowance (10,000 "neurons" a day, renewed at 00:00 UTC). A full run
// needs about two thirds of it; the rest of that day's allowance is what the site has as a backup for Groq.
// Needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_AI_TOKEN, or GROQ_API_KEY for Groq (reads .env.local).
// On Groq, TRANSLATION_MODEL or --model overrides the model, as in the app.
// The glossary is the starter dictionary (src/content/slang.ts), which the database is seeded from.
//
// Exit code 1 when any hard check fails (mustInclude, mustNotInclude, copied Turkish word in Albanian).

import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { slang } from "../src/content/slang.ts";
import {
  cloudflare,
  DEFAULT_MODEL,
  groq,
  matchGlossary,
  promptFingerprint,
  PROMPT_VERSION,
  runTranslation,
  TranslationUnavailable,
} from "../src/lib/translate/engine.ts";
import { checkOutput, chrF, copyWarnings, type CheckFailure, type EvalCase } from "../evals/translation/checks.ts";

const CASES_URL = new URL("../evals/translation/cases.json", import.meta.url);
const LAST_RUN_URL = new URL("../evals/translation/last-run.json", import.meta.url);

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  }),
);

const stop = (message: string): never => {
  console.error(message);
  process.exit(1);
};
const env = (name: string) => process.env[name]?.trim().replace(/^(["'])(.*)\1$/, "$2");
const setting = (name: string) => env(name) || stop(`${name} is not set (put it in .env.local, or export it).`);

const onGroq = args.provider === "groq";
if (!onGroq && args.provider && args.provider !== "cloudflare") stop("--provider must be cloudflare or groq.");
const model = args.model || (onGroq && env("TRANSLATION_MODEL")) || DEFAULT_MODEL;
if (!onGroq && model !== DEFAULT_MODEL) stop(`On Cloudflare only ${DEFAULT_MODEL} is tested. Another model: --provider=groq --model=...`);
const provider = onGroq ? groq(setting("GROQ_API_KEY"), model) : cloudflare(setting("CLOUDFLARE_ACCOUNT_ID"), setting("CLOUDFLARE_AI_TOKEN"));
// Cloudflare has no tokens-per-minute limit to pace for (300 requests a minute).
const tpm = onGroq ? Number(args.tpm ?? (env("GROQ_TPM") || 8000)) : 0;
if (!Number.isFinite(tpm) || tpm < 0) {
  console.error("--tpm / GROQ_TPM must be a number of tokens per minute (0 = no pacing).");
  process.exit(1);
}

const casesRaw = readFileSync(CASES_URL, "utf8");
const allCases = (JSON.parse(casesRaw) as { cases: EvalCase[] }).cases;
const only = args.only?.split(",").filter(Boolean);
const cases = only ? allCases.filter((c) => only.includes(c.id) || c.tags?.some((t) => only.includes(t))) : allCases;
if (!cases.length) {
  console.error(`No cases match --only=${args.only}`);
  process.exit(1);
}

type CaseResult = {
  id: string;
  source: string;
  expected: string;
  output: string;
  glossary: string[];
  chrF: number;
  failures: CheckFailure[];
  warnings: string[];
  error?: string;
};

// ---------------------------------------------------------------- pacing

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Rate-limit waits per case before giving up on it. */
const MAX_WAITS = 5;

let nextStart = 0;

/** Tokens used so far, for the summary. */
const used = { input: 0, output: 0 };

/** How long Groq asks to wait, from its message ("Please try again in 1m2.5s" / "997.5ms"). */
function retryDelayMs(message: string): number {
  const m = /try again in (?:(\d+)h)?(?:(\d+)m(?!s))?(?:([\d.]+)(ms|s))?/.exec(message);
  if (!m) return 0;
  const seconds = m[3] ? Number(m[3]) / (m[4] === "ms" ? 1000 : 1) : 0;
  return (Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + seconds) * 1000;
}

/** One translation, started once the previous ones' tokens have been refilled; waits out 429s. */
async function pacedTranslation(...params: Parameters<typeof runTranslation>) {
  for (let waits = 0; ; waits++) {
    await sleep(Math.max(0, nextStart - Date.now()));
    const startedAt = Date.now();
    try {
      const result = await runTranslation(...params);
      used.input += result.inputTokens;
      used.output += result.outputTokens;
      // Cases run one at a time when paced, so spacing starts by tokens used keeps us under the limit.
      if (tpm) nextStart = startedAt + ((result.inputTokens + result.outputTokens) / (tpm * 0.95)) * 60_000;
      return result;
    } catch (error) {
      if (!(error instanceof TranslationUnavailable) || !error.message.startsWith(`${provider.name} 429`)) throw error;
      if (/per day|\b(?:TPD|RPD)\b|daily free allocation|\b3036\b/i.test(error.message)) {
        // Every remaining case would fail the same way, so the run says nothing about quality.
        console.error(`
Today's allowance at ${provider.name} is used up; stopped without recording a run.${onGroq ? "" : " It renews at 00:00 UTC."}
${error.message}`);
        process.exit(1);
      }
      if (waits >= MAX_WAITS) throw error;
      nextStart = Date.now() + Math.min(60_000, Math.max(retryDelayMs(error.message), 5_000 * (waits + 1)));
    }
  }
}

const concurrency = tpm ? 1 : Math.max(1, Number(args.concurrency) || (onGroq ? 4 : 2));

async function runCase(c: EvalCase): Promise<CaseResult> {
  const glossary = matchGlossary(c.source, slang, { direction: c.direction, variant: c.variant });
  const base = { id: c.id, source: c.source, expected: c.expected, glossary: glossary.map((g) => g.term.text) };
  try {
    const result = await pacedTranslation(
      { text: c.source, direction: c.direction, variant: c.variant, uiLang: c.direction === "tr-sq" ? "tr" : "sq", glossary },
      provider,
      { timeoutMs: 30_000 },
    );
    return {
      ...base,
      output: result.translation,
      chrF: Number(chrF(result.translation, c.expected).toFixed(3)),
      failures: checkOutput(c, result.translation),
      warnings: copyWarnings(c, result.translation),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ...base, output: "", chrF: 0, failures: [], warnings: [], error: message };
  }
}

const results: CaseResult[] = new Array(cases.length);
let next = 0;
await Promise.all(
  Array.from({ length: Math.min(concurrency, cases.length) }, async () => {
    while (next < cases.length) {
      const i = next++;
      results[i] = await runCase(cases[i]);
      const r = results[i];
      const mark = r.error ? "ERR " : r.failures.length ? "FAIL" : "ok  ";
      console.log(`${mark} ${r.id}  ${r.source}  →  ${r.output || r.error}`);
    }
  }),
);

const failed = results.filter((r) => r.failures.length || r.error);
const avgChrF = results.reduce((sum, r) => sum + r.chrF, 0) / results.length;

console.log(`\n${results.length - failed.length}/${results.length} passed · average chrF ${avgChrF.toFixed(3)} · ${model} on ${provider.name} · ${PROMPT_VERSION}`);
// Cloudflare's price list for this model: neurons per million tokens.
const neurons = Math.round((used.input * 31_818 + used.output * 68_182) / 1_000_000);
console.log(`Used ${used.input} + ${used.output} tokens${onGroq ? "" : `, about ${neurons} of Cloudflare's 10,000 free neurons a day`}`);
for (const r of failed) {
  console.log(`\n✗ ${r.id}: ${r.source}\n  got:      ${r.output || "(no output)"}\n  expected: ${r.expected}`);
  if (r.error) console.log(`  error: ${r.error}`);
  for (const f of r.failures) console.log(`  ${f.check}: ${f.detail}`);
}
const warned = results.filter((r) => r.warnings.length);
if (warned.length) {
  console.log("\nCheck by hand (Albanian word kept in Turkish; often a real loanword):");
  for (const r of warned) console.log(`  ${r.id}: ${r.warnings.join(", ")}`);
}
const low = results.filter((r) => !r.error && r.chrF < 0.25);
if (low.length) {
  console.log("\nFar from the expected translation (may still be right; worth a look):");
  for (const r of low) console.log(`  ${r.id} (chrF ${r.chrF}): ${r.output}  |  expected: ${r.expected}`);
}

if (!only) {
  writeFileSync(
    LAST_RUN_URL,
    JSON.stringify(
      {
        $comment: "Written by `npm run eval`. Commit it: `npm run eval:check` compares it with the current prompt/model/cases.",
        ranAt: new Date().toISOString(),
        model,
        provider: provider.name,
        promptVersion: PROMPT_VERSION,
        promptFingerprint: promptFingerprint(model),
        casesHash: createHash("sha256").update(casesRaw).digest("hex").slice(0, 16),
        passed: results.length - failed.length,
        total: results.length,
        averageChrF: Number(avgChrF.toFixed(3)),
        results,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`\nWrote ${LAST_RUN_URL.pathname.replace(process.cwd() + "/", "")}`);
}

process.exit(failed.length ? 1 : 0);
