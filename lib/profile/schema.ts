import { z } from "zod";

// Indian mobile numbers: 10 digits starting 6-9, with an optional +91/91
// prefix. Spaces and hyphens are stripped first so "98765 43210" and
// "98765-43210" validate the same as "9876543210".
const INDIAN_PHONE_REGEX = /^(?:\+91|91)?[6-9]\d{9}$/;
const stripPhoneFormatting = (value: string) => value.replace(/[\s-]/g, "");

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || z.url().safeParse(value).success, {
    message: "Enter a valid URL, e.g. https://example.com",
  });

const optionalYear = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (/^\d{4}$/.test(value) &&
        Number(value) >= 2020 &&
        Number(value) <= 2030),
    { message: "Graduation year must be between 2020 and 2030" }
  );

export const ProfileFormSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .transform(stripPhoneFormatting)
    .refine((value) => INDIAN_PHONE_REGEX.test(value), {
      message: "Enter a valid Indian mobile number, e.g. 98765 43210",
    }),
  email: z.email("Enter a valid email address"),
  college: z.string().trim().max(200).optional().default(""),
  degree: z.string().trim().max(200).optional().default(""),
  graduationYear: optionalYear.optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  linkedinUrl: optionalUrl.optional().default(""),
  githubUrl: optionalUrl.optional().default(""),
  portfolioUrl: optionalUrl.optional().default(""),
});

export type ProfileFormValues = z.infer<typeof ProfileFormSchema>;
