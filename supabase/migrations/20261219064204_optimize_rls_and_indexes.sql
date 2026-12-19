-- Optimize RLS policies, add missing foreign key index, and harden RPC auth checks

create index if not exists idx_game_results_user_id
  on public.game_results (user_id);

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
