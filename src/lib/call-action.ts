"use client";

import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";

/**
 * Calls a server action from a button or a form. When the connection drops, the call fails, and inside a
 * transition React then swaps the whole page for the error screen: everything typed is gone. This turns a
 * failed call into `fallback`, so the form can say what happened and keep its contents.
 *
 * Passed on as they are: redirects, and pages left open since before the last deploy, which only a reload
 * can fix (src/app/[lang]/error.tsx does that).
 */
export async function callAction<Result, Fallback>(call: () => Promise<Result>, fallback: Fallback): Promise<Result | Fallback> {
  try {
    return await call();
  } catch (error) {
    unstable_rethrow(error);
    if (unstable_isUnrecognizedActionError(error)) throw error;
    return fallback;
  }
}
