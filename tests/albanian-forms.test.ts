// npm test: every phrase can be shown in standard, Gheg and Prishtina Albanian. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { categories, firstCategories, firstReplies, replies } from "../src/content/quick-talk.ts";
import { albanianIn, formsOf, hasTwoForms, phraseIn } from "../src/lib/content/model.ts";
import { ALBANIAN_FORMS, DEFAULT_PREFERENCES, sanitizePreferences } from "../src/lib/preferences-schema.ts";

const phrases = categories.flatMap((c) => c.phrases);

test("a phrase shows the chosen form, with that form's recording", () => {
  const door = { tr: "Kapıdayım.", sq: "Jam te dera.", sqKosovo: "Jom te dera.", audio: "/standard.mp3", audioKosovo: "/kosovo.mp3" };
  assert.ok(hasTwoForms(door));
  assert.deepEqual([phraseIn(door, "standard").sq, phraseIn(door, "standard").audio], ["Jam te dera.", "/standard.mp3"]);
  assert.deepEqual([phraseIn(door, "kosovan").sq, phraseIn(door, "kosovan").audio], ["Jom te dera.", "/kosovo.mp3"]);
  // A recording of the standard text must never be played for the Kosovar one.
  assert.equal(phraseIn({ ...door, audioKosovo: undefined }, "kosovan").audio, undefined);
});

test("said the same in Kosovo: one text, one recording, nothing to switch", () => {
  const thanks = { tr: "Teşekkürler", sq: "Faleminderit", audio: "/thanks.mp3" };
  assert.equal(hasTwoForms(thanks), false);
  assert.deepEqual(phraseIn(thanks, "kosovan"), thanks);
  assert.equal(albanianIn(thanks, "kosovan"), "Faleminderit");
});

test("fill-in options can have their own Kosovar word", () => {
  const p = { tr: "{slot} istiyorum.", sq: "Dua {slot}.", slot: [{ tr: "Araba", sq: "makinë", sqKosovo: "kerr" }, { tr: "Su", sq: "ujë" }] };
  assert.ok(hasTwoForms(p));
  assert.deepEqual(phraseIn(p, "kosovan").slot?.map((o) => o.sq), ["kerr", "ujë"]);
  assert.deepEqual(phraseIn(p, "standard").slot?.map((o) => o.sq), ["makinë", "ujë"]);
});

test("three forms: each with its own recording, and the standard text where a form has none", () => {
  const door = { tr: "Kapıdayım.", sq: "Çfarë po bën?", sqGheg: "Çka po ban?", sqKosovo: "Çka po bon?", audio: "/s.mp3", audioGheg: "/g.mp3" };
  // Gheg isn't a choice any more, but its texts are still there for the Gheg page.
  assert.deepEqual(formsOf(door), ["standard", "kosovan"]);
  assert.deepEqual(ALBANIAN_FORMS.map((f) => phraseIn(door, f).sq), ["Çfarë po bën?", "Çka po ban?", "Çka po bon?"]);
  // The Prishtina text has no recording: the standard or Gheg one must not be played for it.
  assert.deepEqual(ALBANIAN_FORMS.map((f) => phraseIn(door, f).audio), ["/s.mp3", "/g.mp3", undefined]);
  const onlyPrishtina = { tr: "Kapıdayım.", sq: "Jam te dera.", sqKosovo: "Jom te dera.", audio: "/s.mp3" };
  assert.deepEqual(formsOf(onlyPrishtina), ["standard", "kosovan"]);
  assert.deepEqual([phraseIn(onlyPrishtina, "gheg").sq, phraseIn(onlyPrishtina, "gheg").audio], ["Jam te dera.", "/s.mp3"]);
});

test("starter content: the forms are complete and really different, and none is written in another one", () => {
  for (const x of [...phrases, ...Object.values(replies)]) {
    assert.notEqual(x.sq, x.sqKosovo, x.id);
    assert.notEqual(x.sq, x.sqGheg, x.id);
    for (const form of [x.sqKosovo, x.sqGheg]) if (form) assert.equal(x.sq.includes("{slot}"), form.includes("{slot}"), x.id);
    assert.equal(x.tr.includes("{slot}"), "slot" in x && Array.isArray(x.slot) && x.slot.length > 0, x.id);
    assert.doesNotMatch(x.sq, /(?<!\p{L})(jom|kom|osht|boj|bojmë|qysh|çka|asht|nji|ban)(?!\p{L})/iu, x.id);
    assert.doesNotMatch(x.sqGheg ?? "", /(?<!\p{L})(jom|kom|osht|bon|bo|boj|ni|qitu|qaty|muj|munesh|shku|pagu)(?!\p{L})/iu, x.id);
  }
});

test("the database update has the same texts as the starter content", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261223120000_quick_talk_two_albanians.sql", import.meta.url), "utf8");
  const quote = (s: string) => `'${s.replaceAll("'", "''")}'`;
  const rows = [...firstCategories.flatMap((c) => c.phrases).map((p) => ({ ...p, slug: `qt-${p.id}` })), ...Object.values(firstReplies).map((r) => ({ ...r, slug: `reply-${r.id}` }))];
  for (const { slug, sq, sqKosovo } of rows) {
    if (!sqKosovo || slug === "qt-g1") continue; // g1 has its own statement
    assert.ok(sql.includes(`(${quote(slug)}, ${quote(sqKosovo)}, ${quote(sq)})`), slug);
  }
});

test("the choice is a saved preference; without one people keep seeing Kosovar Albanian", () => {
  assert.equal(DEFAULT_PREFERENCES.albanian, "kosovan");
  assert.equal(sanitizePreferences({ albanian: "standard" }).albanian, "standard");
  assert.equal(sanitizePreferences({ albanian: "gheg" }).albanian, "standard"); // no choice any more, it has its own page
  assert.equal(sanitizePreferences({ albanian: "tosk" }).albanian, "kosovan");
  assert.equal(sanitizePreferences({ theme: "dark" }).albanian, "kosovan"); // saved before the choice existed
});
