// Where src/proxy.ts runs. Too often costs server time (30 December 2026: about 25 runs for one page view), too seldom signs people
// out or shows the wrong language.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { LOCALE_COOKIE } from "../src/i18n/config.ts";
import { SIGNED_IN_HINT } from "../src/lib/supabase/cookies.ts";

const { unstable_doesMiddlewareMatch } = createRequire(import.meta.url)("next/experimental/testing/server");
// The matcher has to be plain text for Next.js, so it can be read on its own here too.
const source = readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
const config = new Function(`return ${source.slice(source.indexOf("export const config = {") + "export const config = ".length).replace(/;\s*$/, "")}`)();

type Visit = { signedIn?: boolean; remembers?: "tr" | "sq"; inAdvance?: boolean };
const runs = (url: string, { signedIn, remembers, inAdvance }: Visit = {}): boolean =>
  unstable_doesMiddlewareMatch({
    config,
    nextConfig: {},
    url,
    headers: inAdvance ? { "next-router-prefetch": "1", rsc: "1" } : {},
    cookies: { ...(signedIn ? { [SIGNED_IN_HINT]: "1" } : {}), ...(remembers ? { [LOCALE_COOKIE]: remembers } : {}) },
  });

const PUBLIC = ["/tr", "/sq", "/tr/learn", "/sq/argo", "/tr/argo/qysh", "/sq/zhargon/qysh", "/tr/help", "/sq/about", "/tr/faq", "/tr/pricing", "/tr/feedback", "/tr/legal/privacy", "/tr/offline", "/tr/r/abc", "/tr/nothing-here", "/tr/apples"];
const ACCOUNT = ["/tr/app", "/sq/app/notifications", "/tr/app/moderation", "/tr/login", "/sq/checkout/return", "/admin", "/admin/lessons/greetings"];

test("public pages and links loaded in advance don't run it", () => {
  for (const url of PUBLIC) for (const inAdvance of [false, true]) for (const signedIn of [false, true]) assert.equal(runs(url, { inAdvance, signedIn }), false, url);
  for (const url of ["/tr/learn/greetings", "/sq/learn/gheg"]) for (const inAdvance of [false, true]) assert.equal(runs(url, { inAdvance }), false, url);
  for (const url of ["/tr/translate", "/sq/translate/live"]) assert.equal(runs(url, { inAdvance: true }), false, url);
  for (const url of ["/_next/static/x.js", "/icons/icon-192.png", "/sw.js", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/audio/tts/index.json"]) assert.equal(runs(url), false, url);
});

test("pages that need a session always run it", () => {
  for (const url of ACCOUNT) for (const inAdvance of [false, true]) for (const signedIn of [false, true]) assert.equal(runs(url, { inAdvance, signedIn }), true, url);
  for (const url of ["/tr/translate", "/sq/translate/live"]) for (const signedIn of [false, true]) assert.equal(runs(url, { signedIn }), true, url);
  for (const url of ["/tr/translate", "/tr/learn/greetings"]) for (const inAdvance of [false, true]) assert.equal(runs(url, { signedIn: true, inAdvance }), true, url);
});

test("the language: addresses without one, and a start page in the other one", () => {
  for (const url of ["/", "/learn", "/argo/qysh", "/trx", "/sqx/y"]) assert.equal(runs(url), true, url);
  assert.equal(runs("/tr", { remembers: "sq" }), true);
  assert.equal(runs("/sq", { remembers: "tr" }), true);
  assert.equal(runs("/tr", { remembers: "tr" }), false);
  assert.equal(runs("/tr", { remembers: "sq", inAdvance: true }), false); // would undo the language switch
  assert.equal(runs("/tr/learn", { remembers: "sq" }), false); // deeper links are kept
  assert.equal(runs("/api/notifications"), true);
});

test("every route that asks for a session is in the matcher", () => {
  const areas = /const AUTH_ROUTE = .*?\\\/\(([a-z|]+)\)\(\\\/\|\$\)/.exec(source)?.[1].split("|") ?? [];
  assert.ok(areas.length >= 4, "AUTH_ROUTE not found");
  for (const area of areas) assert.equal(runs(`/tr/${area}`), true, area);
});
