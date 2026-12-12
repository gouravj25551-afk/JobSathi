import { describe, expect, it } from "vitest";
import { renderResumePdf } from "./render-pdf";
import { EMPTY_STRUCTURED_RESUME } from "./schema";

describe("renderResumePdf", () => {
  it("produces a valid PDF for a minimal resume", async () => {
    const bytes = await renderResumePdf(
      { fullName: "Ananya Sharma", email: "ananya@example.com", phone: "9876543210" },
      EMPTY_STRUCTURED_RESUME
    );

    expect(bytes.length).toBeGreaterThan(100);
    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
  });

  it("handles a resume with long bullets and many sections without throwing", async () => {
    const resume = {
      ...EMPTY_STRUCTURED_RESUME,
      skills: { languages: ["Python"], frameworks: ["React"], tools: ["Git"] },
      projects: [
        {
          name: "Campus Event Finder",
          tech: ["React", "Node.js", "MongoDB"],
          bullets: [
            "Built a web app for students to discover and RSVP to campus events, used by over 400 students across three semesters, with search and category filters that cut average search time significantly.",
          ],
          links: [],
        },
      ],
      achievements: Array.from({ length: 20 }, (_, i) => `Achievement number ${i + 1}`),
    };

    const bytes = await renderResumePdf(
      { fullName: "Ananya Sharma", email: "a@example.com", phone: "9876543210" },
      resume
    );
    expect(bytes.length).toBeGreaterThan(100);
  });
});
