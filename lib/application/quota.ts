import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export const FREE_APPLICATIONS_PER_MONTH = 5;

function startOfMonthIso() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

// Counts applications actually *created* this calendar month — regenerating
// an already-prepared application doesn't count again (it's an update, not
// a new row), only genuinely new ones do.
export async function getMonthlyApplicationUsage(
  supabase: SupabaseServerClient,
  userId: string
) {
  const { count } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", startOfMonthIso());

  return { used: count ?? 0, limit: FREE_APPLICATIONS_PER_MONTH };
}
