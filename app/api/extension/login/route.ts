import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { friendlyAuthError } from "@/lib/supabase/auth-errors";
import { supabaseNotConfiguredError } from "@/lib/supabase/server";

// Logs the extension's popup in with the user's JobSathi email/password and
// returns a bearer token — the only credentials the extension ever sees are
// the ones the user types directly into our own popup, never the job site's.
export async function POST(request: NextRequest) {
  const configError = supabaseNotConfiguredError();
  if (configError) {
    return NextResponse.json({ error: configError }, { status: 503 });
  }

  const { email, password } = await request.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    return NextResponse.json({ error: friendlyAuthError(error) }, { status: 401 });
  }

  return NextResponse.json({
    accessToken: data.session.access_token,
    expiresAt: data.session.expires_at,
  });
}
