# Waiting for you

Things only you can do, organized by phase. Nothing here blocks the build —
I keep working and use mock/local fallbacks where needed (see "Decisions I
made for you" at the bottom of each phase).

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
