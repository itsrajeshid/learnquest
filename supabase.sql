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
