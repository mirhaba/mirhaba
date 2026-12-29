// npm test: notifications (links, languages, planned times), the pop-up's texts and the Premium gift. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BODY_MAX, cleanLink, fromKosovo, KINDS, linkFor, stateOf, textsIn, TITLE_MAX, toKosovo } from "../src/lib/notifications/model.ts";
import { TEMPLATES } from "../src/app/admin/notifications/templates.ts";
import { INSTALL_BOOT_SCRIPT, INSTALLABLE_EVENT } from "../src/lib/install.ts";
import tr from "../messages/tr.json" with { type: "json" };
import sq from "../messages/sq.json" with { type: "json" };

const SITE = "https://mirhaba.app";

test("links are stored without a language, however they were pasted", () => {
  const cases: [string, string | null][] = [
    ["", ""],
    ["/learn", "/learn"],
    [" /tr/learn ", "/learn"],
    ["/sq", "/"],
    ["/tr", "/"],
    ["https://mirhaba.app/tr/learn/x?a=1", "/learn/x?a=1"],
    ["https://www.mirhaba.app/sq/zhargon/qysh", "/argo/qysh"],
    ["mirhaba.app/sq/help", "/help"],
    ["/translate", "/translate"], // starts with "/tr", but isn't the language
    ["https://instagram.com/mirhaba", "https://instagram.com/mirhaba"],
    ["instagram.com/mirhaba", "https://instagram.com/mirhaba"],
    ["http://instagram.com/x", null],
    ["javascript:alert(1)", null],
    ["//evil.com", null],
    ["/\\evil.com", null],
    ["https://mirhaba.app//evil.com", null],
    ["https://user@evil.com/", null],
    ["learn", null],
  ];
  for (const [raw, expected] of cases) assert.equal(cleanLink(raw, SITE), expected, raw);
});

test("everyone gets the page in their own language", () => {
  assert.deepEqual(linkFor("/learn", "sq"), { href: "/sq/learn", external: false });
  assert.deepEqual(linkFor("/", "tr"), { href: "/tr", external: false });
  assert.deepEqual(linkFor("/argo/qysh", "sq"), { href: "/sq/zhargon/qysh", external: false });
  assert.deepEqual(linkFor("https://instagram.com/x", "tr"), { href: "https://instagram.com/x", external: true });
  assert.equal(linkFor(null, "tr"), null);
  assert.equal(linkFor("//evil.com", "tr"), null);
});

test("a text written in one language only is shown to everyone who gets it", () => {
  const both = { title_tr: "T", body_tr: "t", title_sq: "S", body_sq: "s" };
  assert.deepEqual(textsIn(both, "sq"), { title: "S", body: "s" });
  assert.deepEqual(textsIn({ ...both, title_sq: "", body_sq: "" }, "sq"), { title: "T", body: "t" });
  assert.deepEqual(textsIn({ ...both, body_sq: " " }, "sq"), { title: "T", body: "t" }); // never half of one
});

test("planned times are Kosovo time, in winter and summer", () => {
  assert.equal(fromKosovo("2026-12-31T18:00"), "2026-12-31T17:00:00.000Z");
  assert.equal(fromKosovo("2027-07-01T18:00"), "2027-07-01T16:00:00.000Z");
  // The clock change nights (28 March and 31 October 2027).
  assert.equal(fromKosovo("2027-03-28T01:30"), "2027-03-28T00:30:00.000Z");
  assert.equal(fromKosovo("2027-03-28T03:30"), "2027-03-28T01:30:00.000Z");
  assert.equal(fromKosovo("2027-10-31T04:00"), "2027-10-31T03:00:00.000Z");
  assert.equal(fromKosovo(""), null);
  assert.equal(fromKosovo("tomorrow"), null);
  for (const local of ["2026-12-31T18:00", "2027-07-01T00:05", "2027-01-01T00:00"]) assert.equal(toKosovo(fromKosovo(local)!), local);
});

test("draft, planned, sent", () => {
  assert.equal(stateOf({ publish_at: null, delivered_at: null }), "draft");
  assert.equal(stateOf({ publish_at: "2027-01-01T00:00:00Z", delivered_at: null }), "scheduled");
  assert.equal(stateOf({ publish_at: "2026-01-01T00:00:00Z", delivered_at: "2026-01-01T00:00:00Z" }), "sent");
});

test("the ready texts fit, and their links work", () => {
  assert.equal(new Set(TEMPLATES.map((t) => t.key)).size, TEMPLATES.length);
  for (const t of TEMPLATES) {
    assert.ok(KINDS.includes(t.kind), t.key);
    assert.equal(cleanLink(t.link, SITE), t.link, t.key);
    for (const title of [t.title_tr, t.title_sq]) assert.ok(title && title.length <= TITLE_MAX, t.key);
    for (const body of [t.body_tr, t.body_sq]) assert.ok(body && body.length <= BODY_MAX, t.key);
  }
});

test("the texts exist in both languages, with the same placeholders", () => {
  const leaves = (value: unknown, path = ""): [string, string][] =>
    typeof value === "string" ? [[path, value]] : Object.entries(value as object).flatMap(([k, v]) => leaves(v, `${path}.${k}`));
  for (const part of ["app", "gift", "notifications"] as const) {
    const [a, b] = [leaves(tr[part]), leaves(sq[part])];
    assert.deepEqual(a.map(([key]) => key), b.map(([key]) => key), part);
    a.forEach(([key, text], i) => {
      assert.ok(text.trim() && b[i][1].trim(), key);
      assert.notEqual(text, b[i][1], `${part}${key} is not translated`);
      assert.deepEqual(text.match(/\{\w+\}/g), b[i][1].match(/\{\w+\}/g), key);
    });
  }
  // What the site itself writes when Premium is given fits into a notification.
  for (const { notifications: n } of [tr, sq]) {
    for (const title of [n.premiumTitle, n.giftTitle]) assert.ok(title.length <= TITLE_MAX);
    for (const body of [n.premiumBody, n.giftBody]) assert.ok(body.includes("{date}") && body.length < BODY_MAX - 30);
  }
  assert.equal(tr.faq.items.length, sq.faq.items.length);
});

test("the browser's offer to install is caught before the app has loaded", () => {
  const events: Record<string, (e: unknown) => void> = {};
  const fired: string[] = [];
  const window: Record<string, unknown> = {};
  let prevented = false;
  new Function("window", "addEventListener", "dispatchEvent", "Event", INSTALL_BOOT_SCRIPT)(
    window,
    (name: string, run: (e: unknown) => void) => (events[name] = run),
    (e: { type: string }) => fired.push(e.type),
    class {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    },
  );
  const offer = { preventDefault: () => (prevented = true) };
  events.beforeinstallprompt(offer);
  assert.equal(window.__mirhabaInstall, offer);
  assert.ok(prevented);
  assert.deepEqual(fired, [INSTALLABLE_EVENT]);
  // …and the layout really has the script, in <head>.
  const layout = readFileSync(new URL("../src/app/[lang]/layout.tsx", import.meta.url), "utf8");
  assert.ok(layout.indexOf("INSTALL_BOOT_SCRIPT }") > 0 && layout.indexOf("INSTALL_BOOT_SCRIPT }") < layout.indexOf("</head>"));
});
