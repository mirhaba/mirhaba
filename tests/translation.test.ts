// npm test: glossary matching/injection and the regression set's own consistency. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { slang } from "../src/content/slang.ts";
import { buildRequestBody, buildUserMessage, matchGlossary, SYSTEM } from "../src/lib/translate/engine.ts";
import { checkOutput, chrF, copiedWords, type EvalCase } from "../evals/translation/checks.ts";

const cases = (JSON.parse(readFileSync(new URL("../evals/translation/cases.json", import.meta.url), "utf8")) as { cases: EvalCase[] }).cases;
const terms = (text: string) => matchGlossary(text, slang).map((e) => e.term.text);

test("argo → zhargon is in the glossary", () => {
  const argo = slang.find((e) => e.slug === "argo");
  assert.ok(argo);
  assert.equal(argo.sqStandard, "zhargon");
});

test("the glossary matches argo in every form, so it reaches the prompt", () => {
  for (const text of ["Kosova'da Arnavutça, argo dahil", "Argoyu nereden öğrendin?", "Bu argodan geliyor", "ARGO"]) {
    assert.ok(terms(text).includes("argo"), text);
  }
  const message = buildUserMessage({
    text: "Kosova'da Arnavutça, argo dahil",
    direction: "tr-sq",
    variant: "kosovan",
    uiLang: "tr",
    glossary: matchGlossary("Kosova'da Arnavutça, argo dahil", slang),
  });
  assert.match(message, /Glossary/);
  assert.match(message, /"argo".*zhargon/);
});

test("the glossary goes into the request sent to the model", () => {
  const body = buildRequestBody("model", {
    text: "Naber kanka?",
    direction: "tr-sq",
    variant: "kosovan",
    uiLang: "tr",
    glossary: matchGlossary("Naber kanka?", slang),
  });
  const user = body.messages.find((m) => m.role === "user")!.content;
  assert.match(user, /"kanka"/);
  assert.match(user, /"naber"/);
});

test("Gheg: its own note and words, and nothing changes for the other two", () => {
  const ask = (variant: "standard" | "gheg" | "kosovan", text = "Naber?") =>
    buildUserMessage({ text, direction: "tr-sq", variant, uiLang: "tr", glossary: matchGlossary(text, slang, { direction: "tr-sq", variant }) });
  assert.match(ask("gheg"), /into Gheg Albanian/);
  assert.match(ask("gheg"), /Never write "jom, kom/);
  for (const variant of ["standard", "kosovan"] as const) assert.doesNotMatch(ask(variant), /Gheg "|Target style "Gheg/);
  assert.match(ask("gheg", "Şimdi geliyorum"), /Gheg "tash"/);
});

test("words that are only good to understand never tell the model what to write", () => {
  const to = (text: string, direction: "tr-sq" | "sq-tr") => matchGlossary(text, slang, { direction, variant: "kosovan" }).map((e) => e.slug);
  for (const [text, slug] of [["Sabah görüşürüz", "sabah"], ["Kusura bakma, geç kaldım", "kusur"], ["Pazar günü gelirim", "pazar"], ["Burada bekle", "qitu"], ["Hesap açmak istiyorum", "hesap"]]) {
    assert.ok(!to(text, "tr-sq").includes(slug), text);
  }
  for (const [text, slug] of [["Nalu qitu", "qitu"], ["Le kusurin", "kusur"], ["Çka asht kjo", "asht"], ["Osht' top!", "top"]]) assert.ok(to(text, "sq-tr").includes(slug), text);
});

test("ordinary Turkish words never pull an Albanian look-alike into the prompt", () => {
  // "ve" is an egg in Prishtina, "sen" a thing, "top" great, "na" we.
  const everyday = "ve sen ben biz siz o bu şu ne kim da de mi çok az var yok gel git al ver dal kal as at et it on üç su ay yaz kış top tel kos sok koş şok dur bak her hep hiç iki gün yol iş ev el göz baş".split(" ");
  for (const variant of ["standard", "kosovan", "gheg"] as const) {
    const wrong = everyday.flatMap((word) =>
      matchGlossary(word, slang, { direction: "tr-sq", variant })
        .filter((e) => !e.tr.toLocaleLowerCase("tr").split(/[^\p{L}]+/u).includes(word))
        .map((e) => `${variant}: ${word} → ${e.slug}`),
    );
    assert.deepEqual(wrong, []);
  }
});

test("short glossary words only match whole words", () => {
  assert.ok(!terms("Nerede kaldın?").includes("çka"));
  assert.ok(!terms("abiye elbise").includes("abi"));
  assert.ok(terms("Abi, kapıdayım.").includes("abi"));
});

test("the system prompt forbids copying or Albanianising Turkish words", () => {
  assert.match(SYSTEM, /never "Albanianise"/);
  assert.match(SYSTEM, /natural Kosovan equivalent/);
  assert.match(SYSTEM, /"argë" is not a word/);
});

test("the regression set: 58 + 58 cases, unique ids, the argo case included", () => {
  assert.equal(cases.filter((c) => c.direction === "tr-sq").length, 58);
  assert.equal(cases.filter((c) => c.direction === "sq-tr").length, 58);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
  const argo = cases.find((c) => c.source === "Kosova'da Arnavutça, argo dahil");
  assert.equal(argo?.expected, "Shqipja e Kosovës, edhe me zhargon");
});

test("every expected translation passes its own checks", () => {
  for (const c of cases) assert.deepEqual(checkOutput(c, c.expected), [], `${c.id}: ${c.expected}`);
});

test("the checks catch the original bug", () => {
  const c = cases.find((x) => x.id === "tr-sq-001")!;
  const failures = checkOutput(c, "Shqipja në Kosovë, përfshirë argë");
  assert.ok(failures.some((f) => f.check === "mustInclude" && f.detail === "zhargon"));
  assert.ok(failures.some((f) => f.check === "mustNotInclude" && f.detail === "argë"));
  assert.ok(copiedWords("argo dahil", "edhe argë").length > 0);
  assert.ok(chrF(c.expected, c.expected) > 0.99);
});
