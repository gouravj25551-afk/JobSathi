import { describe, expect, it } from "vitest";
import { isTextFlagged } from "./highlight";

describe("isTextFlagged", () => {
  it("is true when the text contains a flagged phrase (case-insensitive)", () => {
    expect(
      isTextFlagged("Led a team of 10 engineers to deliver this project.", [
        "led a team of 10 engineers",
      ])
    ).toBe(true);
  });

  it("is false when no flag matches", () => {
    expect(isTextFlagged("Built a REST API using Express.", ["led a team"])).toBe(
      false
    );
  });

  it("is false for empty text or empty flag list", () => {
    expect(isTextFlagged("", ["anything"])).toBe(false);
    expect(isTextFlagged("Some bullet", [])).toBe(false);
  });

  it("ignores blank flag strings", () => {
    expect(isTextFlagged("Some bullet", ["", "   "])).toBe(false);
  });
});
