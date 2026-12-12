-- JobSathi: caches AI match scores per (resume, job) pair so the same job
-- is never scored twice for the same resume. User-owned data (like
-- profiles/resumes), not shared like "jobs" — normal RLS applies.

create table if not exists public.job_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  resume_id uuid not null references public.resumes (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  score integer not null check (score >= 0 and score <= 100),
  matching_skills jsonb not null default '[]'::jsonb,
  missing_skills jsonb not null default '[]'::jsonb,
  reason text not null default '',
  should_apply text not null check (should_apply in ('yes', 'maybe', 'no')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (resume_id, job_id)
);

create index if not exists job_matches_user_id_idx on public.job_matches (user_id);

alter table public.job_matches enable row level security;

create policy "job_matches_select_own"
  on public.job_matches for select
  using (auth.uid() = user_id);

create policy "job_matches_insert_own"
  on public.job_matches for insert
  with check (auth.uid() = user_id);

create policy "job_matches_update_own"
  on public.job_matches for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "job_matches_delete_own"
  on public.job_matches for delete
  using (auth.uid() = user_id);

create trigger job_matches_touch_updated_at
  before update on public.job_matches
  for each row execute function public.touch_updated_at();
