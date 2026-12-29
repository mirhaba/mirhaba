import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { silentContent } from "@/lib/admin/audio";
import { adminEmails, requireAdmin } from "@/lib/admin/auth";
import { checkMigrations } from "@/lib/admin/migrations";
import { DAILY_CAP_EUR } from "@/lib/ai-budget";
import { getDictionaryEntries, getQuickTalk, getTracks } from "@/lib/content/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { upstashRedis } from "@/lib/rate-limit";
import { paymentsConfig } from "@/lib/payments/config";
import { RaiAcceptError, testCredentials } from "@/lib/payments/raiaccept";
import { emailConfig } from "@/lib/email/send";
import { envNeedsCleanup, serverEnv } from "@/lib/server-env";
import { parseOrigins } from "@/lib/cors";
import { siteUrl } from "@/lib/site";
import { cloudflare, groq as groqProvider, type Provider } from "@/lib/translate/engine";
import { Badge, Card, PageHeader } from "../_ui/ui";

export const metadata = { title: "System check" };
// Private dashboard: pages read fresh data on every visit, so navigations may wait for it.
export const instant = false;

type Status = "ok" | "limited" | "fail" | "missing" | "off";
type Row = { name: string; what: string; status: Status; detail?: ReactNode };

const set = (name: string) => !!serverEnv(name);
const TIMEOUT = 5000;

/** What one translation uses, instructions included (measured: 1,450 to 1,700). */
const TOKENS_PER_TRANSLATION = 1600;
/** Below this many translations a day for the whole site, the plan is too small for a public launch. */
const COMFORTABLE_PER_DAY = 1000;

/** Each live check: never shows a value, never costs money (the Groq one: about a thousandth of a cent). */
async function checkSupabaseSecret(): Promise<[Status, string]> {
  if (!set("SUPABASE_SECRET_KEY")) return ["missing", "Admin pages, translation and Premium need it."];
  try {
    const { error } = await createAdminClient().from("profiles").select("id", { count: "exact", head: true });
    return error ? ["fail", error.message] : ["ok", "Connected with the admin key."];
  } catch (error) {
    return ["fail", error instanceof Error ? error.message : "Could not connect."];
  }
}

const cloudflareSet = () => set("CLOUDFLARE_ACCOUNT_ID") && set("CLOUDFLARE_AI_TOKEN");

/** The shortest possible question: proves that the key and the model work. */
const askOneWord = ({ endpoint, apiKey, model }: Provider, limit: "max_completion_tokens" | "max_tokens") =>
  fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages: [{ role: "user", content: "Hi" }], [limit]: 1 }),
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });

async function checkGroq(): Promise<[Status, string]> {
  const key = serverEnv("GROQ_API_KEY");
  const backup = cloudflareSet();
  if (!key) return ["missing", backup ? "Everything is translated by the backup (Cloudflare). Live conversation can't use recordings." : "Translation will fail with a generic error."];
  const provider = groqProvider(key, serverEnv("TRANSLATION_MODEL"));
  const { model } = provider;
  try {
    // Only a real answer says what the plan allows (a refused question doesn't), so opening this page uses up one of
    // the day's requests.
    const res = await askOneWord(provider, "max_completion_tokens");
    // Groq's headers: "requests" are per day, "tokens" per minute.
    const header = (name: string) => Number(res.headers.get(`x-ratelimit-${name}`)) || 0;
    const [perDay, left, perMinute] = [header("limit-requests"), header("remaining-requests"), Math.floor(header("limit-tokens") / TOKENS_PER_TRANSLATION)];
    const upgrade = "A pay-as-you-go plan lifts this: console.groq.com, Settings, Billing.";
    if (res.status === 401) return ["fail", "Groq rejected the key (401). Check for typos or a revoked key."];
    const plan429 = perDay ? ` (your plan: ${perDay} a day)` : "";
    if (res.status === 429 && backup) return ["limited", `Groq's limit is used up${plan429}. Until it renews, the backup (Cloudflare) translates. ${upgrade}`];
    if (res.status === 429) return ["fail", `Groq's limit is used up, so translations answer "busy" until it renews${plan429}. ${upgrade}`];
    if (!res.ok) return ["fail", `Groq answered ${res.status} for the model ${model}.`];
    if (!perDay) return ["ok", `Key accepted. Model: ${model}`];
    const plan = `Your Groq plan allows ${perDay.toLocaleString("en-GB")} translations a day for all visitors together (${left.toLocaleString("en-GB")} left right now; this check used one), about ${perMinute} a minute.`;
    if (perDay >= COMFORTABLE_PER_DAY) return ["ok", `Key accepted. Model: ${model}. ${plan}`];
    return ["limited", `The key works, but the plan is small. ${plan} ${backup ? "After that the backup (Cloudflare) translates." : 'After that everyone sees "busy", Premium members too.'} ${upgrade}`];
  } catch {
    return ["fail", "Could not reach Groq (timeout or network)."];
  }
}

/** The backup translator. The question costs about a ten-thousandth of the free day. */
async function checkCloudflare(): Promise<[Status, string]> {
  const account = serverEnv("CLOUDFLARE_ACCOUNT_ID");
  const token = serverEnv("CLOUDFLARE_AI_TOKEN");
  if (!account && !token) return ["off", 'Free. Without it, visitors see "busy" once Groq\'s daily limit is used up.'];
  if (!account || !token) return ["missing", `${account ? "CLOUDFLARE_AI_TOKEN" : "CLOUDFLARE_ACCOUNT_ID"} is not set: the backup stays off until both are.`];
  const provider = cloudflare(account, token);
  try {
    const res = await askOneWord(provider, "max_tokens");
    if (res.ok) return ["ok", `Token accepted. Model: ${provider.model}. Translates when Groq is full or down; roughly 150 translations a day are free (renewed at 00:00 UTC).`];
    const answer = await res.text().catch(() => "");
    if (res.status === 429 && /daily free allocation|\b3036\b/.test(answer)) return ["limited", "Today's free allowance at Cloudflare is used up. It renews at 00:00 UTC."];
    if (res.status === 429) return ["limited", "Cloudflare is busy right now. Reload in a minute."];
    if (res.status === 401 || res.status === 403) return ["fail", `Cloudflare rejected the token (${res.status}). It needs the permission "Workers AI" for this account.`];
    return ["fail", `Cloudflare answered ${res.status}. Check CLOUDFLARE_ACCOUNT_ID.`];
  } catch {
    return ["fail", "Could not reach Cloudflare (timeout or network)."];
  }
}

async function checkUpstash(): Promise<[Status, string]> {
  if (!set("UPSTASH_REDIS_REST_URL") || !set("UPSTASH_REDIS_REST_TOKEN")) {
    return ["missing", "Rate limits (login emails, translation bursts, exports) are OFF in production."];
  }
  try {
    const pong = await Promise.race([upstashRedis().ping(), new Promise<never>((_, r) => setTimeout(() => r(new Error("timeout")), TIMEOUT))]);
    return pong === "PONG" ? ["ok", "Redis answered."] : ["fail", `Unexpected answer: ${String(pong)}`];
  } catch (error) {
    return ["fail", error instanceof Error ? error.message : "Could not reach Upstash."];
  }
}

async function checkTurnstile(): Promise<[Status, string]> {
  const site = set("NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  const secret = serverEnv("TURNSTILE_SECRET_KEY");
  if (!site && !secret) return ["off", "Optional. No bot check on the login form."];
  if (!site) return ["missing", "TURNSTILE_SECRET_KEY is set but NEXT_PUBLIC_TURNSTILE_SITE_KEY is not: the widget won't show."];
  if (!secret) {
    return ["ok", "Site key set. The secret belongs in Supabase (Authentication → Attack Protection), which checks the token."];
  }
  try {
    // A dummy token: Cloudflare says whether the *secret* is valid before judging the token.
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: "system-check" }),
      signal: AbortSignal.timeout(TIMEOUT),
      cache: "no-store",
    });
    const body = (await res.json()) as { "error-codes"?: string[] };
    const codes = body["error-codes"] ?? [];
    if (codes.includes("invalid-input-secret")) return ["fail", "Cloudflare rejected TURNSTILE_SECRET_KEY."];
    return ["ok", "Site key set and the secret is accepted."];
  } catch {
    return ["fail", "Could not reach Cloudflare."];
  }
}

async function checkRaiAccept(): Promise<[Status, string]> {
  const config = paymentsConfig();
  if (!config.configured) return ["off", "Card payments are off (Premium shows \"coming soon\"). Premium can still be given in Users & Premium."];
  try {
    await testCredentials(); // logs in only; no order is created
    const webhook = config.webhookSecret ? "Notifications on." : "RAIACCEPT_WEBHOOK_SECRET missing: no notifications (payments are still confirmed on return).";
    return ["ok", `Credentials accepted. Mode: ${config.mode}${config.mode === "sandbox" ? " (test cards, admins only on the live site)" : ""}. ${webhook}`];
  } catch (error) {
    // No status: nobody answered, which says nothing about the username and password.
    if (!(error instanceof RaiAcceptError && error.status)) return ["fail", "Could not reach RaiAccept (timeout or network). Reload in a minute."];
    return ["fail", `RaiAccept rejected the login: ${error.message.slice(0, 160)}`];
  }
}

async function checkResend(): Promise<[Status, string]> {
  const config = emailConfig();
  if (!config) return ["off", "Premium you give in Users & Premium works, but the person gets no email about it."];
  try {
    // Listing domains sends nothing. A key limited to sending may not do it, but Resend then says so: the key is valid.
    const res = await fetch("https://api.resend.com/domains", {
      headers: { Authorization: `Bearer ${config.apiKey}` },
      signal: AbortSignal.timeout(TIMEOUT),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => null)) as { name?: string; message?: string } | null;
    if (res.ok || body?.name === "restricted_api_key") return ["ok", `Key accepted. Sender: ${config.from} (its domain must be verified in Resend).`];
    return ["fail", `Resend answered ${res.status}${body?.message ? `: ${body.message}` : ""}`];
  } catch {
    return ["fail", "Could not reach Resend (timeout or network)."];
  }
}

async function checkDatabase(): Promise<[Status, string]> {
  if (!set("SUPABASE_SECRET_KEY")) return ["missing", "Needs SUPABASE_SECRET_KEY first."];
  const { missing, problem } = await checkMigrations();
  if (missing.length) {
    return [
      "fail",
      `Not applied yet: ${missing.map((m) => `${m.migration} (${m.feature})`).join(", ")}. Those features don't work until then. Supabase installs updates itself on every push to GitHub: look at the check "Supabase Preview" on the latest commit, it says what went wrong.`,
    ];
  }
  return problem ? ["fail", `Could not check everything: ${problem}`] : ["ok", "Every table the app needs is there."];
}

/** Texts with neither a recording nor a generated voice: most phones have no Albanian voice of their own. */
async function checkSound(): Promise<[Status, ReactNode]> {
  const { phrases, words, dictionary } = silentContent(...(await Promise.all([getQuickTalk(), getTracks(), getDictionaryEntries()])));
  const silent = [...phrases, ...words];
  const forPremium = dictionary
    ? ` Dictionary: ${dictionary} ${dictionary === 1 ? "word has" : "words have"} no Albanian sound yet (listening there is part of Premium). "npm run audio:generate" makes them all.`
    : " Every dictionary word too.";
  if (!silent.length) return ["ok", `Every phrase and lesson word can be played.${forPremium}`];
  const shown = silent.slice(0, 8);
  return [
    "missing",
    <>
      {phrases.length} {phrases.length === 1 ? "phrase" : "phrases"} and {words.length} lesson {words.length === 1 ? "word" : "words"} have no sound on most phones.
      Record the phrases, or run &quot;npm run audio:generate&quot;.{" "}
      {shown.map((s, i) => (
        <span key={i}>
          {i > 0 && " · "}
          <Link href={s.href} className="text-accent-text">
            {s.text}
          </Link>
        </span>
      ))}
      {silent.length > shown.length && ` · and ${silent.length - shown.length} more`}.{forPremium}
    </>,
  ];
}

export default async function SystemCheck() {
  await requireAdmin();
  await connection();

  const [supabase, database, sound, groq, backup, upstash, turnstile, raiaccept, resend] = await Promise.all([
    checkSupabaseSecret(),
    checkDatabase(),
    checkSound(),
    checkGroq(),
    checkCloudflare(),
    checkUpstash(),
    checkTurnstile(),
    checkRaiAccept(),
    checkResend(),
  ]);
  const admins = adminEmails().size;
  const CHECKED = ["SUPABASE_SECRET_KEY", "GROQ_API_KEY", "CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_AI_TOKEN", "ADMIN_EMAILS", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "TURNSTILE_SECRET_KEY", "AI_DAILY_SPEND_CAP_EUR", "TRANSLATION_MODEL", "RAIACCEPT_USERNAME", "RAIACCEPT_PASSWORD", "RAIACCEPT_MODE", "RAIACCEPT_WEBHOOK_SECRET", "CORS_ALLOWED_ORIGINS", "NEXT_PUBLIC_VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT", "CRON_SECRET", "RESEND_API_KEY", "EMAIL_FROM"];
  const corsOrigins = [...parseOrigins(serverEnv("CORS_ALLOWED_ORIGINS"))];
  const reminderVars = ["NEXT_PUBLIC_VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "CRON_SECRET"];
  const reminderMissing = reminderVars.filter((name) => !set(name));
  const quoted = CHECKED.filter(envNeedsCleanup);

  const groups: { title: string; description: string; rows: Row[] }[] = [
    {
      title: "Required",
      description: "The site doesn't work properly without these.",
      rows: [
        {
          name: "NEXT_PUBLIC_SUPABASE_URL + _PUBLISHABLE_KEY",
          what: "Database and sign-in",
          status: set("NEXT_PUBLIC_SUPABASE_URL") && set("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") ? "ok" : "missing",
          detail: "You are signed in, so these work.",
        },
        { name: "SUPABASE_SECRET_KEY", what: "Admin, translation, Premium", status: supabase[0], detail: supabase[1] },
        { name: "supabase/migrations", what: "Database is up to date", status: database[0], detail: database[1] },
        { name: "GROQ_API_KEY", what: "AI translation and live conversation", status: groq[0], detail: groq[1] },
        {
          name: "ADMIN_EMAILS",
          what: "Who can open this dashboard",
          status: admins ? "ok" : "missing",
          detail: `${admins} admin ${admins === 1 ? "address" : "addresses"} (you are one of them).`,
        },
        {
          name: "NEXT_PUBLIC_SITE_URL",
          what: "Links in emails, sitemap, sharing",
          status: "ok",
          detail: `In use: ${siteUrl}${set("NEXT_PUBLIC_SITE_URL") ? "" : " (taken from Vercel; set it when you add your own domain)"}`,
        },
      ],
    },
    {
      title: "Strongly recommended",
      description: "Protection against abuse and bills.",
      rows: [
        { name: "UPSTASH_REDIS_REST_URL + _TOKEN", what: "Rate limits", status: upstash[0], detail: upstash[1] },
        {
          name: "AI_DAILY_SPEND_CAP_EUR",
          what: "Daily AI spending cap",
          status: "ok",
          detail: `€${DAILY_CAP_EUR} per day${set("AI_DAILY_SPEND_CAP_EUR") ? "" : " (default)"}.`,
        },
      ],
    },
    {
      title: "Content",
      description: "What visitors would notice.",
      rows: [{ name: "public/audio/tts", what: "Sound for every phrase and lesson word", status: sound[0], detail: sound[1] }],
    },
    {
      title: "Optional",
      description: "Features that stay off until set.",
      rows: [
        { name: "CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_AI_TOKEN", what: "Backup for translation when Groq is full", status: backup[0], detail: backup[1] },
        { name: "NEXT_PUBLIC_TURNSTILE_SITE_KEY", what: "Bot check on login", status: turnstile[0], detail: turnstile[1] },
        {
          name: "NEXT_PUBLIC_AUTH_GOOGLE_ENABLED",
          what: "\"Continue with Google\" button",
          status: process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === "true" ? "ok" : "off",
          detail: "Also needs Google set up in Supabase (Authentication → Providers).",
        },
        { name: "NEXT_PUBLIC_POSTHOG_KEY", what: "Analytics (after cookie consent)", status: set("NEXT_PUBLIC_POSTHOG_KEY") ? "ok" : "off" },
        { name: "NEXT_PUBLIC_SENTRY_DSN", what: "Error tracking", status: set("NEXT_PUBLIC_SENTRY_DSN") ? "ok" : "off" },
        {
          name: "RAIACCEPT_USERNAME + _PASSWORD, RAIACCEPT_MODE, RAIACCEPT_WEBHOOK_SECRET",
          what: "Card payments (RaiAccept)",
          status: raiaccept[0],
          detail: raiaccept[1],
        },
        { name: "RESEND_API_KEY + EMAIL_FROM", what: "\"You have Premium\" email", status: resend[0], detail: resend[1] },
        {
          name: "NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, CRON_SECRET",
          what: "Daily reminders and notifications on phones",
          status: !reminderMissing.length ? "ok" : reminderMissing.length === reminderVars.length ? "off" : "missing",
          detail: reminderMissing.length
            ? `Not set: ${reminderMissing.join(", ")}.`
            : "All set. GitHub also needs the repository secrets SITE_URL and CRON_SECRET (the same value): its timer sends the reminders, and planned notifications on time.",
        },
        {
          name: "CORS_ALLOWED_ORIGINS",
          what: "Other sites that may call the API",
          status: corsOrigins.length ? "ok" : set("CORS_ALLOWED_ORIGINS") ? "fail" : "off",
          detail: corsOrigins.length
            ? `Allowed: ${corsOrigins.join(", ")}`
            : set("CORS_ALLOWED_ORIGINS")
              ? 'No valid origin in the value ("*" is not accepted). Use e.g. https://example.com, comma separated.'
              : "Only this site itself. Nothing to do unless another domain or app calls the API.",
        },
      ],
    },
  ];

  return (
    <>
      <PageHeader
        title="System check"
        description="Which settings (Vercel environment variables) are set, with a live test where possible. Values are never shown. Changing a variable needs a redeploy on Vercel."
      />
      <div className="flex flex-col gap-4">
        {quoted.length > 0 && (
          <p className="rounded-xl bg-surface-2 px-4 py-3 text-[14px]">
            These values were pasted with quotes or spaces around them: <span className="font-mono">{quoted.join(", ")}</span>. The site
            ignores them, so nothing is broken, but you can remove them in Vercel to keep things tidy.
          </p>
        )}
        {groups.map((g) => (
          <Card key={g.title} title={g.title} description={g.description}>
            <ul className="divide-y divide-hairline">
              {g.rows.map((r) => (
                <li key={r.name} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:gap-4">
                  <div className="w-24 shrink-0">
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium">{r.what}</p>
                    <p className="font-mono text-[12px] break-all text-muted">{r.name}</p>
                    {r.detail && <p className="mt-0.5 text-[13px] text-muted [overflow-wrap:anywhere]">{r.detail}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
        <p className="text-[13px] text-muted">
          Not checked here (set in the Supabase dashboard, not Vercel): login email sender (SMTP), email templates, redirect URLs. And at Groq:
          Zero Data Retention (console.groq.com, Settings, Data Controls). With it on, translated texts and recordings are never kept there.
        </p>
      </div>
    </>
  );
}

function StatusBadge({ status }: { status: Status }) {
  if (status === "ok") return <Badge tone="good">Working</Badge>;
  if (status === "limited") return <Badge tone="warn">Limited</Badge>;
  if (status === "off") return <Badge>Off</Badge>;
  if (status === "missing") return <Badge tone="warn">Missing</Badge>;
  return <Badge tone="accent">Failing</Badge>;
}
