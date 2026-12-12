// 25 real companies that hire in India, each verified by hand against their
// public ATS API (see PROGRESS.md for how). "slug" is the board
// token/company identifier the ATS API uses in its URL.
export type AtsSource = "greenhouse" | "lever" | "ashby";

export type Company = {
  slug: string;
  name: string;
  source: AtsSource;
};

export const COMPANIES: Company[] = [
  { slug: "groww", name: "Groww", source: "greenhouse" },
  { slug: "highradius", name: "HighRadius", source: "greenhouse" },
  { slug: "netskope", name: "Netskope", source: "greenhouse" },
  { slug: "stripe", name: "Stripe", source: "greenhouse" },
  { slug: "databricks", name: "Databricks", source: "greenhouse" },
  { slug: "rubrik", name: "Rubrik", source: "greenhouse" },
  { slug: "okta", name: "Okta", source: "greenhouse" },
  { slug: "mongodb", name: "MongoDB", source: "greenhouse" },
  { slug: "hackerrank", name: "HackerRank", source: "greenhouse" },
  { slug: "zscaler", name: "Zscaler", source: "greenhouse" },
  { slug: "fivetran", name: "Fivetran", source: "greenhouse" },
  { slug: "gitlab", name: "GitLab", source: "greenhouse" },
  { slug: "elastic", name: "Elastic", source: "greenhouse" },
  { slug: "twilio", name: "Twilio", source: "greenhouse" },
  { slug: "roblox", name: "Roblox", source: "greenhouse" },
  { slug: "druva", name: "Druva", source: "greenhouse" },
  { slug: "anthropic", name: "Anthropic", source: "greenhouse" },
  { slug: "coinbase", name: "Coinbase", source: "greenhouse" },
  { slug: "newrelic", name: "New Relic", source: "greenhouse" },
  { slug: "paytm", name: "Paytm", source: "lever" },
  { slug: "meesho", name: "Meesho", source: "lever" },
  { slug: "cred", name: "CRED", source: "lever" },
  { slug: "zeta", name: "Zeta", source: "lever" },
  { slug: "supabase", name: "Supabase", source: "ashby" },
  { slug: "render", name: "Render", source: "ashby" },
];
