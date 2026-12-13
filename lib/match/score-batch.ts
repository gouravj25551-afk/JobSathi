import type { createClient } from "@/lib/supabase/server";
import { scoreJobMatch } from "@/lib/ai";
import { stripHtmlToText } from "@/lib/ats/clean-html";
import { EMPTY_STRUCTURED_RESUME } from "@/lib/resume/schema";
import { checkAndRecordRateLimit } from "@/lib/rate-limit";
import type { MatchResult } from "./schema";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const BATCH_SIZE = 5;

export type JobMatch = MatchResult & { jobId: string };

// For a signed-in user with a primary resume: returns match info for every
// job in `jobIds` that's already cached in job_matches, and scores up to
// BATCH_SIZE more of the ones that aren't yet — so scores fill in
// gradually across page loads (and API calls) instead of all at once.
// Returns an empty map if the user has no primary resume yet.
export async function getOrScoreMatches(
  supabase: SupabaseServerClient,
  userId: string,
  jobIds: string[]
): Promise<Map<string, JobMatch>> {
  const result = new Map<string, JobMatch>();
  if (jobIds.length === 0) return result;

  const { data: resume } = await supabase
    .from("resumes")
    .select("id, structured_json")
    .eq("user_id", userId)
    .eq("is_primary", true)
    .maybeSingle();

  if (!resume) return result;

  const { data: existing } = await supabase
    .from("job_matches")
    .select("job_id, score, matching_skills, missing_skills, reason, should_apply")
    .eq("resume_id", resume.id)
    .in("job_id", jobIds);

  for (const row of existing ?? []) {
    result.set(row.job_id, {
      jobId: row.job_id,
      score: row.score,
      matchingSkills: row.matching_skills ?? [],
      missingSkills: row.missing_skills ?? [],
      reason: row.reason,
      shouldApply: row.should_apply,
    });
  }

  const unscoredIds = jobIds.filter((id) => !result.has(id)).slice(0, BATCH_SIZE);
  if (unscoredIds.length === 0) return result;

  const { data: unscoredJobs } = await supabase
    .from("jobs")
    .select("id, title, company_name, description_html")
    .in("id", unscoredIds);

  for (const job of unscoredJobs ?? []) {
    const rateLimit = await checkAndRecordRateLimit(userId, "job-match");
    if (!rateLimit.allowed) break; // quietly stop; remaining jobs score on a later page load

    try {
      const match = await scoreJobMatch(
        resume.structured_json ?? EMPTY_STRUCTURED_RESUME,
        {
          title: job.title,
          companyName: job.company_name,
          descriptionText: stripHtmlToText(job.description_html ?? ""),
        }
      );

      await supabase.from("job_matches").upsert(
        {
          user_id: userId,
          resume_id: resume.id,
          job_id: job.id,
          score: match.score,
          matching_skills: match.matchingSkills,
          missing_skills: match.missingSkills,
          reason: match.reason,
          should_apply: match.shouldApply,
        },
        { onConflict: "resume_id,job_id" }
      );

      result.set(job.id, { jobId: job.id, ...match });
    } catch (error) {
      console.error("getOrScoreMatches: failed to score job", job.id, error);
      // Leave unscored — it'll retry on a future page load.
    }
  }

  return result;
}
