import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Uses the service_role key, which bypasses Row Level Security entirely.
// ONLY import this from trusted, server-only code that writes to tables
// regular users shouldn't be able to write to directly (e.g. the shared
// "jobs" table, populated by our own sync job — never from a request a
// browser can trigger with arbitrary input).
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_URL) is not set."
    );
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
