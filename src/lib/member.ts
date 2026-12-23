import "server-only";
import { Outage } from "@/lib/supabase/outage";
import { createClient } from "@/lib/supabase/server";

/** Who is asking? Translating and speech recognition need an account that accepted the terms (16+). */
export async function requireMember(): Promise<{ userId: string; error?: undefined } | { userId?: undefined; error: "auth" | "consent" }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "auth" };
  const { data: profile, error } = await supabase.from("profiles").select("age_confirmed_at").eq("id", auth.user.id).maybeSingle();
  if (error) throw new Outage(error.message); // unknown isn't "not accepted yet"
  return profile?.age_confirmed_at ? { userId: auth.user.id } : { error: "consent" };
}
