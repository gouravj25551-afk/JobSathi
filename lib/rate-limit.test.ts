import { describe, expect, it, vi } from "vitest";
import { checkAndRecordRateLimit } from "./rate-limit";

// A minimal fake of the Supabase query-builder chain used by
// checkAndRecordRateLimit: .from().select().eq().eq().gte() resolves to a
// count, and .from().insert() is spied on separately.
function fakeSupabase({ count, insert = vi.fn().mockResolvedValue({}) }: { count: number; insert?: ReturnType<typeof vi.fn> }) {
  const selectChain = {
    eq: () => selectChain,
    gte: () => Promise.resolve({ count }),
  };
  return {
    from: () => ({
      select: () => selectChain,
      insert,
    }),
  };
}

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

describe("checkAndRecordRateLimit", () => {
  it("allows the call and records it when under the limit", async () => {
    const insert = vi.fn().mockResolvedValue({});
    const { createClient } = await import("@/lib/supabase/server");
    vi.mocked(createClient).mockResolvedValue(
      fakeSupabase({ count: 2, insert }) as never
    );

    const result = await checkAndRecordRateLimit("user-1", "job-match");

    expect(result.allowed).toBe(true);
    expect(insert).toHaveBeenCalledWith({ user_id: "user-1", route: "job-match" });
  });

  it("blocks the call once the window's limit is reached", async () => {
    const insert = vi.fn().mockResolvedValue({});
    const { createClient } = await import("@/lib/supabase/server");
    // job-match's limit is 60 per hour (see LIMITS in rate-limit.ts)
    vi.mocked(createClient).mockResolvedValue(
      fakeSupabase({ count: 60, insert }) as never
    );

    const result = await checkAndRecordRateLimit("user-1", "job-match");

    expect(result.allowed).toBe(false);
    expect(result.error).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });
});
