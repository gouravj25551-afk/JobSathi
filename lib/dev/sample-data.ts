import type { StructuredResume } from "@/lib/resume/schema";
import type { MatchResult } from "@/lib/match/schema";
import type { ApplicationContent, TruthCheckResult, TruthCheckStatus } from "@/lib/application/schema";
import type { ApplicationStatus } from "@/lib/application/status";
import { FREE_APPLICATIONS_PER_MONTH } from "@/lib/application/quota";
import type { JobRow } from "@/app/jobs/job-card";

// True whenever Supabase isn't configured — the same condition every other
// part of this codebase already checks (see supabaseNotConfiguredError in
// lib/supabase/server.ts). In production, real env vars are always set, so
// this is always false there; it only ever activates here in local dev
// without a real Supabase project, letting every page render realistic
// content for visual QA instead of redirecting to /login or showing a bare
// "not configured" message. See PROGRESS.md for where each page uses this.
export const isDevSampleMode = !process.env.NEXT_PUBLIC_SUPABASE_URL;

export const SAMPLE_PROFILE = {
  fullName: "Ananya Rao",
  phone: "98765 43210",
  email: "ananya.rao@example.com",
  college: "VNIT Nagpur",
  degree: "B.Tech",
  graduationYear: "2026",
  city: "Pune",
  linkedinUrl: "https://linkedin.com/in/example",
  githubUrl: "https://github.com/example",
  portfolioUrl: "",
};

export const SAMPLE_RESUME: StructuredResume = {
  education: [
    {
      institution: "Visvesvaraya National Institute of Technology, Nagpur",
      degree: "B.Tech",
      field: "Computer Science",
      startYear: "2022",
      endYear: "2026",
      details: "CGPA 8.4/10",
    },
  ],
  skills: {
    languages: ["JavaScript", "TypeScript", "Python", "SQL"],
    frameworks: ["React", "Next.js", "Node.js", "Express"],
    tools: ["Git", "Docker", "Postman", "Figma"],
  },
  projects: [
    {
      name: "CampusCart",
      tech: ["React", "Node.js", "PostgreSQL"],
      bullets: [
        "Built a peer-to-peer marketplace for hostel students with search, chat and order tracking",
        "Used by 200+ students across two hostels within the first month",
      ],
      links: ["https://github.com/example/campuscart"],
    },
    {
      name: "Attendance Tracker API",
      tech: ["Python", "FastAPI", "SQLite"],
      bullets: [
        "Built a REST API for marking and querying attendance with JWT auth",
        "Wrote pytest coverage for every endpoint",
      ],
      links: [],
    },
  ],
  experience: [
    {
      role: "Software Engineering Intern",
      organization: "Cognizant",
      startDate: "May 2025",
      endDate: "Jul 2025",
      bullets: [
        "Fixed 15+ bugs in an internal React dashboard used by the support team",
        "Wrote unit tests that raised module coverage from 40% to 70%",
      ],
    },
  ],
  achievements: [
    "Finalist, Smart India Hackathon 2025",
    "2nd place, college-level competitive programming contest",
  ],
  certifications: ["freeCodeCamp — Responsive Web Design"],
};

type SampleJobDetail = {
  descriptionHtml: string;
  match: MatchResult;
};

const SAMPLE_JOB_BASE: Array<
  Omit<JobRow, "match"> & { daysAgo: number; detail: SampleJobDetail }
> = [
  {
    id: "sample-1",
    company_name: "Zylker",
    title: "Frontend Engineer Intern",
    location: "Bengaluru",
    is_remote: false,
    is_fresher_friendly: true,
    url: "https://example.com/jobs/zylker-frontend-intern",
    posted_at: null,
    daysAgo: 1,
    detail: {
      descriptionHtml:
        "<p>Zylker is looking for a Frontend Engineer Intern to help build our customer dashboard.</p><ul><li>Work with React, TypeScript and our design system</li><li>Pair with senior engineers on real product features</li><li>3-6 month internship, pre-placement offer possible</li></ul><p>We're looking for someone comfortable with JavaScript and eager to learn React in depth.</p>",
      match: {
        score: 88,
        matchingSkills: ["React", "JavaScript", "TypeScript", "Git"],
        missingSkills: ["GraphQL"],
        reason:
          "Strong overlap with your CampusCart project — you've already shipped a React + Node app, and this role is squarely frontend React work.",
        shouldApply: "yes",
      },
    },
  },
  {
    id: "sample-2",
    company_name: "Northwind Labs",
    title: "Backend Developer (Fresher)",
    location: "Remote",
    is_remote: true,
    is_fresher_friendly: true,
    url: "https://example.com/jobs/northwind-backend-fresher",
    posted_at: null,
    daysAgo: 3,
    detail: {
      descriptionHtml:
        "<p>Northwind Labs is hiring freshers for our backend team.</p><ul><li>Build and maintain REST APIs in Node.js</li><li>Work with PostgreSQL and Redis</li><li>On-call rotation after 6 months</li></ul>",
      match: {
        score: 74,
        matchingSkills: ["Node.js", "SQL", "PostgreSQL"],
        missingSkills: ["Redis", "Docker in production"],
        reason:
          "Your Attendance Tracker API project covers the core backend/API skills here, though you haven't used Redis yet.",
        shouldApply: "yes",
      },
    },
  },
  {
    id: "sample-3",
    company_name: "Fabrikam",
    title: "Full Stack Engineer — New Grad",
    location: "Hyderabad",
    is_remote: false,
    is_fresher_friendly: true,
    url: "https://example.com/jobs/fabrikam-fullstack-newgrad",
    posted_at: null,
    daysAgo: 5,
    detail: {
      descriptionHtml:
        "<p>Join Fabrikam's product team as a new-grad full stack engineer.</p><ul><li>Next.js frontend, Python/Django backend</li><li>Own small features end to end</li></ul>",
      match: {
        score: 61,
        matchingSkills: ["React", "Next.js", "Python"],
        missingSkills: ["Django", "Kubernetes"],
        reason:
          "Good frontend overlap, but the role leans more on Django and Kubernetes than anything on your resume right now.",
        shouldApply: "maybe",
      },
    },
  },
  {
    id: "sample-4",
    company_name: "Contoso",
    title: "QA Engineer Intern",
    location: "Pune",
    is_remote: false,
    is_fresher_friendly: true,
    url: "https://example.com/jobs/contoso-qa-intern",
    posted_at: null,
    daysAgo: 6,
    detail: {
      descriptionHtml:
        "<p>Contoso is hiring a QA Engineering Intern to help build out automated test coverage.</p><ul><li>Write and maintain Selenium/Playwright test suites</li><li>Work closely with the release team</li></ul>",
      match: {
        score: 38,
        matchingSkills: ["Git"],
        missingSkills: ["Selenium", "Playwright", "Manual QA experience"],
        reason:
          "Your resume doesn't show QA/testing-tool experience yet — this role is a bigger stretch than your project work suggests.",
        shouldApply: "no",
      },
    },
  },
  {
    id: "sample-5",
    company_name: "Initech",
    title: "Data Analyst Intern",
    location: "Remote",
    is_remote: true,
    is_fresher_friendly: true,
    url: "https://example.com/jobs/initech-data-analyst-intern",
    posted_at: null,
    daysAgo: 8,
    detail: {
      descriptionHtml:
        "<p>Initech is looking for a Data Analyst Intern comfortable with SQL and spreadsheets.</p><ul><li>Build dashboards from internal data</li><li>Write SQL queries against our warehouse</li></ul>",
      match: {
        score: 52,
        matchingSkills: ["SQL", "Python"],
        missingSkills: ["Tableau/Power BI", "Statistics coursework"],
        reason:
          "SQL and Python overlap, but no dashboarding-tool experience shows up on your resume.",
        shouldApply: "maybe",
      },
    },
  },
  {
    id: "sample-6",
    company_name: "Globex",
    title: "Software Engineer I",
    location: "Chennai",
    is_remote: false,
    is_fresher_friendly: false,
    url: "https://example.com/jobs/globex-swe-1",
    posted_at: null,
    daysAgo: 12,
    detail: {
      descriptionHtml:
        "<p>Globex is hiring a Software Engineer I with 1-2 years of production experience in distributed systems.</p>",
      match: {
        score: 21,
        matchingSkills: [],
        missingSkills: ["1-2 years production experience", "Distributed systems"],
        reason:
          "This role asks for prior production experience your resume doesn't show yet — likely too senior for now.",
        shouldApply: "no",
      },
    },
  },
];

function daysAgoIso(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const SAMPLE_JOBS: JobRow[] = SAMPLE_JOB_BASE.map((job) => ({
  id: job.id,
  company_name: job.company_name,
  title: job.title,
  location: job.location,
  is_remote: job.is_remote,
  is_fresher_friendly: job.is_fresher_friendly,
  url: job.url,
  posted_at: daysAgoIso(job.daysAgo),
  match: { jobId: job.id, ...job.detail.match },
}));

export function getSampleJob(id: string) {
  const base = SAMPLE_JOB_BASE.find((job) => job.id === id);
  if (!base) return null;
  return {
    id: base.id,
    company_name: base.company_name,
    title: base.title,
    location: base.location,
    is_remote: base.is_remote,
    url: base.url,
    description_html: base.detail.descriptionHtml,
    match: base.detail.match,
  };
}

export type SampleApplication = {
  id: string;
  status: ApplicationStatus;
  notes: string;
  jobTitle: string;
  companyName: string;
  // Days ago the application was marked "applied" (null if it hasn't been,
  // i.e. still "saved" or "preparing") — the one source of truth every
  // page's "applied"/"interview rate"/"applied this week" numbers derive
  // from, instead of each page recomputing its own filter and risking the
  // two disagreeing.
  appliedDaysAgo: number | null;
};

export const SAMPLE_APPLICATIONS: SampleApplication[] = [
  {
    id: "sample-app-1",
    status: "saved",
    notes: "",
    jobTitle: "QA Engineer Intern",
    companyName: "Contoso",
    appliedDaysAgo: null,
  },
  {
    id: "sample-app-2",
    status: "preparing",
    notes: "",
    jobTitle: "Data Analyst Intern",
    companyName: "Initech",
    appliedDaysAgo: null,
  },
  {
    id: "sample-app-3",
    status: "applied",
    notes: "Applied via referral from Rohit.",
    jobTitle: "Full Stack Engineer — New Grad",
    companyName: "Fabrikam",
    appliedDaysAgo: 2,
  },
  {
    id: "sample-app-4",
    status: "interview",
    notes: "Round 1 scheduled for next Tuesday.",
    jobTitle: "Backend Developer (Fresher)",
    companyName: "Northwind Labs",
    appliedDaysAgo: 5,
  },
  {
    id: "sample-app-5",
    status: "offer",
    notes: "Offer received — negotiating start date.",
    jobTitle: "Frontend Engineer Intern",
    companyName: "Zylker",
    appliedDaysAgo: 18,
  },
  {
    id: "sample-app-6",
    status: "rejected",
    notes: "",
    jobTitle: "Software Engineer I",
    companyName: "Globex",
    appliedDaysAgo: 30,
  },
];

// Derived once here and imported everywhere (dashboard stat cards, the
// tracker's header cards) instead of being recomputed per page — the only
// way to guarantee they can't drift out of agreement with each other.
export const SAMPLE_APPLIED_COUNT = SAMPLE_APPLICATIONS.filter(
  (a) => a.appliedDaysAgo !== null
).length;
export const SAMPLE_INTERVIEW_COUNT = SAMPLE_APPLICATIONS.filter(
  (a) => a.status === "interview" || a.status === "offer"
).length;
export const SAMPLE_APPLIED_THIS_WEEK = SAMPLE_APPLICATIONS.filter(
  (a) => a.appliedDaysAgo !== null && a.appliedDaysAgo <= 7
).length;
export const SAMPLE_INTERVIEW_RATE =
  SAMPLE_APPLIED_COUNT > 0
    ? Math.round((SAMPLE_INTERVIEW_COUNT / SAMPLE_APPLIED_COUNT) * 100)
    : null;

// 3 of the 6 sample applications above represent ones prepared earlier this
// calendar month (the other 3 are older, so they don't count against the
// free monthly limit) — matches FREE_APPLICATIONS_PER_MONTH so the sidebar
// counter never drifts out of sync with the real quota rule.
export const SAMPLE_USAGE = { used: 3, limit: FREE_APPLICATIONS_PER_MONTH };

export const SAMPLE_TRUTH_CHECK: TruthCheckResult = {
  flaggedResumeBullets: [
    "Led a team of 5 engineers to deliver the project ahead of schedule",
  ],
  flaggedCoverLetterPhrases: ["I have 3 years of professional experience with React"],
  flaggedScreeningPhrases: [],
};

export const SAMPLE_APPLICATION_CONTENT: ApplicationContent = {
  tailoredResume: {
    ...SAMPLE_RESUME,
    projects: [
      {
        ...SAMPLE_RESUME.projects[0],
        bullets: [
          "Built a peer-to-peer marketplace for hostel students with search, chat and order tracking, using React and Node.js",
          "Led a team of 5 engineers to deliver the project ahead of schedule",
        ],
      },
      SAMPLE_RESUME.projects[1],
    ],
  },
  coverLetter:
    "Dear Hiring Team,\n\nI'm excited to apply for the Frontend Engineer Intern role at Zylker. I have 3 years of professional experience with React and recently built CampusCart, a peer-to-peer marketplace for hostel students, using React and Node.js. I'd love to bring that same focus on shipping real, used-by-real-people features to your customer dashboard team.\n\nThank you for your consideration.\n\nAnanya",
  screeningAnswers: {
    whyThisCompany:
      "I like that Zylker ships fast and that interns work on real product features, not just a side project.",
    noticePeriod: "Immediate — currently a student, available full-time from June.",
    expectedSalary: "As per company standards for interns.",
    relocation: "Yes, open to relocating to Bengaluru.",
  },
};

export const SAMPLE_APPLICATION_DETAIL = {
  "sample-app-5": {
    jobTitle: "Frontend Engineer Intern",
    companyName: "Zylker",
    status: "offer" as ApplicationStatus,
    content: SAMPLE_APPLICATION_CONTENT,
    truthCheck: SAMPLE_TRUTH_CHECK,
    truthCheckStatus: "flagged" as TruthCheckStatus,
  },
};
