// Copies the built-in content (src/content) into the database: adds what's missing and fills empty fields, never overwrites
// edits made in the admin dashboard. Same as Admin → Import.
//
//   npm run db:import            (local database, reads .env.local: everything)
//   npm run db:import -- --new   (only what was added in December 2026: for a database that is in use)
//
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.

import { createClient } from "@supabase/supabase-js";
import { importNewContent, importStarterContent } from "../src/lib/content/starter.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY (run with --env-file=.env.local).");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const report = await (process.argv.includes("--new") ? importNewContent : importStarterContent)(db);
console.log("Imported:", report);
