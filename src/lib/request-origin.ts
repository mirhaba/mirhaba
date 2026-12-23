import "server-only";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/site";

/**
 * Was this request sent by a page of this site? Browsers fill in "Origin" themselves, so another site can't
 * pretend. Compared with the address the visitor used: `request.nextUrl` may name the server differently
 * (always "localhost" on your own computer, also when a phone opens it as 192.168.…).
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!origin && !!host && new URL(origin).host === host;
  } catch {
    return false; // "null" (sandboxed frames, local files) or garbage
  }
}

/** Redirect to a page of this site (a path like "/tr/login"). The browser stays on the address it is using. */
export const redirectTo = (path: string) => new NextResponse(null, { status: 307, headers: { Location: path } });

/** The origin the visitor is on, so links we hand to third parties (login emails, payment return pages) come back here. */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host || !/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return siteUrl;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto === "http" ? "http" : "https"}://${host}`;
}
