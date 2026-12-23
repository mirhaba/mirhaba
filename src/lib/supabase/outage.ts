import { isAuthRetryableFetchError, type SupabaseClient } from "@supabase/supabase-js";

// When Supabase (accounts, database) is down, overloaded or unreachable, two rules hold:
// nothing waits for it without end, and "no answer" is never taken for "signed out".

/** Supabase doesn't answer. Pages show "try again" (error.tsx); server actions fail like a lost connection (callAction). */
export class Outage extends Error {
  constructor(reason = "no answer") {
    super(`Supabase: ${reason}`);
    this.name = "Outage";
  }
}

/** How long "who is this?" may take in all. The library itself would keep trying to renew an expired session for 30 seconds. */
const IDENTIFY_MS = 4_000;

/** `global.fetch` for the Supabase clients on the server: no request takes longer than this. */
export const fetchWithin =
  (ms: number): typeof fetch =>
  (input, init) => {
    const limit = AbortSignal.timeout(ms);
    return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, limit]) : limit });
  };

/** The answer, or `Outage` when it takes too long. */
export async function within<T>(answer: Promise<T>, ms = IDENTIFY_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Outage()), ms);
  });
  answer.catch(() => {}); // it may still fail after nobody waits for it any more
  try {
    return await Promise.race([answer, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** Makes `auth.getUser()` of this client throw `Outage` when Supabase doesn't answer, instead of answering "nobody". */
export function identifyStrictly<T extends Pick<SupabaseClient, "auth">>(client: T): T {
  const ask = client.auth.getUser.bind(client.auth);
  client.auth.getUser = async (jwt) => {
    const answer = await within(ask(jwt));
    if (isAuthRetryableFetchError(answer.error)) throw new Outage(answer.error.message);
    return answer;
  };
  return client;
}
