// npm test: own Quick Talk phrases, merged between a phone and the account. No network, no browser.

import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_CUSTOM_PHRASES, MAX_SYNC_ROWS, mergeCustomPhrases, rowsToSync, samePhrase, tombstone, type CustomPhrase } from "../src/lib/custom-phrases/merge.ts";

const phrase = (id: string, updatedAt: number, tr = `tr ${id}`, deleted = false): CustomPhrase => ({ id, tr, sq: `sq ${id}`, updatedAt, deleted });

test("the newer change wins, from both sides", () => {
  const a = [phrase("1", 10, "old"), phrase("2", 20)];
  const b = [phrase("1", 30, "new")];
  const merged = mergeCustomPhrases(a, b);
  assert.deepEqual(mergeCustomPhrases(b, a), merged);
  assert.deepEqual(mergeCustomPhrases(merged, a), merged);
  assert.equal(merged.find((r) => r.id === "1")!.tr, "new");
});

test("a deleted phrase keeps no text, and stays deleted on every phone", () => {
  const gone = tombstone(phrase("1", 30, "door code 1234"));
  assert.deepEqual(gone, { id: "1", tr: "", sq: "", updatedAt: 30, deleted: true });
  assert.ok(mergeCustomPhrases([phrase("1", 20)], [gone])[0].deleted);
  assert.ok(mergeCustomPhrases([phrase("1", 30)], [gone])[0].deleted); // same moment: the delete wins
  assert.ok(!mergeCustomPhrases([phrase("1", 40)], [gone])[0].deleted); // written again later
  // A deleted row that still carries text (from an older version of the app) loses it here.
  assert.equal(mergeCustomPhrases([], [phrase("9", 5, "secret", true)])[0].tr, "");
});

test("at most 50 phrases stay, the newest ones", () => {
  const many = Array.from({ length: MAX_CUSTOM_PHRASES + 3 }, (_, i) => phrase(String(i), i));
  const merged = mergeCustomPhrases(many, []);
  assert.equal(merged.filter((r) => !r.deleted).length, MAX_CUSTOM_PHRASES);
  assert.deepEqual(merged.filter((r) => r.deleted).map((r) => r.id), ["0", "1", "2"]);
});

test("years of deleted phrases never push a live one out of the request", () => {
  const live = Array.from({ length: MAX_CUSTOM_PHRASES }, (_, i) => phrase(`live${i}`, i));
  const deleted = Array.from({ length: 700 }, (_, i) => tombstone(phrase(`gone${i}`, 1000 + i)));
  const rows = rowsToSync([...deleted, ...live]);
  assert.equal(rows.length, MAX_SYNC_ROWS);
  assert.equal(rows.filter((r) => !r.deleted).length, MAX_CUSTOM_PHRASES);
  assert.ok(rows.some((r) => r.id === "gone699") && !rows.some((r) => r.id === "gone0")); // the newest deletes
});

test("comparing phrases", () => {
  assert.ok(samePhrase(phrase("1", 1), phrase("1", 1)));
  assert.ok(!samePhrase(undefined, phrase("1", 1)));
  assert.ok(!samePhrase(phrase("1", 1), phrase("1", 2)));
});
