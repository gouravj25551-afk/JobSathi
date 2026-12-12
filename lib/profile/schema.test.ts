import { describe, expect, it } from "vitest";
import { ProfileFormSchema } from "./schema";

const base = {
  fullName: "Ananya Sharma",
  phone: "9876543210",
  email: "ananya@example.com",
  college: "",
  degree: "",
  graduationYear: "",
  city: "",
  linkedinUrl: "",
  githubUrl: "",
  portfolioUrl: "",
};

describe("ProfileFormSchema", () => {
  it("accepts a valid Indian phone number in a few common formats", () => {
    for (const phone of ["9876543210", "+91 98765 43210", "91-9876543210", "+919876543210"]) {
      expect(ProfileFormSchema.safeParse({ ...base, phone }).success).toBe(true);
    }
  });

  it("rejects phone numbers that aren't valid Indian mobile numbers", () => {
    for (const phone of ["12345", "5876543210", "98765432100", "abcdefghij"]) {
      expect(ProfileFormSchema.safeParse({ ...base, phone }).success).toBe(false);
    }
  });

  it("rejects an invalid email", () => {
    expect(
      ProfileFormSchema.safeParse({ ...base, email: "not-an-email" }).success
    ).toBe(false);
  });

  it("accepts graduation years between 2020 and 2030, blank included", () => {
    for (const graduationYear of ["2020", "2025", "2030", ""]) {
      expect(
        ProfileFormSchema.safeParse({ ...base, graduationYear }).success
      ).toBe(true);
    }
  });

  it("rejects graduation years outside 2020-2030", () => {
    for (const graduationYear of ["2019", "2031", "abcd"]) {
      expect(
        ProfileFormSchema.safeParse({ ...base, graduationYear }).success
      ).toBe(false);
    }
  });

  it("accepts valid URLs and blank, rejects malformed ones", () => {
    expect(
      ProfileFormSchema.safeParse({ ...base, linkedinUrl: "https://linkedin.com/in/x" })
        .success
    ).toBe(true);
    expect(ProfileFormSchema.safeParse({ ...base, linkedinUrl: "" }).success).toBe(
      true
    );
    expect(
      ProfileFormSchema.safeParse({ ...base, linkedinUrl: "not a url" }).success
    ).toBe(false);
  });

  it("requires a non-empty full name", () => {
    expect(ProfileFormSchema.safeParse({ ...base, fullName: "" }).success).toBe(
      false
    );
  });
});
