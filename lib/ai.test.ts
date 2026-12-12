import { describe, expect, it } from "vitest";
import { isAiMocked, structureResumeFromText, scoreJobMatch } from "./ai";
import { StructuredResumeSchema, EMPTY_STRUCTURED_RESUME } from "./resume/schema";
import { MatchResultSchema } from "./match/schema";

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

describe("lib/ai.ts scoreJobMatch (mock mode)", () => {
  const resume = {
    ...EMPTY_STRUCTURED_RESUME,
    skills: {
      languages: ["Python", "JavaScript"],
      frameworks: ["React"],
      tools: ["Git"],
    },
  };

  it("returns schema-valid results", async () => {
    const result = await scoreJobMatch(resume, {
      title: "Frontend Engineer",
      companyName: "Acme",
      descriptionText: "Looking for someone who knows React and TypeScript.",
    });
    expect(MatchResultSchema.safeParse(result).success).toBe(true);
  });

  it("scores higher when the resume covers the job's skills", async () => {
    const goodMatch = await scoreJobMatch(resume, {
      title: "React Developer",
      companyName: "Acme",
      descriptionText: "You'll use React and Python daily.",
    });
    const poorMatch = await scoreJobMatch(resume, {
      title: "Java Backend Engineer",
      companyName: "Acme",
      descriptionText: "Must know Java, Spring and Kubernetes.",
    });

    expect(goodMatch.score).toBeGreaterThan(poorMatch.score);
    expect(goodMatch.matchingSkills.map((s) => s.toLowerCase())).toContain("react");
    expect(poorMatch.missingSkills.length).toBeGreaterThan(0);
  });

  it("doesn't match 'react' against unrelated words like 'reaction'", async () => {
    // Known-skills list uses plain substring matching on job text, not the
    // resume — this guards the job-side extraction, not the fresher-style
    // word-boundary bug, but worth pinning down explicitly.
    const result = await scoreJobMatch(resume, {
      title: "Customer Support",
      companyName: "Acme",
      descriptionText: "Handle customer reactions and feedback all day.",
    });
    expect(result.matchingSkills.map((s) => s.toLowerCase())).not.toContain("react");
  });
});
