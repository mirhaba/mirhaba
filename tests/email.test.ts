// npm test: the emails the app sends itself. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { emailHtml, emailText, type EmailContent } from "../src/lib/email/layout.ts";
import tr from "../messages/tr.json" with { type: "json" };
import sq from "../messages/sq.json" with { type: "json" };

const content: EmailContent = {
  lang: "sq",
  siteUrl: "https://mirhaba.app",
  preview: "Shiko",
  title: "Premium <aktiv>",
  paragraphs: ["Deri më 1 janar & më gjatë"],
  button: { label: "Hape", href: "https://mirhaba.app/sq/app" },
  note: "Pa pagesë",
  footer: "Fund",
};

test("texts are escaped in the HTML, and plain in the text version", () => {
  const html = emailHtml(content);
  assert.match(html, /<html lang="sq">/);
  assert.match(html, /Premium &lt;aktiv&gt;/);
  assert.match(html, /1 janar &amp; më gjatë/);
  assert.match(html, /href="https:\/\/mirhaba\.app\/sq\/app"/);
  assert.match(html, /src="https:\/\/mirhaba\.app\/brand\/email-header\.png"/);
  assert.equal(
    emailText(content),
    "Premium <aktiv>\n\nDeri më 1 janar & më gjatë\n\nHape: https://mirhaba.app/sq/app\n\nPa pagesë\n\nFund\n\nhello@mirhaba.app\n",
  );
});

test("the Premium email says until when, in both languages", () => {
  for (const { emails } of [tr, sq]) assert.match(emails.premiumGranted.until, /\{date\}/);
  assert.deepEqual(Object.keys(sq.emails.premiumGranted), Object.keys(tr.emails.premiumGranted));
});

test("the friend-joined email says until when, and nothing about who the friend is", () => {
  for (const { emails } of [tr, sq]) {
    const t = emails.friendJoined;
    assert.match(t.until, /\{date\}/);
    assert.match(t.joined, /\b7\b/);
    // The date is the only thing ever filled in: no name, no address.
    assert.deepEqual(Object.values(t).join(" ").match(/\{\w+\}/g), ["{date}"]);
    for (const text of Object.values(t)) assert.ok(text.trim());
  }
  assert.deepEqual(Object.keys(sq.emails.friendJoined), Object.keys(tr.emails.friendJoined));
  assert.notEqual(sq.emails.friendJoined.joined, tr.emails.friendJoined.joined);
});
