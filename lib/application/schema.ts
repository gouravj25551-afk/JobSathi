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

// Whether the truth check actually ran for a given application — kept
// separate from TruthCheckResult's contents so "it ran and found nothing"
// (passed) can never be confused with "it didn't run at all" (not_checked).
// See supabase/migrations/0006_truth_check_status.sql.
export const TRUTH_CHECK_STATUSES = ["passed", "flagged", "not_checked"] as const;
export type TruthCheckStatus = (typeof TRUTH_CHECK_STATUSES)[number];

export function deriveTruthCheckStatus(result: TruthCheckResult): TruthCheckStatus {
  const hasFlags =
    result.flaggedResumeBullets.length > 0 ||
    result.flaggedCoverLetterPhrases.length > 0 ||
    result.flaggedScreeningPhrases.length > 0;
  return hasFlags ? "flagged" : "passed";
}
