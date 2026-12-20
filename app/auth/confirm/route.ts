import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { safeNextPath } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

// Handles both the "confirm your signup" link and the "reset your password"
// link. Supabase can send people here in two ways:
//
//   ?code=...                 its default emails (the only kind you get
//                             until you set up your own email sender).
//                             Only works in the browser that signed up,
//                             because that browser holds the matching secret.
//   ?token_hash=...&type=...  our custom email templates. Works anywhere.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNextPath(searchParams.get("next"));

  if (code || (tokenHash && type)) {
    const supabase = await createClient();
    const { error } =
      tokenHash && type
        ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
        : await supabase.auth.exchangeCodeForSession(code!);

    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
  }

  return NextResponse.redirect(
    new URL("/login?error=confirmation_failed", origin)
  );
}
