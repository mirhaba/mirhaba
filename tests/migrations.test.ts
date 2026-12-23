// npm test: Admin → System check can tell when a database update was never applied. This keeps its list complete.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const files = readdirSync(new URL("../supabase/migrations", import.meta.url)).filter((f) => f.endsWith(".sql")).sort();
const list = read("src/lib/admin/migrations.ts");
const probed = new Set([...list.matchAll(/migration: "([^"]+)"/g)].map((m) => `${m[1]}.sql`));

test("every probe names a real migration, and what it looks for is made there", () => {
  assert.ok(probed.size >= 8);
  for (const file of probed) assert.ok(files.includes(file), file);
  for (const [, migration, table, column] of list.matchAll(/migration: "([^"]+)", feature: "[^"]+", table: "([^"]+)", column: "([^"]+)"/g)) {
    const sql = read(`supabase/migrations/${migration}.sql`);
    assert.ok(sql.includes(`public.${table}`) && new RegExp(`\\b${column}\\b`).test(sql), `${migration}: ${table}.${column}`);
  }
});

test("a new migration that creates a table is on the list", () => {
  const first = [...probed].sort()[0];
  const missing = files.filter((f) => f > first && !probed.has(f) && /^create table/im.test(read(`supabase/migrations/${f}`)));
  assert.deepEqual(missing, [], "add a line to PROBES in src/lib/admin/migrations.ts");
});
