import { describe, expect, it } from "vitest";
import { isAiMocked, structureResumeFromText } from "./ai";
import { StructuredResumeSchema } from "./resume/schema";

describe("lib/ai.ts mock mode", () => {
  it("runs in mock mode when GEMINI_API_KEY is not set", () => {
    expect(process.env.GEMINI_API_KEY).toBeUndefined();
    expect(isAiMocked).toBe(true);
  });

  it("structureResumeFromText returns schema-valid mock data without calling any API", async () => {
    const result = await structureResumeFromText(
      "Ananya Sharma\nananya@example.com\n+91 9876543210\nSkills: Python, React"
    );

    expect(StructuredResumeSchema.safeParse(result).success).toBe(true);
    // Mock mode should surface the detected contact details somewhere, so a
    // human tester can see it's pulling from the real input, not static.
    expect(JSON.stringify(result)).toContain("ananya@example.com");
  });
});
