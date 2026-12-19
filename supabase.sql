-- LearnQuest database setup reference.
-- NOTE: Database schema changes are now managed via versioned migrations in
-- supabase/migrations/ and deployed automatically via GitHub Actions.
-- This file is kept in sync as a standalone reference script.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  avatar text,
  grade smallint,
  xp int not null default 0,
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  progress jsonb not null default '{}'::jsonb,
  show_board boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.game_results (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mode text not null,
  correct int not null,
  total int not null,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists show_board boolean not null default true;

create index if not exists idx_game_results_user_id on public.game_results (user_id);

alter table public.profiles enable row level security;
alter table public.game_results enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "own results" on public.game_results;
create policy "own results" on public.game_results
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Let logged-in users use the tables through the API (needed on projects that do not grant this automatically).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.game_results to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ===== Leaderboard (run this part once; safe to re-run) =====
create or replace function public.leaderboard(p_grade smallint default null)
returns table (rank bigint, nickname text, avatar text, grade smallint, xp int, is_me boolean, total bigint)
language sql stable security definer set search_path = '' as $$
  with r as (
    select id, nickname, avatar, grade, xp,
           rank() over (order by xp desc) as rk,
           count(*) over () as total
    from public.profiles
    where (select auth.uid()) is not null
      and (show_board or id = (select auth.uid()))
      and (p_grade is null or grade = p_grade)
  )
  select rk, nickname, avatar, grade, xp, (id = (select auth.uid())), total
  from r where rk <= 10 or id = (select auth.uid())
  order by rk, nickname limit 15;
$$;
revoke all on function public.leaderboard(smallint) from public, anon;
grant execute on function public.leaderboard(smallint) to authenticated;

-- ===== My Universe: let kids visit each other's houses (read-only) =====
-- Only the house data is shared. Nothing else from a profile is exposed.
create or replace function public.list_homes()
returns table (id uuid, nickname text, avatar text, grade smallint, title text, items int)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nickname, p.avatar, p.grade,
         coalesce(p.progress->'home'->>'name','') as title,
         coalesce(jsonb_array_length(p.progress->'home'->'placed'),0)::int as items
  from public.profiles p
  where (select auth.uid()) is not null
    and p.id <> (select auth.uid())
    and p.progress ? 'home'
    and coalesce((p.progress->'home'->>'pub')::boolean, true)
    and coalesce(jsonb_array_length(p.progress->'home'->'placed'),0) > 0
  order by p.updated_at desc
  limit 40;
$$;
create or replace function public.get_home(p_id uuid)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nickname', p.nickname, 'avatar', p.avatar, 'home', p.progress->'home')
  from public.profiles p
  where (select auth.uid()) is not null
    and p.id = p_id
    and p.progress ? 'home'
    and coalesce((p.progress->'home'->>'pub')::boolean, true);
$$;
revoke all on function public.list_homes() from public, anon;
revoke all on function public.get_home(uuid) from public, anon;
grant execute on function public.list_homes() to authenticated;
grant execute on function public.get_home(uuid) to authenticated;

notify pgrst, 'reload schema';
