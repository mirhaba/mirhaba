// Own Quick Talk phrases: merging this phone's list with the account's. Pure and symmetric, so
// syncing twice or from several phones is always safe. Rule per phrase: the newer change wins; at
// the same time a delete wins. Then at most MAX_CUSTOM_PHRASES stay (the newest); older ones become
// tombstones. A tombstone keeps no text: what someone deletes is gone everywhere, only "deleted" syncs.
// The same limit is enforced in SQL (custom_phrases_check_limit).

export const MAX_CUSTOM_PHRASES = 50;
export const MAX_PHRASE_CHARS = 200;
/** Most rows in one sync request (live phrases plus tombstones). */
export const MAX_SYNC_ROWS = 500;

export type CustomPhrase = { id: string; tr: string; sq: string; updatedAt: number; deleted: boolean };

/** A deleted phrase as it is stored and synced: no text, only when it was deleted. */
export const tombstone = (row: CustomPhrase): CustomPhrase => ({ ...row, tr: "", sq: "", deleted: true });

export const samePhrase = (a: CustomPhrase | undefined, b: CustomPhrase) =>
  !!a && a.tr === b.tr && a.sq === b.sq && a.deleted === b.deleted && a.updatedAt === b.updatedAt;

/** Everything live, then the newest tombstones: years of deleted phrases must not make the request too long to be accepted. */
export function rowsToSync(rows: CustomPhrase[]): CustomPhrase[] {
  const live = rows.filter((r) => !r.deleted);
  const deleted = rows.filter((r) => r.deleted).sort((a, b) => b.updatedAt - a.updatedAt);
  return [...live, ...deleted].slice(0, MAX_SYNC_ROWS);
}

function newer(a: CustomPhrase, b: CustomPhrase): CustomPhrase {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b;
  if (a.deleted !== b.deleted) return a.deleted ? a : b;
  // Same time, same state: pick deterministically so merge(a, b) === merge(b, a).
  return `${a.tr}\u0000${a.sq}` >= `${b.tr}\u0000${b.sq}` ? a : b;
}

export function mergeCustomPhrases(a: CustomPhrase[], b: CustomPhrase[]): CustomPhrase[] {
  const byId = new Map<string, CustomPhrase>();
  for (const row of [...a, ...b]) {
    const prev = byId.get(row.id);
    byId.set(row.id, prev ? newer(prev, row) : row);
  }
  const all = [...byId.values()];
  const live = all.filter((r) => !r.deleted).sort((x, y) => y.updatedAt - x.updatedAt || (x.id < y.id ? 1 : -1));
  const dropped = new Set(live.slice(MAX_CUSTOM_PHRASES).map((r) => r.id));
  return all
    .map((r) => (r.deleted || dropped.has(r.id) ? tombstone(r) : r))
    .sort((x, y) => x.updatedAt - y.updatedAt || (x.id < y.id ? -1 : 1));
}
