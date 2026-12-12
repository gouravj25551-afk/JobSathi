import { z } from "zod";
import { StructuredResumeSchema } from "@/lib/resume/schema";

export const ScreeningAnswersSchema = z.object({
  whyThisCompany: z.string().default(""),
  noticePeriod: z.string().default(""),
  expectedSalary: z.string().default(""),
  relocation: z.string().default(""),
});

export type ScreeningAnswers = z.infer<typeof ScreeningAnswersSchema>;

// Output of the first AI call: a tailored (reordered/reworded) resume,
// a short cover letter, and screening-question answers.
export const ApplicationContentSchema = z.object({
  tailoredResume: StructuredResumeSchema,
  coverLetter: z.string(),
  screeningAnswers: ScreeningAnswersSchema,
});

export type ApplicationContent = z.infer<typeof ApplicationContentSchema>;

// Output of the second AI call (the truth check): exact phrases from the
// generated content that the source resume doesn't support, grouped by
// where they appeared so the UI can highlight just that section.
export const TruthCheckResultSchema = z.object({
  flaggedResumeBullets: z.array(z.string()).default([]),
  flaggedCoverLetterPhrases: z.array(z.string()).default([]),
  flaggedScreeningPhrases: z.array(z.string()).default([]),
});

export type TruthCheckResult = z.infer<typeof TruthCheckResultSchema>;

export const EMPTY_TRUTH_CHECK: TruthCheckResult = {
  flaggedResumeBullets: [],
  flaggedCoverLetterPhrases: [],
  flaggedScreeningPhrases: [],
};
