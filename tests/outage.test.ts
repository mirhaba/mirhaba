// npm test: what happens when Supabase is down. Nothing may wait for ever, and "no answer" is not "signed out".

import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { AuthRetryableFetchError, AuthSessionMissingError, createClient } from "@supabase/supabase-js";
import { fetchWithin, identifyStrictly, Outage, within } from "../src/lib/supabase/outage.ts";

const never = new Promise<never>(() => {});

test("an answer in time is passed on, a late one becomes an outage", async () => {
  assert.equal(await within(Promise.resolve(7), 50), 7);
  await assert.rejects(within(never, 20), Outage);
  await assert.rejects(within(Promise.reject(new Error("other")), 50), /other/);
});

test("a request to a server that hangs is given up", async () => {
  const server = createServer(() => {}); // accepts, never answers
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
  const start = Date.now();
  await assert.rejects(fetchWithin(80)(url));
  assert.ok(Date.now() - start < 2000);
  // The caller's own abort still works.
  const own = new AbortController();
  setTimeout(() => own.abort(), 20);
  await assert.rejects(fetchWithin(60_000)(url, { signal: own.signal }));
  server.closeAllConnections();
  server.close();
});

test("signed in, signed out and no answer are three different things", async () => {
  const client = (answer: () => Promise<unknown>) => identifyStrictly({ auth: { getUser: answer } } as unknown as Parameters<typeof identifyStrictly>[0]);
  const user = { id: "u1" };
  assert.deepEqual((await client(async () => ({ data: { user }, error: null })).auth.getUser()).data.user, user);
  assert.equal((await client(async () => ({ data: { user: null }, error: new AuthSessionMissingError() })).auth.getUser()).data.user, null);
  await assert.rejects(client(async () => ({ data: { user: null }, error: new AuthRetryableFetchError("fetch failed", 0) })).auth.getUser(), Outage);
});

test("a real client without a session doesn't even ask", async () => {
  // Port 9 answers nobody: if this made a request, it would be an outage.
  const db = identifyStrictly(createClient("http://127.0.0.1:9", "key", { auth: { persistSession: false, autoRefreshToken: false } }));
  assert.equal((await db.auth.getUser()).data.user, null);
  await assert.rejects(db.auth.getUser("some.jwt.token"), Outage);
});
