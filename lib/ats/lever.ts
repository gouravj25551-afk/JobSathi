import type { Company } from "./companies";
import type { NormalizedJob } from "./types";

type LeverList = { text: string; content: string };

type LeverJob = {
  id: string;
  text: string;
  hostedUrl: string;
  createdAt: number;
  descriptionBody: string | null;
  lists: LeverList[] | null;
  categories: { location?: string; allLocations?: string[] };
  workplaceType?: string;
};

export async function fetchLeverJobs(company: Company): Promise<NormalizedJob[]> {
  const res = await fetch(
    `https://api.lever.co/v0/postings/${company.slug}?mode=json`,
    { headers: { Accept: "application/json" } }
  );

  if (!res.ok) {
    throw new Error(`Lever fetch failed for ${company.slug}: ${res.status}`);
  }

  const jobs: LeverJob[] = await res.json();

  return jobs.map((job) => {
    const location = job.categories?.location ?? "";
    const extraSections = (job.lists ?? [])
      .map((list) => `<h3>${list.text}</h3>${list.content}`)
      .join("");

    return {
      source: "lever",
      companySlug: company.slug,
      companyName: company.name,
      externalId: job.id,
      title: job.text,
      location,
      isRemote:
        job.workplaceType === "remote" ||
        location.toLowerCase().includes("remote"),
      descriptionHtml: `${job.descriptionBody ?? ""}${extraSections}`,
      url: job.hostedUrl,
      postedAt: new Date(job.createdAt).toISOString(),
    };
  });
}
