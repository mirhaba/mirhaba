// The list of sounds in public/sw.js: an old saved list made every new sound silent after an update (30 December 2026).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

const ORIGIN = "https://mirhaba.app";
const LIST = `${ORIGIN}/audio/tts/index.json`;

/** The service worker with one cache in memory. `net`: what the server answers now, or null without a connection. */
function worker(saved: Record<string, string>, net: () => string | null) {
  const store = new Map(Object.entries(saved));
  const urlOf = (key: string | { url: string }) => new URL(typeof key === "string" ? key : key.url, ORIGIN).href;
  const cache = {
    match: async (key: string | { url: string }, { ignoreSearch = false } = {}) => {
      const bare = (url: string) => (ignoreSearch ? url.split("?")[0] : url);
      const hit = [...store].find(([url]) => bare(url) === bare(urlOf(key)));
      return hit && new Response(hit[1]);
    },
    put: async (key: string | { url: string }, response: Response) => void store.set(urlOf(key), await response.text()),
    keys: async () => [...store.keys()].map((url) => ({ url })),
    delete: async (key: { url: string }) => store.delete(urlOf(key)),
  };
  const listeners: Record<string, (event: unknown) => void> = {};
  const self = { location: new URL(ORIGIN), addEventListener: (type: string, run: (event: unknown) => void) => (listeners[type] = run) };
  const fetch = async () => {
    const body = net();
    if (body === null) throw new TypeError("offline");
    return new Response(body);
  };
  runInContext(readFileSync("public/sw.js", "utf8"), createContext({ self, caches: { open: async () => cache }, fetch, URL, Response, setTimeout }));
  const get = async (url: string) => {
    let answer: Promise<Response> | undefined;
    const later: Promise<unknown>[] = [];
    listeners.fetch({
      request: { url, method: "GET", mode: "cors", headers: new Headers() },
      respondWith: (response: Promise<Response>) => (answer = response),
      waitUntil: (work: Promise<unknown>) => later.push(work),
    });
    const text = await (await answer!).text();
    await Promise.all(later);
    return text;
  };
  return { get, saved: () => [...store.keys()] };
}

test("after an update the new list of sounds is used at once, and only that one is kept", async () => {
  const sw = worker({ [LIST]: "old", [`${LIST}?v=1`]: "old" }, () => "new");
  assert.equal(await sw.get(`${LIST}?v=2`), "new");
  assert.deepEqual(sw.saved(), [`${LIST}?v=2`]);
});

test("the same list is not downloaded again, and offline an older one is better than none", async () => {
  assert.equal(await worker({ [`${LIST}?v=2`]: "saved" }, () => "again").get(`${LIST}?v=2`), "saved");
  assert.equal(await worker({ [`${LIST}?v=1`]: "older" }, () => null).get(`${LIST}?v=2`), "older");
});
