import { z } from "zod";

// The structured, editable shape of a resume — the "source of truth" that
// every later AI-written document (tailored resume, cover letter, screening
// answers) is checked against. Every field here must trace back to
// something the user actually wrote in their uploaded resume.

export const EducationSchema = z.object({
  institution: z.string(),
  degree: z.string().default(""),
  field: z.string().default(""),
  startYear: z.string().default(""),
  endYear: z.string().default(""),
  details: z.string().default(""),
});

export const SkillsSchema = z.object({
  languages: z.array(z.string()).default([]),
  frameworks: z.array(z.string()).default([]),
  tools: z.array(z.string()).default([]),
});

export const ProjectSchema = z.object({
  name: z.string(),
  tech: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
  links: z.array(z.string()).default([]),
});

export const ExperienceSchema = z.object({
  role: z.string(),
  organization: z.string(),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  bullets: z.array(z.string()).default([]),
});

export const StructuredResumeSchema = z.object({
  education: z.array(EducationSchema).default([]),
  skills: SkillsSchema.default({ languages: [], frameworks: [], tools: [] }),
  projects: z.array(ProjectSchema).default([]),
  experience: z.array(ExperienceSchema).default([]),
  achievements: z.array(z.string()).default([]),
  certifications: z.array(z.string()).default([]),
});

export type StructuredResume = z.infer<typeof StructuredResumeSchema>;

export const EMPTY_STRUCTURED_RESUME: StructuredResume = {
  education: [],
  skills: { languages: [], frameworks: [], tools: [] },
  projects: [],
  experience: [],
  achievements: [],
  certifications: [],
};
