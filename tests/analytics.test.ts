// npm test: first-party analytics helpers (what is counted and what is stored). No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPath, countryCode, deviceType, isBotUserAgent, localeOf, referrerHost, utmSource, validId } from "../src/lib/analytics.ts";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

test("only locale pages are counted, without query strings", () => {
  assert.equal(cleanPath("/tr/learn?code=secret#x"), "/tr/learn");
  assert.equal(cleanPath("/sq/"), "/sq");
  assert.equal(cleanPath("/sq"), "/sq");
  assert.equal(cleanPath("/admin"), null);
  assert.equal(cleanPath("/api/analytics/view"), null);
  assert.equal(cleanPath("/trx"), null);
  assert.equal(cleanPath(42), null);
  assert.equal(cleanPath(`/tr/${"a".repeat(400)}`), null);
  assert.equal(localeOf("/sq/app"), "sq");
});

test("referrer keeps only another site's host", () => {
  assert.equal(referrerHost("https://www.google.com/search?q=albanian", "mirhaba.com"), "google.com");
  assert.equal(referrerHost("https://mirhaba.com/tr", "www.mirhaba.com"), null);
  assert.equal(referrerHost("http://localhost:3000/tr", "localhost:3000"), null);
  assert.equal(referrerHost("android-app://com.google.android.gm/", "mirhaba.com"), "com.google.android.gm");
  assert.equal(referrerHost("not a url", "mirhaba.com"), null);
  assert.equal(referrerHost("", "mirhaba.com"), null);
});

test("bots and headless browsers are skipped", () => {
  assert.equal(isBotUserAgent(CHROME), false);
  assert.equal(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true);
  assert.equal(isBotUserAgent(CHROME.replace("Chrome", "HeadlessChrome")), true);
  assert.equal(isBotUserAgent("WhatsApp/2.23.20.0 A"), true);
  assert.equal(isBotUserAgent(null), true);
});

test("small fields are validated", () => {
  assert.equal(utmSource("?utm_source=Instagram&x=1"), "instagram");
  assert.equal(utmSource("?ref=tiktok"), "tiktok");
  assert.equal(utmSource(""), undefined);
  assert.equal(deviceType(undefined), "desktop");
  assert.equal(deviceType("mobile"), "mobile");
  assert.equal(deviceType("smarttv"), "other");
  assert.equal(validId("6f1c2a3b-0000-4000-8000-000000000000"), "6f1c2a3b-0000-4000-8000-000000000000");
  assert.equal(validId("short"), null);
  assert.equal(validId("<script>alert(1)</script>"), null);
  assert.equal(countryCode("xk"), "XK");
  assert.equal(countryCode("XX"), null);
  assert.equal(countryCode(null), null);
});
