import { describe, expect, it } from "vitest";
import { getMonthlyApplicationUsage, FREE_APPLICATIONS_PER_MONTH } from "./quota";

// Minimal fake of the Supabase chain used here:
// .from().select().eq().gte() resolves to a count.
function fakeSupabase(count: number) {
  const chain = {
    eq: () => chain,
    gte: () => Promise.resolve({ count }),
  };
  return { from: () => ({ select: () => chain }) } as never;
}

describe("getMonthlyApplicationUsage", () => {
  it("reports the count and the fixed monthly limit", async () => {
    const usage = await getMonthlyApplicationUsage(fakeSupabase(3), "user-1");
    expect(usage).toEqual({ used: 3, limit: FREE_APPLICATIONS_PER_MONTH });
  });

  it("defaults to 0 used when the query returns no count", async () => {
    const usage = await getMonthlyApplicationUsage(
      { from: () => ({ select: () => ({ eq: () => ({ gte: () => Promise.resolve({ count: null }) }) }) }) } as never,
      "user-1"
    );
    expect(usage.used).toBe(0);
  });
});
