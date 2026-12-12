import { z } from "zod";

export const MatchResultSchema = z.object({
  score: z.number().int().min(0).max(100),
  matchingSkills: z.array(z.string()).default([]),
  missingSkills: z.array(z.string()).default([]),
  reason: z.string(),
  shouldApply: z.enum(["yes", "maybe", "no"]),
});

export type MatchResult = z.infer<typeof MatchResultSchema>;
