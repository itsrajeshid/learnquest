-- ============================================================================
-- LearnQuest Supabase Schema
-- Run this script once in the Supabase Dashboard -> SQL Editor.
-- Creates tables for player profiles, skill mastery, game sessions (scores &
-- game time), achievements, and scientists read, with Row Level Security (RLS).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Player Profiles (user details, XP, level, streaks, cumulative game time)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text not null default 'Explorer',
  avatar text not null default '🦊',
  grade smallint check (grade is null or (grade >= 0 and grade <= 5)),
  xp integer not null default 0 check (xp >= 0),
  level integer generated always as ((xp / 100) + 1) stored,
  placed boolean not null default false,
  total_play_seconds integer not null default 0 check (total_play_seconds >= 0),
  games_played integer not null default 0 check (games_played >= 0),
  sudoku_solved integer not null default 0 check (sudoku_solved >= 0),
  current_streak_days integer not null default 0 check (current_streak_days >= 0),
  best_streak_days integer not null default 0 check (best_streak_days >= 0),
  last_played_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Skill Progress (adaptive level & accuracy per subject)
-- ----------------------------------------------------------------------------
create table if not exists public.skill_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic text not null check (topic in ('add', 'sub', 'mul', 'frac', 'pat', 'word', 'vow', 'dig', 'sci')),
  level smallint not null default 1 check (level >= 1 and level <= 5),
  recent_results jsonb not null default '[]'::jsonb,
  win_streak smallint not null default 0 check (win_streak >= 0),
  questions_answered integer not null default 0 check (questions_answered >= 0),
  questions_correct integer not null default 0 check (questions_correct >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, topic)
);

-- ----------------------------------------------------------------------------
-- 3. Game Sessions (individual scores, stars, XP earned, and game time)
-- ----------------------------------------------------------------------------
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('place', 'practice', 'sudoku')),
  topic text,
  score integer not null default 0 check (score >= 0),
  total_questions integer not null default 1 check (total_questions > 0),
  accuracy_pct smallint generated always as (round((score::numeric / total_questions) * 100)::smallint) stored,
  stars smallint not null default 0 check (stars >= 0 and stars <= 3),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  hints_used integer not null default 0 check (hints_used >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  played_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Player Achievements (unlocked badges & milestones)
-- ----------------------------------------------------------------------------
create table if not exists public.player_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  achievement_key text not null,
  title text not null,
  description text not null,
  icon text not null default '🏆',
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_key)
);

-- ----------------------------------------------------------------------------
-- 5. Scientists Read (Meet Scientists reading badges)
-- ----------------------------------------------------------------------------
create table if not exists public.scientists_read (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  scientist_name text not null,
  read_at timestamptz not null default now(),
  unique (user_id, scientist_name)
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_skill_progress_user on public.skill_progress (user_id);
create index if not exists idx_game_sessions_user_played on public.game_sessions (user_id, played_at desc);
create index if not exists idx_player_achievements_user on public.player_achievements (user_id);
create index if not exists idx_scientists_read_user on public.scientists_read (user_id);

-- ----------------------------------------------------------------------------
-- Triggers: automatic updated_at & automatic profile creation on sign-up
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_skill_progress_updated_at on public.skill_progress;
create trigger trg_skill_progress_updated_at
  before update on public.skill_progress
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_avatar text;
  v_grade smallint;
  v_grade_raw text;
begin
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'Explorer');
  v_avatar := coalesce(nullif(trim(new.raw_user_meta_data ->> 'avatar'), ''), '🦊');
  v_grade_raw := new.raw_user_meta_data ->> 'grade';

  if v_grade_raw ~ '^[0-5]$' then
    v_grade := v_grade_raw::smallint;
  else
    v_grade := null;
  end if;

  insert into public.profiles (id, email, display_name, avatar, grade)
  values (new.id, new.email, left(v_name, 30), v_avatar, v_grade)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- Every player can only read and modify their own rows.
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.skill_progress enable row level security;
alter table public.game_sessions enable row level security;
alter table public.player_achievements enable row level security;
alter table public.scientists_read enable row level security;

-- profiles
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- skill_progress
drop policy if exists "Users can view own skill progress" on public.skill_progress;
create policy "Users can view own skill progress"
  on public.skill_progress for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own skill progress" on public.skill_progress;
create policy "Users can insert own skill progress"
  on public.skill_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own skill progress" on public.skill_progress;
create policy "Users can update own skill progress"
  on public.skill_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own skill progress" on public.skill_progress;
create policy "Users can delete own skill progress"
  on public.skill_progress for delete
  using (auth.uid() = user_id);

-- game_sessions
drop policy if exists "Users can view own game sessions" on public.game_sessions;
create policy "Users can view own game sessions"
  on public.game_sessions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own game sessions" on public.game_sessions;
create policy "Users can insert own game sessions"
  on public.game_sessions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own game sessions" on public.game_sessions;
create policy "Users can delete own game sessions"
  on public.game_sessions for delete
  using (auth.uid() = user_id);

-- player_achievements
drop policy if exists "Users can view own achievements" on public.player_achievements;
create policy "Users can view own achievements"
  on public.player_achievements for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own achievements" on public.player_achievements;
create policy "Users can insert own achievements"
  on public.player_achievements for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own achievements" on public.player_achievements;
create policy "Users can update own achievements"
  on public.player_achievements for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own achievements" on public.player_achievements;
create policy "Users can delete own achievements"
  on public.player_achievements for delete
  using (auth.uid() = user_id);

-- scientists_read
drop policy if exists "Users can view own scientists read" on public.scientists_read;
create policy "Users can view own scientists read"
  on public.scientists_read for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own scientists read" on public.scientists_read;
create policy "Users can insert own scientists read"
  on public.scientists_read for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own scientists read" on public.scientists_read;
create policy "Users can delete own scientists read"
  on public.scientists_read for delete
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Summary View (respects RLS via security_invoker)
-- ----------------------------------------------------------------------------
create or replace view public.player_summary
with (security_invoker = true)
as
select
  p.id,
  p.display_name,
  p.avatar,
  p.grade,
  p.xp,
  p.level,
  p.placed,
  p.total_play_seconds,
  p.games_played,
  p.sudoku_solved,
  p.current_streak_days,
  p.best_streak_days,
  p.last_played_at,
  (select count(*) from public.player_achievements a where a.user_id = p.id) as achievements_count,
  (select count(*) from public.scientists_read sr where sr.user_id = p.id) as scientists_read_count,
  (select round(avg(gs.accuracy_pct)) from public.game_sessions gs where gs.user_id = p.id and gs.mode <> 'sudoku') as avg_accuracy_pct
from public.profiles p;
