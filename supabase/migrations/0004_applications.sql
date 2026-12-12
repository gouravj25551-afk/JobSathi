-- JobSathi: a prepared application per (user, job) — tailored resume,
-- cover letter, screening answers, and the truth-check results. Also
-- carries the tracker fields Phase 6 needs (status/notes/applied_at) so we
-- don't need another migration just to add a status column later.

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id uuid not null references public.jobs (id) on delete cascade,
  resume_id uuid not null references public.resumes (id) on delete cascade,
  tailored_resume jsonb not null,
  cover_letter text not null default '',
  screening_answers jsonb not null default '{}'::jsonb,
  truth_check jsonb not null default '{}'::jsonb,
  status text not null default 'preparing'
    check (status in ('saved', 'preparing', 'applied', 'interview', 'offer', 'rejected')),
  notes text not null default '',
  applied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create index if not exists applications_user_id_idx on public.applications (user_id);

alter table public.applications enable row level security;

create policy "applications_select_own"
  on public.applications for select
  using (auth.uid() = user_id);

create policy "applications_insert_own"
  on public.applications for insert
  with check (auth.uid() = user_id);

create policy "applications_update_own"
  on public.applications for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "applications_delete_own"
  on public.applications for delete
  using (auth.uid() = user_id);

create trigger applications_touch_updated_at
  before update on public.applications
  for each row execute function public.touch_updated_at();
