-- JobSathi: a simple sliding-window rate limit log for AI-backed routes,
-- so nobody can run up the Gemini bill. User-owned data; a user can only
-- ever see/write their own rows (not that the app exposes any UI for
-- this table — it's purely internal bookkeeping).

create table if not exists public.ai_rate_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  route text not null,
  called_at timestamptz not null default now()
);

create index if not exists ai_rate_limits_user_route_idx
  on public.ai_rate_limits (user_id, route, called_at desc);

alter table public.ai_rate_limits enable row level security;

create policy "ai_rate_limits_select_own"
  on public.ai_rate_limits for select
  using (auth.uid() = user_id);

create policy "ai_rate_limits_insert_own"
  on public.ai_rate_limits for insert
  with check (auth.uid() = user_id);
