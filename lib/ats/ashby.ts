import type { Company } from "./companies";
import type { NormalizedJob } from "./types";

type AshbyJob = {
  id: string;
  title: string;
  location: string;
  isRemote: boolean;
  descriptionHtml: string;
  jobUrl: string;
  publishedAt: string;
};

type AshbyResponse = { jobs: AshbyJob[] };

export async function fetchAshbyJobs(company: Company): Promise<NormalizedJob[]> {
  const res = await fetch(
    `https://api.ashbyhq.com/posting-api/job-board/${company.slug}`,
    { headers: { Accept: "application/json" } }
  );

  if (!res.ok) {
    throw new Error(`Ashby fetch failed for ${company.slug}: ${res.status}`);
  }

  const data: AshbyResponse = await res.json();

  return data.jobs.map((job) => ({
    source: "ashby",
    companySlug: company.slug,
    companyName: company.name,
    externalId: job.id,
    title: job.title,
    location: job.location ?? "",
    isRemote: job.isRemote || (job.location ?? "").toLowerCase().includes("remote"),
    descriptionHtml: job.descriptionHtml ?? "",
    url: job.jobUrl,
    postedAt: job.publishedAt,
  }));
}
