-- JobSathi: shared "jobs" table, populated by our server-side sync job
-- (service_role key, bypasses RLS) and readable by anyone — job listings
-- aren't private data. Regular users can never insert/update/delete rows
-- here directly; only our own sync script can, via the service role key.

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('greenhouse', 'lever', 'ashby')),
  company_slug text not null,
  company_name text not null,
  external_id text not null,
  title text not null,
  location text not null default '',
  is_remote boolean not null default false,
  is_fresher_friendly boolean not null default false,
  description_html text not null default '',
  url text not null,
  posted_at timestamptz,
  status text not null default 'open' check (status in ('open', 'closed')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, external_id)
);

create index if not exists jobs_status_posted_at_idx
  on public.jobs (status, posted_at desc);
create index if not exists jobs_fresher_friendly_idx
  on public.jobs (is_fresher_friendly);

alter table public.jobs enable row level security;

create policy "jobs_select_all"
  on public.jobs for select
  using (true);

create trigger jobs_touch_updated_at
  before update on public.jobs
  for each row execute function public.touch_updated_at();
