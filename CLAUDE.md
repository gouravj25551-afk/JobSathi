# JobSathi

## What JobSathi is

JobSathi is an AI job-application helper for Indian freshers and interns. It
finds jobs from legal public sources, scores how well each job fits the
user's resume, writes a tailored resume, cover letter and screening answers,
fills application forms through a Chrome extension (the **user** always
clicks Submit), and tracks applications.

## Hard rules (never break these)

1. NO scraping of LinkedIn, Naukri, Indeed, Internshala or any job site. NO
   bots that log in to job sites. NO captcha solving. NO auto-submitting
   applications.
2. Jobs come ONLY from public job board APIs: Greenhouse, Lever and Ashby.
3. The AI must NEVER invent skills, experience, degrees or numbers the user
   does not have. Every AI-written resume goes through a "truth check" step
   against the original resume.
4. Never put API keys in code or commits. Use `.env.local` and keep
   `.env.example` updated.
5. Keep everything on free tiers: Supabase free, Gemini API free/cheap tier,
   Cloudflare Pages for hosting.
6. The user's data is private: users can delete their account and all their
   data.

## Tech stack

- Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui for components.
- Supabase: auth (email login), Postgres database, storage for resume PDFs.
  Row Level Security so each user only sees their own data.
- AI: Gemini API via a single file `lib/ai.ts`. Model name comes from an env
  variable (default `gemini-2.5-flash-lite`) so the provider/model can change
  later. Always ask the model for JSON and validate it with zod.
- Chrome extension: Manifest V3, in `/extension`.

## Build phases

Build in order. Each phase stops for the user to test and approve before the
next one starts.

1. **Setup and landing page** — Next.js + Tailwind + shadcn/ui, landing page.
2. **Login and resume** — Supabase auth, profile page, resume upload →
   AI-structured JSON (the source of truth for all AI writing).
3. **Job feed** — fetch jobs from 25 real companies' Greenhouse/Lever/Ashby
   APIs, clean + dedupe + store, Jobs page with search/filters.
4. **AI match score** — score each job vs. resume (0-100, skills, reason,
   should-apply), cached per resume+job, scored lazily in small batches.
5. **Prepare application** — tailored resume + cover letter + screening
   answers, truth-checked against the source resume, editable, PDF export.
6. **Application tracker** — board (Saved/Preparing/Applied/Interview/
   Offer/Rejected), drag-and-drop, notes, stats.
7. **Chrome extension** — fills forms on Greenhouse/Lever/Ashby pages from
   the prepared application; never clicks Submit.
8. **Safety, limits and launch prep** — privacy page + delete-my-data, free
   usage limits, rate limiting, error handling, deploy guide.

## Workflow rules for every phase

After finishing a phase:

- Make sure `npm run build` passes with no errors.
- Explain exactly how the user can test it themselves (what to click, what
  they should see).
- Commit with a clear message and push to GitHub.
- Then stop and wait for the user to say "next" before starting the next
  phase.

## Working style

- Code should be simple and well commented — the user is a beginner who
  wants to understand and explain this project in interviews.
- Never ask the user to paste API keys into chat. Tell them exactly where to
  get a key/account and which `.env.local` variable to paste it into.
- If something fails, explain why in simple words before fixing it.
