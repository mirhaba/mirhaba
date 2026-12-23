"use client";

// Own Quick Talk phrases on this phone (IndexedDB), synced with the account when signed in.
// Fails soft like the rest of the device store: blocked storage → empty list, nothing saved.

import { forgetSync, getDB, lastSync, markSynced, type CustomPhraseRow } from "@/lib/offline-db";
import { SIGNED_IN_HINT } from "@/lib/supabase/cookies";
import { MAX_CUSTOM_PHRASES, MAX_PHRASE_CHARS, mergeCustomPhrases, rowsToSync, samePhrase, tombstone } from "./merge";

export const OWN_PREFIX = "own:";

/** Live phrases, newest first. */
export async function listCustomPhrases(): Promise<CustomPhraseRow[]> {
  try {
    const rows = await getDB().customPhrases.toArray();
    return rows.filter((r) => !r.deleted).sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

/** "full" = already 50 phrases; "failed" = the browser doesn't let us store anything (private mode, no space). */
export type SaveResult = "saved" | "full" | "failed";

/** Add (no id) or edit. */
export async function saveCustomPhrase(input: { id?: string; tr: string; sq: string }): Promise<SaveResult> {
  try {
    const db = getDB();
    const tr = input.tr.trim().slice(0, MAX_PHRASE_CHARS);
    const sq = input.sq.trim().slice(0, MAX_PHRASE_CHARS);
    return await db.transaction("rw", db.customPhrases, async () => {
      const existing = input.id ? await db.customPhrases.get(input.id) : undefined;
      if (!existing) {
        const live = await db.customPhrases.filter((r) => !r.deleted).toArray();
        if (live.some((r) => r.tr === tr && r.sq === sq)) return "saved"; // already in the list
        if (live.length >= MAX_CUSTOM_PHRASES) return "full";
      }
      await db.customPhrases.put({
        id: existing?.id ?? crypto.randomUUID(),
        tr,
        sq,
        // Never earlier than the last change, so a clock that jumped back can't lose the edit.
        updatedAt: Math.max(Date.now(), (existing?.updatedAt ?? 0) + 1),
        deleted: false,
      });
      return "saved";
    });
  } catch {
    return "failed";
  }
}

/** Returns false when it couldn't be deleted (storage blocked). */
export async function deleteCustomPhrase(id: string): Promise<boolean> {
  try {
    const db = getDB();
    await db.transaction("rw", db.customPhrases, async () => {
      const existing = await db.customPhrases.get(id);
      if (existing) await db.customPhrases.put(tombstone({ ...existing, updatedAt: Math.max(Date.now(), existing.updatedAt + 1) }));
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * After signing out: own phrases can hold an address or a door code, so they don't stay on the phone for
 * whoever uses it next. They are in the account and come back with the next sign-in; what never reached the
 * account stays.
 */
export async function removeSyncedPhrases(): Promise<void> {
  try {
    const mark = await lastSync("phrases");
    if (mark) await getDB().customPhrases.where("updatedAt").belowOrEqual(mark.at).delete();
  } catch {
    // storage blocked: then nothing was saved here either
  }
}

const looksSignedIn = () => document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`);
let running: Promise<boolean> | null = null;
let again = false;

/**
 * Merge with the account (signed in only). Returns true when this phone's list changed. A change made
 * while a sync is running is folded into one extra round (same as the favourites).
 */
export function syncCustomPhrasesWithAccount(): Promise<boolean> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    let changed = false;
    try {
      do {
        again = false;
        if (!navigator.onLine || !looksSignedIn()) break;
        const db = getDB();
        const at = Date.now();
        const [local, mark] = await Promise.all([db.customPhrases.toArray(), lastSync("phrases")]);
        const { syncCustomPhrases } = await import("./sync-action");
        const result = await syncCustomPhrases(rowsToSync(local), mark?.account);
        if (!result.ok) {
          if (!result.otherAccount || !mark) break;
          // Someone else signed in on this phone: the previous person's phrases (an address, a door code)
          // must not reach their account. Keep only what was written since, and sync again.
          await db.transaction("rw", db.customPhrases, db.meta, async () => {
            await db.customPhrases.where("updatedAt").belowOrEqual(mark.at).delete();
            await forgetSync("phrases");
          });
          changed = true;
          again = true;
          continue;
        }
        // Merge into what is on the phone *now*, so an edit made during the request is kept.
        const wrote = await db.transaction("rw", db.customPhrases, db.meta, async () => {
          const current = await db.customPhrases.toArray();
          const before = new Map(current.map((r) => [r.id, r]));
          const diff = mergeCustomPhrases(current, result.rows).filter((r) => !samePhrase(before.get(r.id), r));
          if (diff.length) await db.customPhrases.bulkPut(diff);
          await markSynced("phrases", { account: result.account, at });
          return diff.length > 0;
        });
        changed ||= wrote;
      } while (again);
    } catch {
      // offline, storage blocked, server error: try again next time
    } finally {
      running = null;
      again = false;
    }
    return changed;
  })();
  return running;
}
