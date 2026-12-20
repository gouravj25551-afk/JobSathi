-- JobSathi: table permissions (GRANTs) for Supabase's API roles.
--
-- Newer Supabase projects don't give the API roles access to new tables
-- automatically, so without this file every query fails with
-- "permission denied for table ...".
--
-- Two locks protect each table, and a request must pass both:
--   1. GRANT (this file): may this role touch the table at all?
--   2. RLS policies (0001-0005): which rows may it see or change?
--
-- Each role gets only what the app needs. Safe to run more than once.

-- Our own server-side jobs (job sync, account deletion).
grant select, insert, update, delete
  on public.profiles, public.resumes, public.jobs, public.job_matches,
     public.applications, public.ai_rate_limits
  to service_role;

-- Signed-in users: their own rows only (RLS enforces "own").
grant select, insert, update, delete
  on public.profiles, public.resumes, public.job_matches, public.applications
  to authenticated;

-- The rate-limit log can't be edited or deleted by users, otherwise they
-- could reset their own limit.
grant select, insert on public.ai_rate_limits to authenticated;

-- Job listings are public and read-only, even when signed out.
grant select on public.jobs to anon, authenticated;
