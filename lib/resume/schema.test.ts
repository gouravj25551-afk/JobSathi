import { describe, expect, it } from "vitest";
import { StructuredResumeSchema } from "./schema";

describe("StructuredResumeSchema", () => {
  it("accepts a fully filled-in resume", () => {
    const result = StructuredResumeSchema.safeParse({
      education: [
        {
          institution: "SRM Institute",
          degree: "B.Tech",
          field: "CS",
          startYear: "2021",
          endYear: "2025",
          details: "",
        },
      ],
      skills: { languages: ["Python"], frameworks: ["React"], tools: ["Git"] },
      projects: [
        { name: "Campus Finder", tech: ["React"], bullets: ["Built it"], links: [] },
      ],
      experience: [],
      achievements: ["Hackathon finalist"],
      certifications: [],
    });

    expect(result.success).toBe(true);
  });

  it("fills in missing optional arrays with defaults", () => {
    const result = StructuredResumeSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.education).toEqual([]);
      expect(result.data.skills).toEqual({
        languages: [],
        frameworks: [],
        tools: [],
      });
      expect(result.data.achievements).toEqual([]);
    }
  });

  it("rejects a project missing its required name field", () => {
    const result = StructuredResumeSchema.safeParse({
      projects: [{ tech: [], bullets: [], links: [] }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects the wrong type for skills", () => {
    const result = StructuredResumeSchema.safeParse({
      skills: "Python, React",
    });
    expect(result.success).toBe(false);
  });
});
