import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { checkLimit } from "@/lib/rate-limit";

/**
 * What only the server may read (no API role can): the Premium waitlist entry, and the page views counted while
 * signed in. Filtered by the verified user, never by anything from the request.
 */
async function serverOnlyData(user: { id: string; email?: string }) {
  const db = createAdminClient();
  const entry = "email, lang, created_at";
  const [byAccount, byEmail, visits] = await Promise.all([
    db.from("premium_waitlist").select(entry).eq("user_id", user.id),
    db.from("premium_waitlist").select(entry).eq("email", (user.email ?? "").toLowerCase()),
    db.from("page_views").select("created_at, path, device, browser, os, country, referrer_host").eq("user_id", user.id).order("created_at").limit(10_000),
  ]);
  for (const { error } of [byAccount, byEmail, visits]) if (error) console.error("data export", error.message);
  const waitlist = [...(byAccount.data ?? []), ...(byEmail.data ?? [])];
  return {
    premium_waitlist: [...new Map(waitlist.map((row) => [row.email, row])).values()],
    page_views: visits.data ?? [],
  };
}

/** GDPR right of access: everything we hold about the signed-in user, as a JSON download. */
export async function GET() {
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  if (!(await checkLimit("exportUser", auth.user.id))) {
    return NextResponse.json({ error: "too_many_requests" }, { status: 429 });
  }

  const [{ data, error }, serverOnly] = await Promise.all([supabase.rpc("export_my_data"), serverOnlyData(auth.user)]);
  if (error) return NextResponse.json({ error: "export_failed" }, { status: 500 });

  const body = JSON.stringify(
    { account: { id: auth.user.id, email: auth.user.email, created_at: auth.user.created_at }, ...(data as object), ...serverOnly },
    null,
    2,
  );
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mirhaba-data-${date}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
