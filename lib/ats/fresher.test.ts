import { describe, expect, it } from "vitest";
import { isFresherFriendly } from "./fresher";

describe("isFresherFriendly", () => {
  it("matches obvious fresher/intern titles", () => {
    expect(isFresherFriendly("Software Engineering Intern", "")).toBe(true);
    expect(isFresherFriendly("Graduate Engineer Trainee", "")).toBe(true);
    expect(isFresherFriendly("Campus Hire - Analyst", "")).toBe(true);
    expect(isFresherFriendly("Entry Level Data Analyst", "")).toBe(true);
    expect(isFresherFriendly("SDE (0-1 years)", "")).toBe(true);
  });

  it("does not false-positive on 'internet' in boilerplate description text", () => {
    // Regression test: Stripe's standard blurb "increase the GDP of the
    // internet" previously matched every single one of their job postings
    // because "intern" is a substring of "internet".
    expect(
      isFresherFriendly(
        "Account Executive, Commercial & SMB (India)",
        "Our mission is to increase the GDP of the internet, and we have a staggering amount of work ahead."
      )
    ).toBe(false);
  });

  it("does not false-positive on other words containing 'intern'", () => {
    expect(isFresherFriendly("Internal Audit Manager", "")).toBe(false);
    expect(
      isFresherFriendly("Senior Manager", "Manages international expansion")
    ).toBe(false);
  });

  it("matches a real internship description even with 'internet' nearby", () => {
    expect(
      isFresherFriendly(
        "Backend Intern",
        "Help us grow the internet by joining our internship program."
      )
    ).toBe(true);
  });

  it("is false for an unrelated senior role", () => {
    expect(
      isFresherFriendly(
        "Senior Staff Engineer",
        "10+ years of experience required."
      )
    ).toBe(false);
  });
});
