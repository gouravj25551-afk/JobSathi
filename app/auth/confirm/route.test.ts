import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const verifyOtp = vi.fn();
const exchangeCodeForSession = vi.fn();
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { verifyOtp, exchangeCodeForSession } }),
}));

import { GET } from "./route";

async function visit(query: string) {
  const response = await GET(
    new NextRequest(`http://localhost:3000/auth/confirm${query}`)
  );
  return response.headers.get("location");
}

const FAILED = "http://localhost:3000/login?error=confirmation_failed";

describe("/auth/confirm", () => {
  beforeEach(() => {
    verifyOtp.mockReset().mockResolvedValue({ error: null });
    exchangeCodeForSession.mockReset().mockResolvedValue({ error: null });
  });

  it("accepts the code from Supabase's default emails", async () => {
    expect(await visit("?code=abc&next=/onboarding")).toBe(
      "http://localhost:3000/onboarding"
    );
    expect(exchangeCodeForSession).toHaveBeenCalledWith("abc");
  });

  it("accepts the token_hash from custom email templates", async () => {
    expect(await visit("?token_hash=xyz&type=email")).toBe(
      "http://localhost:3000/dashboard"
    );
    expect(verifyOtp).toHaveBeenCalledWith({ type: "email", token_hash: "xyz" });
  });

  it("sends bad or empty links back to login", async () => {
    exchangeCodeForSession.mockResolvedValue({ error: new Error("expired") });
    expect(await visit("?code=old")).toBe(FAILED);
    expect(await visit("")).toBe(FAILED);
  });

  it("never redirects to another website", async () => {
    expect(await visit("?code=abc&next=//evil.com")).toBe(
      "http://localhost:3000/dashboard"
    );
  });
});
