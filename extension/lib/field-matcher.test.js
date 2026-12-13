import { describe, expect, it } from "vitest";
import { parseJobFromUrl, categoryForLabel } from "./field-matcher.js";

describe("parseJobFromUrl", () => {
  it("parses a real Greenhouse job URL", () => {
    expect(
      parseJobFromUrl("job-boards.greenhouse.io", "/groww/jobs/4970739101")
    ).toEqual({ source: "greenhouse", companySlug: "groww", externalId: "4970739101" });
  });

  it("parses a real Lever job URL, with or without the /apply suffix", () => {
    const expected = {
      source: "lever",
      companySlug: "meesho",
      externalId: "7d9af9b5-c1c7-48ec-bbb5-9b25e49f6596",
    };
    expect(
      parseJobFromUrl("jobs.lever.co", "/meesho/7d9af9b5-c1c7-48ec-bbb5-9b25e49f6596")
    ).toEqual(expected);
    expect(
      parseJobFromUrl("jobs.lever.co", "/meesho/7d9af9b5-c1c7-48ec-bbb5-9b25e49f6596/apply")
    ).toEqual(expected);
  });

  it("parses a real Ashby job URL", () => {
    expect(
      parseJobFromUrl(
        "jobs.ashbyhq.com",
        "/supabase/a0b46de3-5617-41cc-8623-2be9b6fd6b49/application"
      )
    ).toEqual({
      source: "ashby",
      companySlug: "supabase",
      externalId: "a0b46de3-5617-41cc-8623-2be9b6fd6b49",
    });
  });

  it("returns null for a site we don't support", () => {
    expect(parseJobFromUrl("example.com", "/jobs/123")).toBeNull();
    expect(parseJobFromUrl("www.linkedin.com", "/jobs/view/123")).toBeNull();
  });
});

describe("categoryForLabel", () => {
  it("matches the real label text seen on live Greenhouse/Lever/Ashby forms", () => {
    expect(categoryForLabel("LinkedIn Profile Link")).toBe("linkedinUrl");
    expect(categoryForLabel("Github Profile")).toBe("githubUrl");
    expect(categoryForLabel("Portfolio URL")).toBe("portfolioUrl");
    expect(
      categoryForLabel("What is the notice period in your current employment?")
    ).toBe("noticePeriod");
  });

  it("returns null for unrelated or generic compliance questions", () => {
    expect(categoryForLabel("Are you over the age of 18?")).toBeNull();
    expect(categoryForLabel("Will you require visa sponsorship?")).toBeNull();
    expect(categoryForLabel("")).toBeNull();
  });
});
