-- LearnQuest database setup. Paste into Supabase: SQL Editor > New query > Run.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null,
  avatar text,
  grade smallint,
  xp int not null default 0,
  strengths text[] not null default '{}',
  weaknesses text[] not null default '{}',
  progress jsonb not null default '{}'::jsonb,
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
alter table public.profiles enable row level security;
alter table public.game_results enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "own results" on public.game_results;
create policy "own results" on public.game_results for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Let logged-in users use the tables through the API (needed on projects that do not grant this automatically).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.game_results to authenticated;
grant usage, select on all sequences in schema public to authenticated;
notify pgrst, 'reload schema';

-- ===== Leaderboard (run this part once; safe to re-run) =====
alter table public.profiles add column if not exists show_board boolean not null default true;
create or replace function public.leaderboard(p_grade smallint default null)
returns table (rank bigint, nickname text, avatar text, grade smallint, xp int, is_me boolean, total bigint)
language sql stable security definer set search_path = public as $$
  with r as (
    select id, nickname, avatar, grade, xp,
           rank() over (order by xp desc) as rk,
           count(*) over () as total
    from public.profiles
    where (show_board or id = auth.uid()) and (p_grade is null or grade = p_grade)
  )
  select rk, nickname, avatar, grade, xp, (id = auth.uid()), total
  from r where rk <= 10 or id = auth.uid()
  order by rk, nickname limit 15;
$$;
revoke all on function public.leaderboard(smallint) from public, anon;
grant execute on function public.leaderboard(smallint) to authenticated;
notify pgrst, 'reload schema';

-- ===== My Universe: Cozy Main Street shared neighborhood (read-only) =====
-- Every visible player has a house on the same street. Only house display data is exposed.
drop function if exists public.list_homes();
create or replace function public.list_homes()
returns table (
  id uuid,
  nickname text,
  avatar text,
  grade smallint,
  xp int,
  title text,
  items int,
  street jsonb,
  is_me boolean
)
language sql stable security definer set search_path = '' as $$
  select
    p.id,
    p.nickname,
    p.avatar,
    p.grade,
    p.xp,
    coalesce(p.progress->'home'->>'name', '') as title,
    coalesce(jsonb_array_length(p.progress->'home'->'placed'), 0)::int as items,
    coalesce(p.progress->'home'->'street', '{}'::jsonb) as street,
    (p.id = (select auth.uid())) as is_me
  from public.profiles p
  where (select auth.uid()) is not null
    and (p.id = (select auth.uid()) or coalesce((p.progress->'home'->>'pub')::boolean, true))
  order by (p.id = (select auth.uid())) desc, p.xp desc, p.nickname asc
  limit 100;
$$;
create or replace function public.get_home(p_id uuid)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'nickname', p.nickname,
    'avatar', p.avatar,
    'grade', p.grade,
    'xp', p.xp,
    'home', coalesce(p.progress->'home', '{}'::jsonb)
  )
  from public.profiles p
  where (select auth.uid()) is not null
    and p.id = p_id
    and (p.id = (select auth.uid()) or coalesce((p.progress->'home'->>'pub')::boolean, true));
$$;
revoke all on function public.list_homes() from public, anon;
revoke all on function public.get_home(uuid) from public, anon;
grant execute on function public.list_homes() to authenticated;
grant execute on function public.get_home(uuid) to authenticated;
notify pgrst, 'reload schema';

-- ===== Leaderboard v2: every visible player, with my own position (safe to re-run) =====
create or replace function public.leaderboard(p_grade smallint default null)
returns table (rank bigint, nickname text, avatar text, grade smallint, xp int, is_me boolean, total bigint)
language sql stable security definer set search_path = '' as $$
  with r as (
    select id, nickname, avatar, grade, xp,
           rank() over (order by xp desc) as rk,
           count(*) over () as total
    from public.profiles
    where (select auth.uid()) is not null
      and (coalesce(show_board, true) or id = (select auth.uid()))
      and (p_grade is null or grade = p_grade)
  )
  select rk, nickname, avatar, grade, xp, (id = (select auth.uid())), total
  from r
  order by rk, nickname
  limit 500;
$$;
revoke all on function public.leaderboard(smallint) from public, anon;
grant execute on function public.leaderboard(smallint) to authenticated;
notify pgrst, 'reload schema';

-- ===== Friend Invites (safe to re-run) =====
create table if not exists public.friend_invites (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  inviter_name text not null,
  friend_email text not null check (friend_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  friend_name text,
  invite_code text not null unique,
  note text,
  status text not null default 'sent' check (status in ('sent', 'accepted')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  unique (inviter_id, friend_email)
);
create index if not exists idx_friend_invites_inviter_created
  on public.friend_invites (inviter_id, created_at desc);
alter table public.friend_invites enable row level security;
drop policy if exists "own invites select" on public.friend_invites;
create policy "own invites select"
  on public.friend_invites for select
  to authenticated
  using ((select auth.uid()) = inviter_id);
drop policy if exists "own invites insert" on public.friend_invites;
create policy "own invites insert"
  on public.friend_invites for insert
  to authenticated
  with check ((select auth.uid()) = inviter_id);
drop policy if exists "own invites delete" on public.friend_invites;
create policy "own invites delete"
  on public.friend_invites for delete
  to authenticated
  using ((select auth.uid()) = inviter_id);
revoke all on public.friend_invites from public, anon;
grant select, insert, delete on public.friend_invites to authenticated;

create or replace function public.accept_invite(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_code text := upper(trim(coalesce(p_code, '')));
  v_row record;
begin
  if v_uid is null or v_code = '' then
    return jsonb_build_object('ok', false);
  end if;
  update public.friend_invites
     set status = 'accepted',
         accepted_at = coalesce(accepted_at, now())
   where invite_code = v_code
     and inviter_id <> v_uid
     and status = 'sent'
  returning inviter_name into v_row;
  if not found then
    return jsonb_build_object('ok', false);
  end if;
  return jsonb_build_object('ok', true, 'inviter_name', v_row.inviter_name);
end;
$$;
revoke all on function public.accept_invite(text) from public, anon;
grant execute on function public.accept_invite(text) to authenticated;
notify pgrst, 'reload schema';


-- ===== AI & Daily Crawled Question Bank (safe to re-run) =====
create table if not exists public.question_bank (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (topic in (
    'add','sub','mul','frac','pat','word','vow','dig',
    'sci','geo','nat','scioly','moems','nlmc','invent',
    'explora','rsm','meas','gram','kang'
  )),
  min_grade smallint not null default 0 check (min_grade between 0 and 5),
  max_grade smallint not null default 5 check (max_grade between 0 and 5 and max_grade >= min_grade),
  prompt text not null,
  visual text not null default '<span class="big">✨</span>',
  answer text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  lesson text not null default '',
  source text not null default 'crawler',
  source_url text,
  difficulty smallint not null default 2 check (difficulty between 1 and 5),
  fingerprint text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  refreshed_at timestamptz not null default now()
);
create index if not exists idx_qbank_active_topic_grade
  on public.question_bank (active, topic, min_grade, max_grade);
create index if not exists idx_qbank_refreshed_at
  on public.question_bank (refreshed_at desc);
alter table public.question_bank enable row level security;
drop policy if exists "public read active questions" on public.question_bank;
create policy "public read active questions"
  on public.question_bank for select
  to anon, authenticated
  using (active = true);
revoke all on public.question_bank from public, anon, authenticated;
grant select on public.question_bank to anon, authenticated;

create table if not exists public.question_refresh_runs (
  id bigint generated always as identity primary key,
  source text not null,
  fetched_count int not null default 0,
  inserted_count int not null default 0,
  skipped_count int not null default 0,
  status text not null default 'ok' check (status in ('ok','partial','error')),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_qrefresh_created_at
  on public.question_refresh_runs (created_at desc);
alter table public.question_refresh_runs enable row level security;
drop policy if exists "public read refresh runs" on public.question_refresh_runs;
create policy "public read refresh runs"
  on public.question_refresh_runs for select
  to anon, authenticated
  using (true);
revoke all on public.question_refresh_runs from public, anon, authenticated;
grant select on public.question_refresh_runs to anon, authenticated;
notify pgrst, 'reload schema';
