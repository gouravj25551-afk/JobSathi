import { createAdminClient } from "../supabase/admin";
import { COMPANIES, type Company } from "./companies";
import { fetchGreenhouseJobs } from "./greenhouse";
import { fetchLeverJobs } from "./lever";
import { fetchAshbyJobs } from "./ashby";
import { cleanJobDescription } from "./clean-html";
import { isRelevantToIndia } from "./relevance";
import { isFresherFriendly } from "./fresher";
import type { NormalizedJob } from "./types";

export type SyncResult = {
  companiesSynced: number;
  companiesFailed: { slug: string; error: string }[];
  jobsUpserted: number;
  jobsClosed: number;
};

// Supabase returns database errors as plain objects, not Error instances,
// so String(error) would only print "[object Object]".
function describeError(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }
  return String(error);
}

function fetchCompanyJobs(company: Company): Promise<NormalizedJob[]> {
  switch (company.source) {
    case "greenhouse":
      return fetchGreenhouseJobs(company);
    case "lever":
      return fetchLeverJobs(company);
    case "ashby":
      return fetchAshbyJobs(company);
  }
}

// Fetches every configured company's jobs, keeps only the ones relevant to
// an Indian fresher (India-based or remote), upserts them, and marks any
// previously-open posting we no longer see as closed. Safe to run
// repeatedly — upserts key on (source, external_id), so nothing duplicates.
export async function syncAllJobs(): Promise<SyncResult> {
  const supabase = createAdminClient();
  const result: SyncResult = {
    companiesSynced: 0,
    companiesFailed: [],
    jobsUpserted: 0,
    jobsClosed: 0,
  };

  for (const company of COMPANIES) {
    try {
      const rawJobs = await fetchCompanyJobs(company);
      const relevant = rawJobs.filter((job) =>
        isRelevantToIndia(job.location, job.isRemote)
      );

      const rows = relevant.map((job) => ({
        source: job.source,
        company_slug: job.companySlug,
        company_name: job.companyName,
        external_id: job.externalId,
        title: job.title,
        location: job.location,
        is_remote: job.isRemote,
        is_fresher_friendly: isFresherFriendly(job.title, job.descriptionHtml),
        description_html: cleanJobDescription(job.descriptionHtml),
        url: job.url,
        posted_at: job.postedAt,
        status: "open" as const,
        last_seen_at: new Date().toISOString(),
      }));

      if (rows.length > 0) {
        const { error } = await supabase
          .from("jobs")
          .upsert(rows, { onConflict: "source,external_id" });
        if (error) throw error;
        result.jobsUpserted += rows.length;
      }

      const { data: openRows, error: openError } = await supabase
        .from("jobs")
        .select("external_id")
        .eq("source", company.source)
        .eq("company_slug", company.slug)
        .eq("status", "open");
      if (openError) throw openError;

      const seenIds = new Set(relevant.map((job) => job.externalId));
      const staleIds = (openRows ?? [])
        .map((row) => row.external_id as string)
        .filter((id) => !seenIds.has(id));

      if (staleIds.length > 0) {
        const { error: closeError } = await supabase
          .from("jobs")
          .update({ status: "closed" })
          .eq("source", company.source)
          .eq("company_slug", company.slug)
          .in("external_id", staleIds);
        if (closeError) throw closeError;
        result.jobsClosed += staleIds.length;
      }

      result.companiesSynced += 1;
    } catch (error) {
      result.companiesFailed.push({
        slug: company.slug,
        error: describeError(error),
      });
    }
  }

  return result;
}
