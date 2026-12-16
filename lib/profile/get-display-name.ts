import type { createClient } from "@/lib/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

// Used wherever the UI needs a friendly name (the sidebar's avatar
// initial/user menu) without fetching the whole profile row — falls back to
// the email's local part if the user hasn't filled in their name yet.
export async function getDisplayName(
  supabase: SupabaseServerClient,
  userId: string,
  fallbackEmail: string | null
): Promise<string> {
  const { data } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .single();

  return data?.full_name || fallbackEmail?.split("@")[0] || "there";
}
