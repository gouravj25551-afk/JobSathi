import type { Company } from "./companies";
import type { NormalizedJob } from "./types";

type GreenhouseJob = {
  id: number;
  title: string;
  absolute_url: string;
  location: { name: string };
  content: string;
  first_published: string | null;
  updated_at: string;
};

type GreenhouseResponse = { jobs: GreenhouseJob[] };

export async function fetchGreenhouseJobs(
  company: Company
): Promise<NormalizedJob[]> {
  const res = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${company.slug}/jobs?content=true`,
    { headers: { Accept: "application/json" } }
  );

  if (!res.ok) {
    throw new Error(
      `Greenhouse fetch failed for ${company.slug}: ${res.status}`
    );
  }

  const data: GreenhouseResponse = await res.json();

  return data.jobs.map((job) => {
    const location = job.location?.name ?? "";
    return {
      source: "greenhouse",
      companySlug: company.slug,
      companyName: company.name,
      externalId: String(job.id),
      title: job.title,
      location,
      isRemote: location.toLowerCase().includes("remote"),
      descriptionHtml: job.content ?? "",
      url: job.absolute_url,
      postedAt: job.first_published ?? job.updated_at,
    };
  });
}
