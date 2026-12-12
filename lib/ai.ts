import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import {
  StructuredResumeSchema,
  type StructuredResume,
} from "@/lib/resume/schema";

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
