import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Call this fresh inside every Server Component / Server Action / Route
// Handler that needs Supabase — cookies() is request-scoped, so the client
// can't be created once and reused across requests.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component during rendering — ignore.
            // Session refresh still happens in middleware, which can set
            // cookies on the response.
          }
        },
      },
    }
  );
}

// Friendly guard for Server Actions that hit Supabase — call this first and
// bail out with the returned message instead of letting the real client
// throw "URL and Key are required" at the user.
export function supabaseNotConfiguredError(): string | null {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return "Supabase isn't configured yet. See WAITING_FOR_YOU.md for setup steps.";
  }
  return null;
}

// Verifies the session's JWT (safe, unlike reading it unverified) and
// returns the signed-in user's id + email, or null if signed out (or if
// Supabase isn't configured yet — see WAITING_FOR_YOU.md).
export async function getAuthClaims() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) return null;

  return { userId: data.claims.sub, email: data.claims.email as string };
}
