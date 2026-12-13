// Pure, DOM-free logic for the content script — kept separate so it can be
// unit tested with Vitest (see field-matcher.test.js) without a browser.

// Pulls {source, companySlug, externalId} out of a Greenhouse/Lever/Ashby
// job URL, matching the "jobs" table's (source, company_slug, external_id)
// columns — see lib/ats/*.ts on the server for where those values
// originally came from.
export function parseJobFromUrl(hostname, pathname) {
  if (hostname.endsWith("greenhouse.io")) {
    const match = pathname.match(/\/([^/]+)\/jobs\/(\d+)/);
    if (match) return { source: "greenhouse", companySlug: match[1], externalId: match[2] };
  }
  if (hostname === "jobs.lever.co") {
    const match = pathname.match(/^\/([^/]+)\/([0-9a-f-]{36})/i);
    if (match) return { source: "lever", companySlug: match[1], externalId: match[2] };
  }
  if (hostname === "jobs.ashbyhq.com") {
    const match = pathname.match(/^\/([^/]+)\/([0-9a-f-]{36})/i);
    if (match) return { source: "ashby", companySlug: match[1], externalId: match[2] };
  }
  return null;
}

// Keyword -> which field of the prepared application to use. Checked
// against every input/textarea's best-guess label text on the page, since
// company-specific screening questions don't have stable IDs across ATSs.
export const CATEGORY_KEYWORDS = {
  linkedinUrl: ["linkedin"],
  githubUrl: ["github"],
  portfolioUrl: ["portfolio", "personal website"],
  whyThisCompany: [
    "why do you want",
    "why are you interested",
    "why this role",
    "why join",
    "why us",
  ],
  noticePeriod: ["notice period"],
  expectedSalary: [
    "expected salary",
    "current salary",
    "expected ctc",
    "current ctc",
    "compensation expectation",
  ],
  relocation: ["relocat"],
};

export function categoryForLabel(labelText) {
  if (!labelText) return null;
  const lower = labelText.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((keyword) => lower.includes(keyword))) return category;
  }
  return null;
}
