import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// For API routes called from the Chrome extension, which can't send our
// website's cookies — it authenticates with a bearer token instead (see
// app/api/extension/login/route.ts). Creates a client whose requests carry
// that token, so Row Level Security evaluates as that user, same as the
// cookie-based client does for the website.
export function createBearerClient(accessToken: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  return createSupabaseClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length);
}

// Verifies the token against Supabase Auth and returns a client scoped to
// that user, or null if the token is missing/invalid.
export async function getBearerUser(request: Request) {
  const token = getBearerToken(request);
  if (!token) return null;

  const supabase = createBearerClient(token);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;

  return { userId: data.user.id, email: data.user.email ?? "", supabase };
}
