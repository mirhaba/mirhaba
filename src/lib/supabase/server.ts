import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { sessionCookieWrites } from "./cookies";
import { assertSupabaseEnv, supabasePublishableKey, supabaseUrl } from "./env";
import { fetchWithin, identifyStrictly } from "./outage";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Sessions live in httpOnly cookies (never localStorage). Create one per request.
 * Always trust `auth.getUser()` (verified by Supabase), never the raw cookie contents.
 * It throws `Outage` when Supabase doesn't answer: that must not look like "signed out".
 */
export async function createClient() {
  assertSupabaseEnv();
  // Request time only: supabase-js compares token expiry with Date.now(), which Next.js
  // refuses during prerendering. Every caller is per-request anyway.
  await connection();
  const cookieStore = await cookies();

  const client = createServerClient(supabaseUrl, supabasePublishableKey, {
    global: { fetch: fetchWithin(8_000) },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of sessionCookieWrites(cookiesToSet)) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: the proxy refreshes the session on every request.
        }
      },
    },
  });
  return identifyStrictly(client);
}

/** The verified current user, or null when signed out. */
export async function getUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  return error ? null : data.user;
}
