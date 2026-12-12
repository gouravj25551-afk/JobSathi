import type { AtsSource } from "./companies";

// What every ATS fetcher normalizes its raw API response into, before it
// gets filtered for relevance and upserted into the "jobs" table.
export type NormalizedJob = {
  source: AtsSource;
  companySlug: string;
  companyName: string;
  externalId: string;
  title: string;
  location: string;
  isRemote: boolean;
  descriptionHtml: string;
  url: string;
  postedAt: string; // ISO timestamp
};
