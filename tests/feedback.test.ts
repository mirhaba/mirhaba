// npm test: beta feedback helpers, and that the form, the database and the texts agree. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { categories } from "../src/content/quick-talk.ts";
import { slang } from "../src/content/slang.ts";
import { flattenTexts, type Json } from "../src/i18n/text-keys.ts";
import {
  FEEDBACK_ITEM_ID,
  FEEDBACK_TOPICS,
  feedbackMailto,
  feedbackPath,
  isFeedbackTopic,
  MAX_FEEDBACK_CHARS,
  MAX_FEEDBACK_ITEM_CHARS,
  speaksOf,
} from "../src/lib/feedback.ts";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const messages = { tr: JSON.parse(read("messages/tr.json")), sq: JSON.parse(read("messages/sq.json")) };
const features = FEEDBACK_TOPICS.filter((t) => t !== "general");

test("speaking both languages is its own answer", () => {
  assert.equal(speaksOf({ tr: true, sq: true }), "both");
  assert.equal(speaksOf({ tr: true, sq: false }), "tr");
  assert.equal(speaksOf({ tr: false, sq: true }), "sq");
  assert.equal(speaksOf({ tr: false, sq: false }), null);
});

test("links open the form on a feature; anything else in ?about= is ignored", () => {
  assert.equal(feedbackPath("sq"), "/sq/feedback");
  assert.equal(feedbackPath("tr", "translate"), "/tr/feedback?about=translate");
  for (const topic of FEEDBACK_TOPICS) assert.ok(isFeedbackTopic(topic));
  for (const bad of [null, undefined, "", "pricing", "<script>", "constructor"]) assert.ok(!isFeedbackTopic(bad), String(bad));
});

test("the email fallback carries the whole message, special characters included", () => {
  const link = feedbackMailto("hello@mirhaba.app", "Mendim për Mirhaba-n", "Si & pse?\n100% #1 ğüşıöç ëç 🙂");
  const url = new URL(link);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, "hello@mirhaba.app");
  assert.equal(url.searchParams.get("subject"), "Mendim për Mirhaba-n");
  assert.equal(url.searchParams.get("body"), "Si & pse?\r\n100% #1 ğüşıöç ëç 🙂");
});

test("very long messages still give a link that opens, cut between characters", () => {
  const link = feedbackMailto("hello@mirhaba.app", "x", "🙂ş".repeat(MAX_FEEDBACK_CHARS));
  assert.ok(link.length <= 2000, `${link.length} characters`);
  const body = new URL(link).searchParams.get("body")!; // would throw or show � if an emoji was cut in half
  assert.match(body, /^(🙂ş)*🙂?…$/u);
  // Half an emoji from a broken paste must not crash the form.
  assert.doesNotThrow(() => feedbackMailto("hello@mirhaba.app", "x", "a\ud83d b"));
});

test("a suggestion can be saved for every phrase and every dictionary word", () => {
  for (const c of categories) for (const p of c.phrases) assert.match(`phrase:${p.id}`, FEEDBACK_ITEM_ID);
  for (const w of slang) assert.match(`word:${w.slug}`, FEEDBACK_ITEM_ID);
  assert.doesNotMatch("phrase:own:123", FEEDBACK_ITEM_ID);
});

test("the database accepts exactly what the form sends", () => {
  const sql = read("supabase/migrations/20261222120000_beta_feedback.sql");
  const topics = /topic in \(([^)]+)\)/.exec(sql)![1].split(",").map((t) => t.trim().replace(/'/g, ""));
  assert.deepEqual(topics, [...FEEDBACK_TOPICS]);
  assert.ok(sql.includes(`char_length(message) between 1 and ${MAX_FEEDBACK_CHARS}`));
  assert.ok(sql.includes(`char_length(item_text) between 1 and ${MAX_FEEDBACK_ITEM_CHARS}`));
  assert.ok(sql.includes(FEEDBACK_ITEM_ID.source));
});

test("every feature has its Beta note and its question, in both languages", () => {
  for (const lang of ["tr", "sq"] as const) {
    const { beta, feedback, nav } = messages[lang];
    assert.deepEqual(Object.keys(beta.notes), features);
    assert.deepEqual(Object.keys(feedback.prompts).sort(), [...FEEDBACK_TOPICS].sort());
    for (const feature of features) assert.ok(nav[feature], `${lang}: nav.${feature}`);
  }
  // The two-language sentence is one and the same everywhere: Turkish, Albanian, Turkish, Albanian.
  assert.equal(messages.tr.beta.sentence.length, 4);
  assert.deepEqual(messages.tr.beta.sentence, messages.sq.beta.sentence);
  assert.deepEqual(messages.tr.feedback.thanks, messages.sq.feedback.thanks);
});

test("the guide and the FAQ name the buttons exactly as they appear", () => {
  for (const lang of ["tr", "sq"] as const) {
    const { app, beta, feedback, footer, help, faq } = messages[lang];
    const steps = help.sections.feedback.steps.join(" ");
    for (const label of [beta.label, footer.feedback, feedback.send, feedback.fix.open]) assert.ok(steps.includes(`“${label}”`), `${lang}: ${label}`);
    const answers: { q: string; a: string }[] = faq.items;
    const answer = (about: RegExp) => answers.find((item) => about.test(item.q))?.a ?? "";
    assert.ok(answer(/beta/i).includes(`“${footer.feedback}”`), `${lang}: FAQ, beta`);
    assert.ok(answer(/uygulamanız|aplikacion/i).includes(`“${app.footer}”`), `${lang}: FAQ, phone app`);
  }
});

test("Turkish and Albanian have the same texts with the same placeholders", () => {
  const flat = (m: Json) => new Map(flattenTexts(m));
  const tr = flat(messages.tr);
  const sq = flat(messages.sq);
  assert.deepEqual([...sq.keys()], [...tr.keys()]);
  const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const [key, text] of tr) assert.deepEqual(placeholders(sq.get(key)!), placeholders(text), key);
});
