import { describe, expect, it } from "vitest";
import { AuthApiError } from "@supabase/supabase-js";
import { friendlyAuthError } from "./auth-errors";

function apiError(code: string, message = "raw message") {
  return new AuthApiError(message, 400, code);
}

describe("friendlyAuthError", () => {
  it("maps known error codes to plain English", () => {
    expect(friendlyAuthError(apiError("invalid_credentials"))).toMatch(/wrong email or password/i);
    expect(friendlyAuthError(apiError("email_not_confirmed"))).toMatch(/confirm your email/i);
    expect(friendlyAuthError(apiError("user_already_exists"))).toMatch(/already exists/i);
    expect(friendlyAuthError(apiError("weak_password"))).toMatch(/too weak/i);
  });

  it("falls back to the raw message for unknown codes", () => {
    expect(friendlyAuthError(apiError("some_new_code", "a brand new error"))).toBe(
      "a brand new error"
    );
  });

  it("gives a generic message for non-auth errors", () => {
    expect(friendlyAuthError(new Error("boom"))).toMatch(/something went wrong/i);
    expect(friendlyAuthError(null)).toMatch(/something went wrong/i);
  });
});
