import { describe, it, expect } from "vitest";
import { deriveTruthCheckStatus, EMPTY_TRUTH_CHECK } from "./schema";

describe("deriveTruthCheckStatus", () => {
  it("returns 'passed' when nothing was flagged", () => {
    expect(deriveTruthCheckStatus(EMPTY_TRUTH_CHECK)).toBe("passed");
  });

  it("returns 'flagged' when a resume bullet was flagged", () => {
    expect(
      deriveTruthCheckStatus({
        ...EMPTY_TRUTH_CHECK,
        flaggedResumeBullets: ["Led a team of 10 engineers"],
      })
    ).toBe("flagged");
  });

  it("returns 'flagged' when only a cover letter phrase was flagged", () => {
    expect(
      deriveTruthCheckStatus({
        ...EMPTY_TRUTH_CHECK,
        flaggedCoverLetterPhrases: ["5 years of experience"],
      })
    ).toBe("flagged");
  });

  it("returns 'flagged' when only a screening phrase was flagged", () => {
    expect(
      deriveTruthCheckStatus({
        ...EMPTY_TRUTH_CHECK,
        flaggedScreeningPhrases: ["fluent in 5 languages"],
      })
    ).toBe("flagged");
  });
});
