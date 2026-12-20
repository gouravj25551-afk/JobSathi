import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safe-next";

describe("safeNextPath", () => {
  it("keeps pages on our own site", () => {
    expect(safeNextPath("/onboarding")).toBe("/onboarding");
    expect(safeNextPath("/jobs/1?tab=a#top")).toBe("/jobs/1?tab=a#top");
  });

  it("uses the fallback when there is nothing to go to", () => {
    expect(safeNextPath(null)).toBe("/dashboard");
    expect(safeNextPath("", "/login")).toBe("/login");
  });

  it.each([
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/.//evil.com",
    "javascript:alert(1)",
  ])("refuses to leave our site: %s", (next) => {
    expect(safeNextPath(next)).toBe("/dashboard");
  });
});
