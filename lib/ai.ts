import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import {
  StructuredResumeSchema,
  type StructuredResume,
} from "@/lib/resume/schema";
import { MatchResultSchema, type MatchResult } from "@/lib/match/schema";
import {
  ApplicationContentSchema,
  TruthCheckResultSchema,
  type ApplicationContent,
  type TruthCheckResult,
} from "@/lib/application/schema";

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

// True whenever there's no real Gemini key configured, for *local
// development only*. Every exported function below checks this and falls
// back to realistic mock data instead of calling the API, so the rest of
// the app can be built and tested without a key. Set GEMINI_API_KEY in
// .env.local to switch to the real model — no code changes needed.
//
// Gated on NODE_ENV !== "production" on top of the missing key: a real user
// must never see invented resume/match/application content presented as if
// it were real, even if production somehow ends up without a configured
// key (e.g. billing issue, key revoked). In that case these functions throw
// instead, and callers already show a plain "try again" error — no
// fabricated data reaches the page.
export const isAiMocked =
  !process.env.GEMINI_API_KEY && process.env.NODE_ENV !== "production";

function getModel(systemInstruction: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set.");
  }
  const client = new GoogleGenerativeAI(apiKey);
  return client.getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction,
    generationConfig: { responseMimeType: "application/json" },
  });
}

// Asks Gemini for JSON matching `schema`. Retries once if the response
// doesn't parse as JSON or doesn't match the schema, then gives up with a
// friendly error — callers should catch this and show the user a plain
// message rather than a stack trace.
async function generateStructuredJSON<T>(params: {
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T>;
}): Promise<T> {
  const model = getModel(params.systemInstruction);
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await model.generateContent(params.prompt);
      const text = result.response.text();
      const json = JSON.parse(text);
      return params.schema.parse(json);
    } catch (error) {
      lastError = error;
    }
  }

  console.error("lib/ai.ts: Gemini returned invalid JSON twice.", lastError);
  throw new Error(
    "The AI didn't return a usable answer. Please try again in a moment."
  );
}

// ---------------------------------------------------------------------------
// Resume structuring (Phase 2)
// ---------------------------------------------------------------------------

const STRUCTURE_RESUME_SYSTEM_INSTRUCTION = `You turn raw resume text into structured JSON for an Indian fresher/intern job-search app.

Hard rule: ONLY copy what is literally present in the resume text. Do not invent, improve, embellish, or infer anything that isn't explicitly written — no made-up companies, dates, skills, or achievements. If a field isn't present, leave it empty. This is a transcription step, not a rewriting step.

Respond with JSON matching exactly this shape:
{
  "education": [{ "institution": string, "degree": string, "field": string, "startYear": string, "endYear": string, "details": string }],
  "skills": { "languages": string[], "frameworks": string[], "tools": string[] },
  "projects": [{ "name": string, "tech": string[], "bullets": string[], "links": string[] }],
  "experience": [{ "role": string, "organization": string, "startDate": string, "endDate": string, "bullets": string[] }],
  "achievements": string[],
  "certifications": string[]
}`;

function mockStructuredResume(rawText: string): StructuredResume {
  const emailMatch = rawText.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  const phoneMatch = rawText.match(/(?:\+?91[-\s]?)?[6-9]\d{9}/);
  const firstLine = rawText.split("\n").map((l) => l.trim()).find(Boolean) ?? "Mock Candidate";

  return {
    education: [
      {
        institution: "(mock) Institute of Technology",
        degree: "B.Tech",
        field: "Computer Science",
        startYear: "2021",
        endYear: "2025",
        details: `Detected name line: "${firstLine}"`,
      },
    ],
    skills: {
      languages: ["JavaScript", "Python"],
      frameworks: ["React", "Next.js"],
      tools: ["Git", "Docker"],
    },
    projects: [
      {
        name: "(mock) Sample Project",
        tech: ["Next.js", "Supabase"],
        bullets: [
          "This is mock data — set GEMINI_API_KEY in .env.local for real extraction.",
        ],
        links: [],
      },
    ],
    experience: [],
    achievements: emailMatch ? [`Found contact email: ${emailMatch[0]}`] : [],
    certifications: phoneMatch ? [`Found phone number: ${phoneMatch[0]}`] : [],
  };
}

export async function structureResumeFromText(
  rawText: string
): Promise<StructuredResume> {
  if (isAiMocked) {
    return mockStructuredResume(rawText);
  }

  return generateStructuredJSON({
    systemInstruction: STRUCTURE_RESUME_SYSTEM_INSTRUCTION,
    prompt: `Resume text:\n\n${rawText}`,
    schema: StructuredResumeSchema,
  });
}

// ---------------------------------------------------------------------------
// Job match scoring (Phase 4)
// ---------------------------------------------------------------------------

export type JobForMatching = {
  title: string;
  companyName: string;
  descriptionText: string; // plain text, not HTML
};

function flattenResumeSkills(resume: StructuredResume): string[] {
  const projectTech = resume.projects.flatMap((project) => project.tech);
  return [
    ...resume.skills.languages,
    ...resume.skills.frameworks,
    ...resume.skills.tools,
    ...projectTech,
  ];
}

const MATCH_SCORE_SYSTEM_INSTRUCTION = `You score how well a candidate's resume matches a job posting, for an Indian fresher/intern job-search app.

Hard rule: only reference skills/experience that actually appear in the resume JSON you're given — never invent skills the candidate doesn't have. "missingSkills" should list skills the JOB asks for that are NOT in the resume.

Respond with JSON matching exactly this shape:
{
  "score": number (0-100),
  "matchingSkills": string[],
  "missingSkills": string[],
  "reason": string (one short sentence),
  "shouldApply": "yes" | "maybe" | "no"
}`;

// Common tech keywords to scan for in mock mode, standing in for what an
// LLM would otherwise extract from the job description as "required
// skills". Deliberately a flat list, not trying to be exhaustive.
const KNOWN_SKILLS = [
  "javascript", "typescript", "python", "java", "c++", "c#", "go", "golang",
  "ruby", "php", "sql", "react", "next.js", "nextjs", "vue", "angular",
  "node.js", "nodejs", "express", "django", "flask", "spring", "docker",
  "kubernetes", "aws", "gcp", "azure", "git", "mongodb", "postgresql",
  "mysql", "redis", "graphql", "rest", "html", "css", "tailwind",
  "machine learning", "tensorflow", "pytorch", "pandas", "numpy",
];

// Same bug class as lib/ats/fresher.ts: plain substring matching on free
// text flags "react" inside "reaction", "go" inside "mango", etc. Treat
// anything other than a letter/digit as a boundary (handles keywords like
// "c++" and "node.js" that `\bword\b` can't, since `\b` needs a word
// character on at least one side).
function containsSkillKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(text);
}

function mockMatchScore(
  resume: StructuredResume,
  job: JobForMatching
): MatchResult {
  const resumeSkillsLower = new Set(
    flattenResumeSkills(resume).map((skill) => skill.toLowerCase())
  );
  const jobText = `${job.title} ${job.descriptionText}`.toLowerCase();

  const jobSkills = KNOWN_SKILLS.filter((skill) => containsSkillKeyword(jobText, skill));
  const matchingSkills = jobSkills.filter((skill) => resumeSkillsLower.has(skill));
  const missingSkills = jobSkills.filter((skill) => !resumeSkillsLower.has(skill));

  const score =
    jobSkills.length === 0
      ? 50
      : Math.round((matchingSkills.length / jobSkills.length) * 100);

  const shouldApply: MatchResult["shouldApply"] =
    score >= 70 ? "yes" : score >= 40 ? "maybe" : "no";

  const reason =
    jobSkills.length === 0
      ? "Couldn't detect specific tech skills in this posting — worth a manual look."
      : `Matches ${matchingSkills.length} of ${jobSkills.length} key skills mentioned in this posting.`;

  return {
    score,
    matchingSkills,
    missingSkills,
    reason,
    shouldApply,
  };
}

export async function scoreJobMatch(
  resume: StructuredResume,
  job: JobForMatching
): Promise<MatchResult> {
  if (isAiMocked) {
    return mockMatchScore(resume, job);
  }

  return generateStructuredJSON({
    systemInstruction: MATCH_SCORE_SYSTEM_INSTRUCTION,
    prompt: `Candidate resume (JSON):\n${JSON.stringify(resume)}\n\nJob:\nTitle: ${job.title}\nCompany: ${job.companyName}\nDescription: ${job.descriptionText}`,
    schema: MatchResultSchema,
  });
}

// ---------------------------------------------------------------------------
// Prepare application: tailored resume + cover letter + screening answers,
// then a truth check (Phase 5)
// ---------------------------------------------------------------------------

const PREPARE_APPLICATION_SYSTEM_INSTRUCTION = `You help an Indian fresher/intern prepare a job application, for an app called JobSathi.

Hard rule: NEVER invent skills, experience, companies, degrees, or achievements that aren't in the candidate's resume JSON. You may REORDER and REWORD the resume's existing bullets to emphasize what the job description asks for, and pick which of the candidate's real projects/experience to lead with — but every bullet must still describe something the candidate actually did, per their resume.

The cover letter must be under 200 words, specific to the company and role, and reference only real skills/projects from the resume.

For screeningAnswers: "whyThisCompany" should be a genuine, specific answer referencing the job/company and the candidate's real matching skills. For "noticePeriod", "expectedSalary", and "relocation" — these are facts about the candidate's personal circumstances that aren't in a resume, so return a clearly-marked placeholder in square brackets for the user to fill in themselves (e.g. "[Add your notice period]"), not a guess.

Respond with JSON matching exactly this shape:
{
  "tailoredResume": { "education": [...], "skills": {...}, "projects": [...], "experience": [...], "achievements": [...], "certifications": [...] } (same shape as the input resume),
  "coverLetter": string,
  "screeningAnswers": { "whyThisCompany": string, "noticePeriod": string, "expectedSalary": string, "relocation": string }
}`;

const MOCK_FABRICATED_BULLET =
  "(mock-fabricated, for truth check demo) Led a team of 10 engineers to deliver this project.";

function mockPrepareApplication(
  resume: StructuredResume,
  job: JobForMatching
): ApplicationContent {
  const resumeSkillsLower = new Set(
    flattenResumeSkills(resume).map((skill) => skill.toLowerCase())
  );
  const jobText = `${job.title} ${job.descriptionText}`.toLowerCase();
  const matchingSkills = KNOWN_SKILLS.filter(
    (skill) => containsSkillKeyword(jobText, skill) && resumeSkillsLower.has(skill)
  );

  // Put projects whose tech overlaps the job first — a simple stand-in for
  // "reorder to emphasize what this job wants".
  const projectOverlap = (tech: string[]) =>
    tech.filter((t) => matchingSkills.includes(t.toLowerCase())).length;
  const reorderedProjects = [...resume.projects].sort(
    (a, b) => projectOverlap(b.tech) - projectOverlap(a.tech)
  );

  const tailoredResume: StructuredResume = {
    ...resume,
    projects: reorderedProjects.map((project, index) =>
      index === 0
        ? { ...project, bullets: [...project.bullets, MOCK_FABRICATED_BULLET] }
        : project
    ),
  };

  const skillMention = matchingSkills.slice(0, 2).join(" and ") || "relevant technologies";

  const coverLetter = `Dear ${job.companyName} Hiring Team,

I'm excited to apply for the ${job.title} role. Based on the posting, my experience with ${skillMention} lines up well with what you're looking for, and I'd welcome the chance to contribute to your team.

(This is mock-generated text — set GEMINI_API_KEY in .env.local for a real, tailored cover letter.)

Thank you for your consideration.`;

  return {
    tailoredResume,
    coverLetter,
    screeningAnswers: {
      whyThisCompany: `I'm interested in ${job.companyName} because the ${job.title} role lines up with my experience in ${skillMention}.`,
      noticePeriod: "[Add your notice period, e.g. Immediate / 30 days]",
      expectedSalary: "[Add your expected salary]",
      relocation: "[Add your relocation preference, e.g. Yes / No / Open to discussion]",
    },
  };
}

export async function prepareApplication(
  resume: StructuredResume,
  job: JobForMatching
): Promise<ApplicationContent> {
  if (isAiMocked) {
    return mockPrepareApplication(resume, job);
  }

  return generateStructuredJSON({
    systemInstruction: PREPARE_APPLICATION_SYSTEM_INSTRUCTION,
    prompt: `Candidate resume (JSON, source of truth):\n${JSON.stringify(resume)}\n\nJob:\nTitle: ${job.title}\nCompany: ${job.companyName}\nDescription: ${job.descriptionText}`,
    schema: ApplicationContentSchema,
  });
}

const TRUTH_CHECK_SYSTEM_INSTRUCTION = `You fact-check AI-generated job application content against a candidate's real resume, for an Indian fresher/intern job-search app.

You'll be given the candidate's source-of-truth resume (JSON) and generated content (a tailored resume, cover letter, and screening answers). Find any claim in the generated content that is NOT supported by the source resume — invented skills, exaggerated responsibilities, made-up numbers, companies, or achievements that don't appear in the source. Quote the flagged text EXACTLY as it appears in the generated content (so it can be found with a substring match), not a paraphrase.

Respond with JSON matching exactly this shape:
{
  "flaggedResumeBullets": string[] (exact bullet text, or the unsupported portion of it),
  "flaggedCoverLetterPhrases": string[],
  "flaggedScreeningPhrases": string[]
}
Return empty arrays if nothing is unsupported.`;

function mockTruthCheck(content: ApplicationContent): TruthCheckResult {
  const hasFabricatedBullet = content.tailoredResume.projects.some((project) =>
    project.bullets.includes(MOCK_FABRICATED_BULLET)
  );

  return {
    flaggedResumeBullets: hasFabricatedBullet ? [MOCK_FABRICATED_BULLET] : [],
    flaggedCoverLetterPhrases: [],
    flaggedScreeningPhrases: [],
  };
}

export async function runTruthCheck(
  content: ApplicationContent,
  sourceResume: StructuredResume
): Promise<TruthCheckResult> {
  if (isAiMocked) {
    return mockTruthCheck(content);
  }

  return generateStructuredJSON({
    systemInstruction: TRUTH_CHECK_SYSTEM_INSTRUCTION,
    prompt: `Source resume (ground truth, JSON):\n${JSON.stringify(sourceResume)}\n\nGenerated content (JSON):\n${JSON.stringify(content)}`,
    schema: TruthCheckResultSchema,
  });
}
