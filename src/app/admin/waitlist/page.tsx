import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionForm } from "../_ui/form";
import { dateOnly } from "../_ui/time";
import { Card, PageHeader } from "../_ui/ui";
import { removeFromWaitlist } from "./actions";

export const metadata = { title: "Premium waitlist" };
export const instant = false;

type Row = { email: string; lang: "tr" | "sq"; user_id: string | null; created_at: string };

export default async function WaitlistPage() {
  await requireAdmin();
  const { data, error } = await createAdminClient()
    .from("premium_waitlist")
    .select("email, lang, user_id, created_at")
    .order("created_at", { ascending: false })
    .limit(2000);
  const rows = (data ?? []) as Row[];
  const count = (lang: Row["lang"]) => rows.filter((r) => r.lang === lang).length;

  return (
    <>
      <PageHeader
        title="Premium waitlist"
        description={`People who tapped "Tell me when it launches" on the pricing page. ${rows.length} in total (${count("tr")} Turkish, ${count("sq")} Albanian).`}
      />
      {error && <p className="mb-4 rounded-xl bg-accent-soft px-4 py-3 text-accent-text">Could not load the list: {error.message}</p>}

      {rows.length > 0 && (
        <Card title="All addresses" description="Select all and paste into your email tool (BCC) when Premium launches. Each address may be used for that one message only." className="mb-4">
          <textarea readOnly aria-label="All addresses" rows={4} value={rows.map((r) => r.email).join(", ")} className="w-full rounded-xl bg-surface-2 p-3 font-mono text-[13px] ring-1 ring-hairline" />
        </Card>
      )}

      <Card>
        {rows.length === 0 ? (
          <p className="text-[15px] text-muted">Nobody yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="text-muted">
                <tr>
                  <th className="pb-2 font-medium">Email</th>
                  <th className="pb-2 font-medium">Language</th>
                  <th className="pb-2 font-medium">Account</th>
                  <th className="pb-2 font-medium">Joined</th>
                  <th className="relative pb-2">
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.email} className="border-t border-hairline">
                    <td className="py-2 [overflow-wrap:anywhere]">{r.email}</td>
                    <td className="py-2 uppercase">{r.lang}</td>
                    <td className="py-2">{r.user_id ? "Yes" : "No"}</td>
                    <td className="py-2 whitespace-nowrap tabular-nums">{dateOnly(r.created_at)}</td>
                    <td className="py-2">
                      <ActionForm action={removeFromWaitlist} submitLabel="Remove" danger inline confirm={`Take ${r.email} off the list?`} className="justify-end">
                        <input type="hidden" name="email" value={r.email} />
                      </ActionForm>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
