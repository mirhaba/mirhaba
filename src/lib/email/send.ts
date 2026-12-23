import "server-only";
import { serverEnv } from "@/lib/server-env";
import { emailHtml, emailText, type EmailContent } from "./layout";

const TIMEOUT = 8000;

/** RESEND_API_KEY and EMAIL_FROM, or null while emails aren't set up (the .env.example key counts as not set). */
export function emailConfig(): { apiKey: string; from: string } | null {
  const apiKey = serverEnv("RESEND_API_KEY");
  const from = serverEnv("EMAIL_FROM");
  return apiKey && apiKey !== "re_xxx" && from ? { apiKey, from } : null;
}

/** Sends one email through Resend. Throws with a readable reason when it wasn't accepted. */
export async function sendEmail(to: string, subject: string, content: EmailContent): Promise<void> {
  const config = emailConfig();
  if (!config) throw new Error("RESEND_API_KEY or EMAIL_FROM is not set");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: config.from, to: [to], subject, html: emailHtml(content), text: emailText(content) }),
    signal: AbortSignal.timeout(TIMEOUT),
    cache: "no-store",
  });
  if (res.ok) return;
  const body = (await res.json().catch(() => null)) as { message?: string } | null;
  throw new Error(`Resend answered ${res.status}${body?.message ? `: ${body.message}` : ""}`);
}
