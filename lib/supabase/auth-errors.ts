import { isAuthApiError } from "@supabase/supabase-js";

// Supabase's raw auth error messages are written for developers, not users.
// This maps the error codes we expect to see in a signup/login form to
// plain, actionable English.
export function friendlyAuthError(error: unknown): string {
  if (!isAuthApiError(error)) {
    return "Something went wrong. Please try again.";
  }

  switch (error.code) {
    case "invalid_credentials":
      return "Wrong email or password. Please try again.";
    case "email_not_confirmed":
      return "Please confirm your email first — check your inbox for the confirmation link.";
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists. Try logging in instead.";
    case "weak_password":
      return "That password is too weak — use at least 8 characters, with a mix of letters and numbers.";
    case "over_email_send_rate_limit":
      return "Too many emails requested. Please wait a few minutes and try again.";
    case "same_password":
      return "That's your current password — please choose a different one.";
    case "signup_disabled":
      return "Sign-ups are currently disabled.";
    default:
      return error.message || "Something went wrong. Please try again.";
  }
}
