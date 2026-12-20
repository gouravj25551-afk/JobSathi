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
   Cloudflare for hosting (deployed via the OpenNext adapter to Cloudflare
   Workers — "Cloudflare Pages" no longer supports full-stack Next.js with
   Server Actions; Workers is Cloudflare's current path for that, still
   free-tier. See `WAITING_FOR_YOU.md` Phase 8 for why).
6. The user's data is private: users can delete their account and all their
   data.
7. **Free plan AI runs on the user's own connected Claude**, via a remote
   MCP server the user adds as a custom connector (OAuth'd to their
   JobSathi account, every tool acting as that user under RLS — never the
   service role key for a user request). Never use the operator's own
   Claude/Anthropic login, or anyone else's, as the app's backend, and
   never ask for or store Claude credentials. The **paid plan** (the
   website doing AI work itself, via an official pay-per-use API key) is
   built but switched off by default behind a per-user setting until a
   payment system exists — see `WAITING_FOR_YOU.md`'s launch-readiness
   phase for the current state of both.

## Tech stack

- Next.js (App Router, TypeScript), Tailwind CSS, shadcn/ui for components.
- Supabase: auth (email login), Postgres database, storage for resume PDFs.
  Row Level Security so each user only sees their own data.
- AI: two paths now.
  - **Free (default)**: the user's own Claude, connected as a remote MCP
    server (Cloudflare Worker, OAuth'd per user) — their Claude does the
    writing/structuring, JobSathi's server just validates (zod) and saves
    with RLS. No API cost to us.
  - **Paid (built, off by default)**: Gemini API via `lib/ai.ts`. Model
    name comes from an env variable (default `gemini-2.5-flash-lite`) so
    the provider/model can change later. Always ask the model for JSON and
    validate it with zod. Gated behind a per-user plan flag only an admin
    can set (no self-serve upgrade yet, no payment gateway).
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
- Write Vitest tests for non-trivial logic (zod schemas, parsers, scoring,
  rate limiting) using mock data — see `npm test`.
- When a real credential isn't available (no `.env.local` yet), keep building:
  add a mock fallback (see `lib/ai.ts`'s `isAiMocked`) rather than blocking.
  Anything that genuinely needs the user's action goes in
  `WAITING_FOR_YOU.md`; what was built/tested/mocked goes in `PROGRESS.md`.

## Learnings (things that would surprise you from training data)

- **This project runs Next.js 16**, which renamed `middleware.ts`/
  `middleware()` to **`proxy.ts`/`proxy()`** — the old name is deprecated.
  Next 16 also added an experimental `cacheComponents` flag (on in
  `next.config.ts`) that requires per-request reads (`cookies()`,
  `headers()`, `searchParams`) to either sit behind `<Suspense>` or have
  `export const instant = false` on the page/layout — otherwise `next build`
  errors with "encountered runtime/uncached data during prerendering".
- **shadcn/ui here uses Base UI, not Radix.** `components/ui/button.tsx`'s
  `Button` takes a `render={<Link href="..." />}` prop instead of
  `asChild` + child element. When `render` points at something that isn't a
  real `<button>` (e.g. a `next/link`), also pass `nativeButton={false}` or
  Base UI logs an accessibility warning in the console.
- **Supabase auth**: prefer `supabase.auth.getClaims()` over `getSession()`/
  `getUser()` — it verifies the JWT locally (fast, still safe) rather than
  trusting an unverified cookie read or making a network round trip. See
  `lib/supabase/server.ts`'s `getAuthClaims()`.
- **Email confirmation / password reset** both route through
  `app/auth/confirm/route.ts` (token_hash + type → `verifyOtp`), which
  requires Supabase's email templates to link to
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=...` instead
  of the default `{{ .ConfirmationURL }}` — see `WAITING_FOR_YOU.md`.
- **RLS migrations can be validated without Docker/Supabase CLI**: spin up a
  throwaway local Postgres (Homebrew `postgresql@16` works), stub just
  `auth.users`/`auth.uid()` and `storage.buckets`/`storage.objects`/
  `storage.foldername()`, apply the real migration file, then run queries as
  a non-superuser `authenticated` role with `set request.jwt.claim.sub` to
  prove row isolation. Catches real bugs (e.g. forgetting
  `storage.objects` needs RLS *enabled*, not just policies — Supabase's
  platform does this for you, so it's easy to forget when hand-writing SQL).
- **`lib/ai.ts` mock mode**: every exported function checks `isAiMocked`
  (true when `GEMINI_API_KEY` is unset) and returns realistic fake data
  instead of calling Gemini, so the rest of the app is buildable/testable
  without a key. Keep this pattern for new AI functions added in later
  phases.
- **ESLint's `react-hooks/purity` rule** flags `Date.now()`/`new Date()`
  called directly in a component's render body (including Server
  Components) as "impure". Pull the computation into a small helper
  function defined outside the component and call that instead — the rule
  only traces direct calls in the component/hook body, not calls made
  through a named helper.
- **Keyword/substring matching on free text is risky** — `"intern"` as a
  plain substring matched "internet" and flagged nearly every Stripe job as
  fresher-friendly (see `lib/ats/fresher.ts` / its test file). Use
  word-boundary regex (`\bword\b`) for short single-word keywords; this
  class of bug is easy to reintroduce when extending keyword lists later
  (job matching in Phase 4, truth-check flagging in Phase 5).
- **Public job board APIs used so far** (all unauthenticated, verified by
  hand): Greenhouse (`boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true`),
  Lever (`api.lever.co/v0/postings/{slug}?mode=json`), Ashby
  (`api.ashbyhq.com/posting-api/job-board/{slug}`). Company board tokens
  aren't guessable from memory alone — verify any new one actually returns
  jobs before adding it to `lib/ats/companies.ts`.
- **Passing extra args to a Server Action from a form** (e.g. a job id the
  button already knows): bind them with `action.bind(null, jobId)` and use
  the bound function with `useActionState` — the form still works as
  `(prevState, formData)` under the hood even though the declared function
  signature is `(jobId, prevState)`. ESLint's `no-unused-vars` will warn on
  an unused last parameter named `_prev` in this shape (harmless — it's a
  warning, not an error, since the preceding bound arg makes positional
  "last unused arg" detection fire).
- **Chrome extension (Manifest V3) + Next.js API auth**: the extension
  can't send the website's auth cookies, so `app/api/extension/*` routes
  use bearer-token auth instead (`lib/supabase/bearer.ts` — a Supabase
  client with the JWT in the `Authorization` header, which still respects
  RLS correctly). Cross-origin fetches from the extension's background
  service worker to `host_permissions`-declared origins don't need CORS
  headers on the server — that exemption only applies to requests made
  from the extension's own context (background/popup), not from a content
  script's page-world fetch.
- **Cloudflare deployment**: "Cloudflare Pages" (classic static hosting) no
  longer supports full-stack Next.js (Server Actions, Route Handlers, a
  Node-runtime proxy). Deployed instead via `@opennextjs/cloudflare` to
  Cloudflare Workers — still free tier, just a different product name.
  Config already in the repo (`wrangler.jsonc`, `open-next.config.ts`);
  see `WAITING_FOR_YOU.md` Phase 8 for the account-specific steps (login,
  secrets, deploy). Workers' free plan caps CPU time at 10ms/request —
  worth knowing if PDF generation ever seems to fail only in production.
- **Next 16's `cacheComponents`/Partial Prerendering is off** — the
  create-next-app scaffold turned it on by default, but OpenNext's
  Cloudflare build warned it isn't fully supported there yet, so it's
  disabled in `next.config.ts`. Don't re-enable it without checking that
  warning is gone first. Any new page needing per-request data just
  renders dynamically by default now — no `export const instant = false`
  needed (that only exists/compiles when `cacheComponents` is on).
- **The "intern"/"internet" substring bug recurred** in `lib/ai.ts`'s mock
  match scorer (same mistake, different file: `jobText.includes("react")`
  matched inside "reaction"). Fixed with a boundary check that treats
  anything non-alphanumeric as a boundary (`(?<![a-z0-9])word(?![a-z0-9])`)
  rather than `\bword\b`, since `\b` doesn't work for keywords containing
  punctuation like "c++" or "node.js". Any future free-text keyword
  matching should use `containsSkillKeyword`-style boundary checks, not
  plain `.includes()`.
- **New Supabase projects don't auto-grant table access to the API roles.**
  RLS policies alone aren't enough: every migration that creates a table must
  also `grant` access to `authenticated` / `anon` / `service_role` as needed
  (see `0007_grants.sql`), or queries fail with "permission denied for table".
- **PDF text extraction uses `unpdf`, not `pdf-parse`.** `pdf-parse` passes in
  Vitest but crashes once Next.js bundles it (missing `pdf.worker.mjs`). Test
  anything that uses PDF libraries in the running app, not only in unit tests.
- **Supabase email templates can't be edited without custom SMTP**, so
  `/auth/confirm` must keep supporting the default emails' `?code=` links as
  well as `?token_hash=`.
