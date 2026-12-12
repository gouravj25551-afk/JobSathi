import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import {
  StructuredResumeSchema,
  type StructuredResume,
} from "@/lib/resume/schema";
import { MatchResultSchema, type MatchResult } from "@/lib/match/schema";

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

// True whenever there's no real Gemini key configured. Every exported
// function below checks this and falls back to realistic mock data instead
// of calling the API, so the rest of the app can be built and tested without
// a key. Set GEMINI_API_KEY in .env.local to switch to the real model —
// no code changes needed.
export const isAiMocked = !process.env.GEMINI_API_KEY;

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
