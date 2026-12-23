// npm test: what happens when Groq is full or down. Small local servers play Groq and Cloudflare; no real calls.

import { after, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import {
  buildCloudflareBody,
  buildRequestBody,
  cloudflare,
  DEFAULT_MODEL,
  groq,
  runTranslation,
  translateWithBackup,
  TranslationRefused,
  TranslationUnavailable,
  type Provider,
  type TranslationRequest,
} from "../src/lib/translate/engine.ts";

const request: TranslationRequest = { text: "Nasılsın?", direction: "tr-sq", variant: "kosovan", uiLang: "tr", glossary: [] };

type Answer = { status?: number; content?: unknown; body?: unknown; finish?: string; refusal?: string; hang?: boolean };
const servers: ReturnType<typeof createServer>[] = [];
after(() => {
  for (const s of servers) {
    s.closeAllConnections();
    s.close();
  }
});

/** A provider that gives these answers in turn (the last one again and again) and remembers what it was asked. */
async function fake(make: () => Provider, ...answers: Answer[]) {
  const asked: { auth?: string; body: Record<string, unknown> }[] = [];
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const a = answers[Math.min(asked.length, answers.length - 1)];
    asked.push({ auth: req.headers.authorization, body: JSON.parse(raw) });
    if (a.hang) return;
    res.writeHead(a.status ?? 200, { "Content-Type": "application/json" });
    const message = { content: a.content ?? null, refusal: a.refusal ?? null };
    res.end(JSON.stringify(a.body ?? { choices: [{ finish_reason: a.finish ?? "stop", message }], usage: { prompt_tokens: 10, completion_tokens: 5 } }));
  });
  servers.push(server);
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return { provider: { ...make(), endpoint: `http://127.0.0.1:${(server.address() as AddressInfo).port}/` }, asked };
}
const fakeGroq = (...a: Answer[]) => fake(() => groq("groq-key"), ...a);
const fakeCloudflare = (...a: Answer[]) => fake(() => cloudflare("account", "cf-token"), ...a);

const json = (translation: string) => JSON.stringify({ translation, notes: [{ term: "qysh", meaning: "nasıl" }] });
const groqFull: Answer = { status: 429, body: { error: { message: "Rate limit reached on requests per day (RPD): Limit 100, Used 100" } } };
const cloudflareFull: Answer = { status: 429, body: { errors: [{ code: 3036, message: "You have used up your daily free allocation of 10,000 neurons." }] } };

test("while Groq answers, Cloudflare is never asked", async () => {
  const [g, c] = [await fakeGroq({ content: json("Qysh je?") }), await fakeCloudflare({ content: json("no") })];
  const result = await translateWithBackup(request, [g.provider, c.provider]);
  assert.equal(result.translation, "Qysh je?");
  assert.equal(result.provider, "groq");
  assert.deepEqual([result.inputTokens, result.outputTokens], [10, 5]);
  assert.equal(c.asked.length, 0);
});

test("when Groq is full, Cloudflare translates at once", async () => {
  const [g, c] = [await fakeGroq(groqFull), await fakeCloudflare({ content: json("Qysh je?") })];
  const reasons: string[] = [];
  const start = Date.now();
  const result = await translateWithBackup(request, [g.provider, c.provider], { onFailure: (r) => reasons.push(r) });
  assert.equal(result.provider, "cloudflare");
  assert.equal(result.translation, "Qysh je?");
  assert.deepEqual(result.notes, [{ term: "qysh", meaning: "nasıl" }]);
  assert.equal(g.asked.length, 1);
  assert.ok(Date.now() - start < 900, "doesn't wait for Groq first");
  assert.deepEqual(reasons, ["groq 429"]);
  assert.equal(c.asked[0].auth, "Bearer cf-token"); // each key only goes to its own provider
  assert.equal(g.asked[0].auth, "Bearer groq-key");
});

test("Groq down, too slow, a revoked key or an unusable answer: Cloudflare takes over too", async () => {
  for (const problem of [{ status: 503 }, { hang: true }, { status: 401 }, { status: 400 }, { content: "sorry" }, { content: json("x"), finish: "length" }] as Answer[]) {
    const [g, c] = [await fakeGroq(problem), await fakeCloudflare({ content: json("Qysh je?") })];
    const result = await translateWithBackup(request, [g.provider, c.provider], { timeoutMs: 300 });
    assert.equal(result.provider, "cloudflare", JSON.stringify(problem));
  }
});

test("the reason for the log never contains text", async () => {
  const [g, c] = [await fakeGroq({ status: 400, body: { error: { failed_generation: "SECRET" } } }), await fakeCloudflare({ content: json("ok") })];
  const reasons: string[] = [];
  await translateWithBackup(request, [g.provider, c.provider], { onFailure: (r) => reasons.push(r) });
  assert.deepEqual(reasons, ["groq 400"]);
});

test("a refusal is final: the text isn't sent to anyone else", async () => {
  const [g, c] = [await fakeGroq({ refusal: "no" }), await fakeCloudflare({ content: json("no") })];
  await assert.rejects(translateWithBackup(request, [g.provider, c.provider]), TranslationRefused);
  assert.equal(c.asked.length, 0);
});

test('both full, or the backup set up wrongly: "busy", not a crash', async () => {
  for (const second of [cloudflareFull, { status: 401 }] as Answer[]) {
    const [g, c] = [await fakeGroq(groqFull), await fakeCloudflare(second)];
    await assert.rejects(translateWithBackup(request, [g.provider, c.provider]), TranslationUnavailable);
  }
});

test("without a backup Groq still gets its second try; without any provider it is an error", async () => {
  const g = await fakeGroq({ status: 503 }, { content: json("Qysh je?") });
  assert.equal((await translateWithBackup(request, [g.provider])).translation, "Qysh je?");
  assert.equal(g.asked.length, 2);
  await assert.rejects(translateWithBackup(request, []), /no translation provider/);
});

test("Cloudflare is asked for the same model, with the same text and instructions", () => {
  const { model, endpoint } = cloudflare("abc/../x", "t");
  assert.equal(model, `@cf/${DEFAULT_MODEL}`);
  assert.ok(endpoint.startsWith("https://api.cloudflare.com/client/v4/accounts/abc%2F..%2Fx/ai/v1/"));
  const [mine, theirs] = [buildCloudflareBody(model, request), buildRequestBody(DEFAULT_MODEL, request)];
  assert.ok(mine.messages[0].content.startsWith(theirs.messages[0].content));
  assert.equal(mine.messages[1].content, theirs.messages[1].content);
  assert.equal(mine.max_tokens, theirs.max_completion_tokens); // its default of 256 would cut answers off
});

test("Cloudflare may reject the extra settings: asked again without them", async () => {
  const c = await fakeCloudflare({ status: 400 }, { content: json("Qysh je?") });
  assert.equal((await runTranslation(request, c.provider)).translation, "Qysh je?");
  assert.ok("response_format" in c.asked[0].body);
  assert.deepEqual(Object.keys(c.asked[1].body).sort(), ["max_tokens", "messages", "model", "temperature"]);
});

test("answers from a model without a strict schema are understood", async () => {
  const shapes = ["```json\n" + json("Qysh je?") + "\n```", "Here it is: " + json("Qysh je?"), { translation: "Qysh je?", notes: [] }, '{"translation":"Qysh je?"}'];
  for (const content of shapes) {
    const c = await fakeCloudflare({ content });
    assert.equal((await runTranslation(request, c.provider)).translation, "Qysh je?", JSON.stringify(content));
  }
});
