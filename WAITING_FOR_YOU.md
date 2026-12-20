# Waiting for you

Things only you can do, organized by phase. Nothing here blocks the build —
I keep working and use mock/local fallbacks where needed (see "Decisions I
made for you" at the bottom of each phase).

## Right now: run migrations 0001-0006 (do this first)

Your `.env.local` already has working Supabase keys, but **no tables, no
`resumes` storage bucket, and no RLS policies exist yet** — none of the
migration files below have been run against your project. Until you do
this, every page that touches the database (dashboard, resume, jobs,
tracker) will show errors instead of real empty states. This is simple
copy-paste work in the Supabase dashboard — no SQL knowledge needed, you're
just pasting files I already wrote.

1. Go to https://supabase.com/dashboard and open your JobSathi project.
2. Click **SQL Editor** in the left sidebar → **New query**.
3. Open `supabase/migrations/0001_init.sql` in this repo, copy the **whole
   file**, paste it into the SQL editor, click **Run**. You should see
   "Success. No rows returned."
4. Repeat step 3 for each of these files, **in this exact order** (each one
   builds on the last, so order matters):
   - `supabase/migrations/0002_jobs.sql`
   - `supabase/migrations/0003_job_matches.sql`
   - `supabase/migrations/0004_applications.sql`
   - `supabase/migrations/0005_rate_limits.sql`
   - `supabase/migrations/0006_truth_check_status.sql`
5. Check it worked, two ways:
   - In the dashboard: **Table Editor** (left sidebar) should now list
     `profiles`, `resumes`, `jobs`, `job_matches`, `applications`,
     `ai_rate_limits`. **Storage** should show a `resumes` bucket marked
     **Private**.
   - Or just tell me you've run them — I'll verify for real using the keys
     already in `.env.local` (confirm every table and the bucket exist,
     and that Row Level Security is actually on), rather than you having to
     take my word for it.

Once this is confirmed, tell me and I'll run `npm run sync-jobs` myself to
pull in real jobs from Greenhouse/Lever/Ashby (you don't need to run this
one — it just needs the service role key + `JOB_SYNC_SECRET`, which are
already in your `.env.local`).

**Separately, about the Gemini key**: it's set in `.env.local`, but Google
is returning a 403 ("free tier not available for this key's project") —
so AI calls (resume structuring, match scoring, prepare-application) will
fail with a friendly error until that's sorted out, or until Step 2's
Claude connector ships (which doesn't need this key at all for the free
plan). This isn't blocking anything in Step 1: resume upload now works
without any AI, and a failed/unavailable truth check is clearly labeled
"not checked" instead of silently looking like a pass.

## Quick-start checklist (do these in order)

1. Create a Supabase project, get your URL + anon key, paste into
   `.env.local` (Phase 2, step 1-2 below).
2. Turn on email auth + point the email templates at `/auth/confirm`
   (Phase 2, steps 3-3b).
3. Run migrations `0001` through `0005` in the Supabase SQL Editor, in
   order (one per phase — 2, 3, 4, 5, 8 below each link theirs).
4. Get a Gemini API key, paste into `.env.local` (optional — mock mode
   works without it).
5. Get your Supabase **service role** key + make up a `JOB_SYNC_SECRET`,
   paste into `.env.local` (Phase 3).
6. Run `npm run sync-jobs` once to populate real jobs.
7. `npm run dev`, sign up, do one real signup → login → prepare an
   application → download the PDF, end to end, yourself.
8. Load the Chrome extension (`extension/` folder) and try it on a real
   application page (Phase 7).
9. When ready to go live: deploy to Cloudflare (Phase 8 below), then
   update `NEXT_PUBLIC_SITE_URL`, the email templates' site URL, and the
   extension's `host_permissions`/`API_BASE` to your real domain.

---

## Phase 2: Login and resume

### 1. Create your Supabase project

1. Go to https://supabase.com/dashboard and sign in (GitHub login is easiest).
2. Click **New project**. Pick any name (e.g. `jobsathi`), a strong database
   password (save it somewhere — you won't need it day-to-day, but you'll
   want it if you ever connect a DB tool directly), and the region closest to
   India (e.g. `ap-south-1` / Mumbai if offered, else Singapore).
3. Wait ~2 minutes for the project to finish provisioning.

### 2. Get your API URL and anon key

1. In your project, go to **Project Settings** (gear icon, bottom left) →
   **Data API** (or **API** on older dashboards).
2. Copy the **Project URL** — looks like `https://xxxxxxxx.supabase.co`.
3. Go to **Project Settings → API Keys**. Copy the **anon / public** key
   (a long string starting with `eyJ...`). Do NOT use the `service_role` key
   anywhere in this app's client or server code we ship — that key can
   bypass Row Level Security and must never leave the Supabase dashboard.
4. Open `.env.local` in the project root (create it by copying `.env.example`
   if it doesn't exist yet) and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=<your Project URL>
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon key>
   ```

### 3. Turn on email auth + set redirect URLs

1. Go to **Authentication → Sign In / Providers** and make sure **Email** is
   enabled (it is by default).
2. Go to **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000`
   - **Redirect URLs**: add `http://localhost:3000/**` (the `**` wildcard
     covers all our callback routes while developing).
3. Go to **Authentication → Sign In / Providers → Email** and make sure
   **Confirm email** is turned ON (it's on by default) — this is what makes
   new users click a confirmation link before they can log in.
4. (Optional but recommended once you're testing signup a lot): Supabase's
   built-in email sender has a low rate limit (a few emails/hour) on new
   projects. For real testing this is usually fine. If you hit the limit,
   wait an hour, or add your own SMTP under **Project Settings → Auth → SMTP
   Settings** later.

### 3b. Point the confirmation/reset emails at our own route

By default Supabase's emails link straight to Supabase's own domain, which
doesn't play well with our server-side confirmation check. Point them at our
`/auth/confirm` route instead:

1. Go to **Authentication → Email Templates**.
2. Open **Confirm signup**. Find the link (usually
   `<a href="{{ .ConfirmationURL }}">Confirm your email</a>`) and replace
   `{{ .ConfirmationURL }}` with:
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
3. Open **Reset password**. Same change, but with `type=recovery`:
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`
4. Save both templates.

### 4. Run the database migration

1. In the dashboard, go to **SQL Editor** → **New query**.
2. Open `supabase/migrations/0001_init.sql` in this project, copy the whole
   file, paste it into the SQL editor, and click **Run**.
3. You should see "Success. No rows returned". This creates the `profiles`
   and `resumes` tables, their Row Level Security policies, a trigger that
   creates a `profiles` row automatically when someone signs up, and a
   private `resumes` storage bucket.
4. Check it worked: **Table Editor** (left sidebar) should now show
   `profiles` and `resumes` tables. **Storage** (left sidebar) should show a
   `resumes` bucket marked Private.

### 5. Get a Gemini API key (used for resume structuring from Phase 2 onward)

1. Go to https://aistudio.google.com/app/apikey (sign in with a Google
   account).
2. Click **Create API key**, pick "Create API key in new project" if asked.
3. Copy the key and paste it into `.env.local`:
   ```
   GEMINI_API_KEY=<your key>
   GEMINI_MODEL=gemini-2.5-flash-lite
   ```
   The free tier is enough for building and testing this app.

### Decisions I made for you

- **No Docker on this machine**, so I couldn't run `supabase start` (the
  local Supabase stack) to test signup/login/storage against real Supabase
  services. Instead I stood up a throwaway local Postgres (not Supabase —
  just the database engine, via Homebrew) and hand-built minimal stand-ins
  for the bits of Supabase our migration touches (`auth.users`, `auth.uid()`,
  `storage.buckets`/`objects`), then applied `0001_init.sql` for real and ran
  queries as two different fake users to confirm Row Level Security actually
  isolates their data (one user's query never returns another's resume, an
  insert pretending to be someone else is rejected, storage objects are
  scoped per folder). This caught one real bug (storage RLS needs to be
  explicitly enabled when testing outside real Supabase, since the Supabase
  platform normally does that for you) which is now fixed. I still couldn't
  test the actual auth flow (signup email, login, session cookies) since
  that needs real Supabase Auth — please do one real signup + login test
  yourself once your `.env.local` is filled in (steps are in `PROGRESS.md`).
- **No `GEMINI_API_KEY` available either**, so `lib/ai.ts` has a mock mode:
  if `GEMINI_API_KEY` is unset, it returns realistic fake structured-resume
  JSON instead of calling Gemini, so the rest of the app (forms, storage,
  UI) can be built and tested end-to-end without a real key. Once you add
  the key, it automatically switches to calling the real Gemini API — no
  code change needed.

---

## Phase 3: Job feed

### 1. Run the new migration

1. Supabase dashboard → **SQL Editor** → **New query**.
2. Paste the contents of `supabase/migrations/0002_jobs.sql`, click **Run**.
   This adds a `jobs` table that anyone can read, but only our own sync
   script can write to (see below for why that needs a different key).

### 2. Get your service role key (server-only — different from the anon key)

1. **Project Settings → API Keys**. This time copy the **service_role**
   key (not anon). This key bypasses Row Level Security completely.
2. Add it to `.env.local`:
   ```
   SUPABASE_SERVICE_ROLE_KEY=<your service role key>
   ```
   This is different from the Phase 2 note telling you not to use this key
   anywhere in *user-facing* client/server code — here it's used in exactly
   one place (`lib/supabase/admin.ts`), only by our own job-sync script,
   never reachable from a browser request. That's the standard, safe way to
   let a trusted backend job write to a table regular users can only read.
3. Also set a made-up secret so randoms can't trigger the sync route:
   ```
   JOB_SYNC_SECRET=<any random string, e.g. output of `openssl rand -hex 32`>
   ```

### 3. Fetch real jobs

Run:
```
npm run sync-jobs
```
This fetches jobs from the 25 companies in `lib/ats/companies.ts` (verified
real Greenhouse/Lever/Ashby boards), keeps only India-based or remote
postings, and stores them. Takes under a minute. Re-run it anytime to
refresh — it's safe to run repeatedly (upserts, and closes postings that
disappeared). You can also trigger it over HTTP later (e.g. from a
scheduled job) with:
```
curl -X POST http://localhost:3000/api/jobs/sync -H "Authorization: Bearer <JOB_SYNC_SECRET>"
```

### Decisions I made for you

- I could run the ATS fetch logic for real (these are public APIs, no
  credentials needed) but not the database write, since that needs your
  real Supabase project. I verified the three fetchers (Greenhouse, Lever,
  Ashby) against live data and the `jobs` table's Row Level Security
  (public read, no write without the service role key) against the same
  local-Postgres approach as Phase 2.
- While testing, the fresher-friendly detector had a real bug: matching
  "intern" as a plain substring flagged almost every single Stripe job,
  because their standard boilerplate says "increase the GDP of the
  *internet*". Fixed with word-boundary matching and added a regression
  test (`lib/ats/fresher.test.ts`) so it can't silently come back.
- I only ingest jobs that are India-based or remote (see
  `lib/ats/relevance.ts`) — these companies' full boards have thousands of
  US/EU-only roles that aren't realistically reachable for an Indian
  fresher, so pulling in literally everything would bury the useful
  postings. This is a product judgment call, not something CLAUDE.md
  specified — easy to loosen later if you'd rather see everything.

---

## Phase 4: AI match score

### 1. Run the new migration

Supabase dashboard → **SQL Editor** → paste the contents of
`supabase/migrations/0003_job_matches.sql` → **Run**. Adds the
`job_matches` cache table (one row per resume+job pair, owned by the user
like `profiles`/`resumes` — not shared like `jobs`).

### Nothing else needed

No new keys — this phase reuses `GEMINI_API_KEY` from Phase 2 (still runs
in mock mode if you haven't added it) and the regular Supabase setup from
Phase 2.

### Decisions I made for you

- Scoring happens lazily on the `/jobs` page itself (reads the signed-in
  user's primary resume, scores up to 5 not-yet-cached jobs per page load,
  caches the rest), matching "score only when the user opens the jobs
  page, in small batches" from CLAUDE.md. This means the first time you
  open `/jobs` with a lot of results, only the first 5 unscored ones get a
  score — reload the page (or revisit later) to let more fill in.
  Already-scored jobs always sort to the top by score; unscored ones stay
  in their original (newest-first) order below them.
- I couldn't visually screenshot the match UI on the job cards (no live
  Supabase to populate real data against), but the scoring logic itself
  — including the mock heuristic's keyword matching — is covered by
  `lib/ai.test.ts`.

---

## Phase 5: Prepare application

### 1. Run the new migration

Supabase dashboard → **SQL Editor** → paste
`supabase/migrations/0004_applications.sql` → **Run**. Adds the
`applications` table — one row per (user, job), holding the tailored
resume, cover letter, screening answers, and truth-check results. It
already includes the `status`/`notes`/`applied_at` columns Phase 6's
tracker board will need, so there's no extra migration coming for that.

### Nothing else needed

Reuses the Phase 2 Gemini key (mock mode still works without it) and the
regular Supabase setup.

### Decisions I made for you

- The tailored-resume editor only lets you edit **project and experience
  bullets** (where "rewrite using the job's keywords" actually applies) —
  education, skills, achievements, and certifications are carried through
  unedited from your source resume and shown as-is on the downloaded PDF.
  If you want to tweak those per-application too, edit your source resume
  on `/resume` instead, or ask me to extend the editor later.
- The truth check flags whole bullets/answers as "possibly unsupported"
  (highlighted yellow) rather than highlighting individual words inside a
  paragraph — more reliable for an LLM to get right, and good enough to
  catch what matters: a fabricated claim sitting in its own bullet point.
- I generated a real tailored-resume PDF from the mock data and read it
  back myself to check the layout doesn't overflow/clip (see
  `lib/resume/render-pdf.test.ts` for the automated version of this check)
  — this part was fully testable without needing live Supabase or Gemini.

---

## Phase 6: Application tracker

### Nothing needed

No new migration or keys — `applications.status`/`notes`/`applied_at`
were already added in the Phase 5 migration (`0004_applications.sql`),
specifically so this phase wouldn't need its own.

### Decisions I made for you

- Drag-and-drop uses the browser's native HTML5 drag-and-drop API
  (`draggable`, `onDragStart`/`onDragOver`/`onDrop`) rather than a
  drag-and-drop library — no extra dependency, and it's a well-understood
  standard API for a learning project. One trade-off: it's mouse/trackpad
  only, not touch-friendly on mobile. If you want touch support later,
  that's the point where a library (e.g. `@dnd-kit/core`) would earn its
  keep.
- Notes are edited inline on each board card (save on blur), not on the
  `/applications/[id]` editor page — felt like the more natural place to
  jot something down while scanning the board.
- "Interview rate" = (interview + offer) ÷ (applications with an
  `applied_at` date) — shows "—" until you've marked at least one
  application as applied, rather than a misleading 0%.

---

## Phase 7: Chrome extension

### Nothing needed to build it, but you need to load + test it yourself

The extension can't be installed automatically — only you can do that:

1. Run `npm run dev` so the app is live at `http://localhost:3000`.
2. Open `chrome://extensions`, turn on **Developer mode**, click
   **Load unpacked**, and pick the `extension/` folder in this project.
3. Full test steps are in `extension/README.md`.

### Decisions I made for you

- **No Docker/display to run a real Chrome browser in this environment**,
  so I couldn't click through the actual extension popup → Greenhouse/
  Lever/Ashby form → fill flow myself. What I *did* verify for real:
  - Fetched live, current application-form pages from Groww (Greenhouse),
    Meesho (Lever), and Supabase (Ashby) and inspected their actual DOM
    (field ids/names/labels) to write the fill logic — not guessed from
    memory. See `PROGRESS.md` for what I found.
  - Unit-tested the URL-parsing and label-matching logic
    (`extension/lib/field-matcher.js`) against those exact real URLs and
    label strings.
  - Validated `manifest.json` is well-formed JSON and every `.js` file
    parses without a syntax error.
  - Used a dynamic `import()` for the shared logic module instead of
    declaring the content script itself as an ES module (`"type":
    "module"` in a static `content_scripts` manifest entry) — I wasn't
    fully certain that's supported the same way across Chrome versions,
    and dynamic `import()` from a classic content script is a long-settled
    capability, so I took the safer, more conservative option rather than
    guess.
  - **Please do the actual click-through test yourself** before trusting
    this on a real application — it's the one part of this phase I
    genuinely could not verify end-to-end.
- Only fills fields it recognizes by a fixed set of keywords (see
  `CATEGORY_KEYWORDS` in `lib/field-matcher.js`) — company-specific
  questions outside that list are deliberately left blank rather than
  risking a wrong guess.
- `/api/extension/login` currently has no rate limiting — same gap every
  auth-adjacent endpoint has until Phase 8 adds it project-wide.

---

## Phase 8: Safety, limits, launch prep

### 1. Run the new migration

Supabase dashboard → **SQL Editor** → paste
`supabase/migrations/0005_rate_limits.sql` → **Run**. Adds the
`ai_rate_limits` log table the rate limiter reads/writes.

### 2. Deploy to Cloudflare

**Important first: "Cloudflare Pages" has moved on.** When CLAUDE.md was
written, "Cloudflare Pages" meant Cloudflare's static-hosting product. As
of now, Cloudflare itself steers full-stack Next.js apps (Server Actions,
Route Handlers, a Node-runtime proxy — everything this app uses) toward
**Cloudflare Workers** instead, via an adapter. I researched this rather
than guess, since giving you a deploy guide for a deprecated path would
have wasted your time. I used the **OpenNext adapter**
(`@opennextjs/cloudflare`) — the mature, stable option (Cloudflare's own
newer "vinext" tool is still in beta). It's still Cloudflare, still free
tier — just a different product name than CLAUDE.md originally said.

I already ran the adapter's setup for you (`npx @opennextjs/cloudflare
migrate`) and verified the build completes — `wrangler.jsonc`,
`open-next.config.ts`, `.dev.vars`, `public/_headers`, and the
`preview`/`deploy` npm scripts are all already in the repo. You just need
to connect it to your actual Cloudflare account:

1. Go to https://dash.cloudflare.com and sign up / log in (free).
2. From the project root, run:
   ```
   npx wrangler login
   ```
   This opens a browser tab to authorize the CLI against your account.
3. Set your production secrets (these do **not** come from `.env.local` —
   Cloudflare Workers needs them set separately):
   ```
   npx wrangler secret put NEXT_PUBLIC_SUPABASE_URL
   npx wrangler secret put NEXT_PUBLIC_SUPABASE_ANON_KEY
   npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put GEMINI_MODEL
   npx wrangler secret put JOB_SYNC_SECRET
   npx wrangler secret put NEXT_PUBLIC_SITE_URL
   ```
   Each prompts you to paste the value. For `NEXT_PUBLIC_SITE_URL`, use the
   `*.workers.dev` URL Cloudflare gives you after your first deploy (or a
   custom domain if you set one up) — not `localhost`.
4. Deploy:
   ```
   npm run deploy
   ```
   This builds Next.js, transforms it for Workers, and pushes it live.
   Cloudflare prints your live URL when it's done.
5. **Go back and update `NEXT_PUBLIC_SITE_URL`** (step 3) to match the real
   URL you were just given, then redeploy (`npm run deploy` again) so
   email confirmation/reset links point at the right place.
6. In Supabase, update **Authentication → URL Configuration** (Site URL
   and Redirect URLs) to your real domain instead of `localhost:3000`, and
   re-check the email template step in Phase 2 above still points at
   `{{ .SiteURL }}` (it auto-updates since it's templated).

### 3. Keep the job feed fresh (optional but recommended)

`/api/jobs/sync` needs to be triggered on a schedule once live — nothing
calls it automatically. The simplest free option is a scheduled GitHub
Actions workflow in this repo:

```yaml
# .github/workflows/sync-jobs.yml
on:
  schedule:
    - cron: "0 */6 * * *" # every 6 hours
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - run: |
          curl -X POST https://<your-domain>/api/jobs/sync \
            -H "Authorization: Bearer ${{ secrets.JOB_SYNC_SECRET }}"
```
Add `JOB_SYNC_SECRET` as a GitHub Actions repository secret (same value as
in Cloudflare) if you set this up. I didn't create this file myself since
it needs your real deployed domain to be useful.

### Decisions I made for you

- **Cloudflare Workers' free plan caps CPU time at 10ms per request.**
  This is a real constraint I can't fully evaluate without a live
  deployment — PDF generation (`lib/resume/render-pdf.ts`) and PDF text
  extraction (`lib/resume/extract-text.ts`) are the two places doing
  actual CPU work (AI calls mostly wait on the network, which doesn't
  count against this limit). **Please test resume upload and PDF download
  on the real deployed site once it's live.** If you see timeout-ish
  errors there specifically, Cloudflare's $5/month Workers plan removes
  this cap — you don't need it to launch, only if you hit it.
- **Disabled Next.js's `cacheComponents`/Partial Prerendering** (an
  experimental Next 16 feature the original project scaffold turned on by
  default) after OpenNext's Cloudflare build explicitly warned it isn't
  fully supported there yet. This also removed several `export const
  instant = false` lines I'd added in earlier phases — they're meaningless
  without that flag and became hard build errors once I turned it off, so
  I deleted them rather than leave dead code. The app's actual behavior
  (static where possible, dynamic where needed) is unchanged; it just uses
  Next's older, more broadly-compatible rendering model now.
- **Rate limits** (`lib/rate-limit.ts`): resume structuring 10/hour, job
  match scoring 60/hour, prepare-application 20/hour, per user — generous
  enough not to bother a real user, tight enough to stop a runaway loop
  or script from running up the Gemini bill. Logged in a database table
  rather than in-memory, since Cloudflare Workers don't share memory
  across requests the way a single persistent server would.
- **Free limit**: 5 *newly prepared* applications per calendar month,
  shown on the dashboard and on each job's page. Re-preparing (regenerating)
  an application you've already started doesn't count again — only brand
  new ones do.
- **Account deletion**: verified for real (not just reviewed) against a
  local Postgres — created two users with profiles/resumes/applications/
  job_matches, deleted one's `auth.users` row, and confirmed every one of
  their rows disappeared via the `on delete cascade` foreign keys while
  the other user's data was untouched. The storage file (resume PDF) and
  the `auth.users` row itself are deleted explicitly in
  `deleteAccountAction` (via the service-role admin client, since a user
  can't delete their own `auth.users` row through the normal client) —
  please still do one real test yourself (create a throwaway test account,
  delete it, confirm in the Supabase dashboard that its rows are gone).
- I did not write a dedicated terms-of-service page or cookie-consent
  banner — not mentioned in CLAUDE.md's Phase 8 scope, and legal copy
  beyond "here's what we store and why" (which the Privacy page already
  covers) isn't something I should be drafting unprompted.

---

## Phase 9: Launch readiness, Step 1 — base fixes

### 1. Run the new migration

Supabase dashboard → **SQL Editor** → paste
`supabase/migrations/0006_truth_check_status.sql` → **Run**. Adds a
`truth_check_status` column (`'passed' | 'flagged' | 'not_checked'`) to
`applications` — see the migrations walkthrough at the top of this file if
you haven't run 0001-0005 yet either.

### Nothing else needed

No new keys for this step.

### Decisions I made for you

- **The free plan's AI direction changed**: instead of JobSathi calling
  Gemini on your behalf for every user (which costs you money and was
  failing anyway — see the 403 note at the top of this file), the free
  plan will have users connect their own Claude via a remote MCP server
  (Step 2, not built yet). Resume upload no longer calls any AI at all —
  it saves the PDF and its extracted text immediately, and you fill in
  the structured fields yourself (or wait for Step 2's connector). This
  also means `uploadResumeAction` doesn't need the "resume-structure"
  rate limit anymore — removed that call, though the rate-limit route
  name stays defined in `lib/rate-limit.ts` since Step 2's MCP tools will
  likely want their own limit.
- **`isAiMocked` now also checks `NODE_ENV !== "production"`.** Before,
  it only checked whether `GEMINI_API_KEY` was set — meaning if a real
  deployed site ever ended up without a configured key (expired, billing
  issue, whatever), every AI feature would have silently started
  returning realistic-looking *fake* match scores, cover letters, etc. to
  real users, with no visual difference from the real thing. Now, a
  missing key in production makes these functions throw instead, which
  every caller already catches and turns into a plain "couldn't do this
  right now" message — never invented content presented as real.
- **The truth-check bug you flagged is fixed**: `prepareApplicationAction`
  now records an explicit `truth_check_status` — `'passed'` (ran, nothing
  flagged), `'flagged'` (ran, found something), or `'not_checked'` (the
  AI call itself failed, so the check never ran). The application page
  shows a distinct, prominent warning for `'not_checked'` — "The truth
  check didn't run... nothing has been verified" — instead of the old
  behavior, which silently saved a failed check as if it had passed with
  zero flags. Since Gemini is currently returning 403 for your key, every
  *new* prepare-application attempt will hit this path and show
  `not_checked` until that's resolved or Step 2 ships — this is the
  honest, hard-rule-compliant behavior, not a bug.
- I did **not** attempt to make `prepareApplicationAction` itself work
  without AI (e.g. by copying the resume as-is with a blank cover letter)
  — you didn't ask for that in Step 1, and it's naturally superseded by
  Step 2's Claude-connector tools doing this work instead. Right now,
  preparing an application will show a friendly error until either your
  Gemini key works or Step 2 ships.
