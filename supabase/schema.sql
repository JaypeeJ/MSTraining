-- Run this once in Supabase (stages: why, guided, unguided and the optional timed 'challenge' speed run): SQL Editor -> New query -> paste -> Run.
-- It creates the tables, locks them down with Row Level Security, and adds the three functions the site calls.
-- Users live in Supabase's own auth.users table (passwords are handled by Supabase Auth, never by this site).

create table if not exists public.progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tool    text not null check (tool ~ '^[a-z]{2,20}$'),
  lesson  text not null check (lesson ~ '^[A-Za-z0-9_-]{1,40}$'),
  stage   text not null check (stage in ('why','guided','unguided','challenge')),
  best    integer not null check (best between 0 and 100),
  updated timestamptz not null default now(),
  primary key (user_id, tool, lesson, stage)
);

create table if not exists public.attempts (
  id      bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tool    text not null check (tool ~ '^[a-z]{2,20}$'),
  lesson  text not null check (lesson ~ '^[A-Za-z0-9_-]{1,40}$'),
  stage   text not null check (stage in ('why','guided','unguided','challenge')),
  score   integer not null check (score between 0 and 100),
  seconds integer not null check (seconds between 0 and 86400),
  steps   integer not null check (steps between 0 and 10000),
  created timestamptz not null default now()
);
create index if not exists attempts_user_created on public.attempts (user_id, created desc);

-- Row Level Security: a signed-in user can only READ their own rows. Nobody can write directly; writes go through save_progress().
alter table public.progress enable row level security;
alter table public.attempts enable row level security;
drop policy if exists "read own progress" on public.progress;
drop policy if exists "read own attempts" on public.attempts;
create policy "read own progress" on public.progress for select to authenticated using (auth.uid() = user_id);
create policy "read own attempts" on public.attempts for select to authenticated using (auth.uid() = user_id);

-- Save one completed stage: logs the attempt and keeps the best score. Limited to 30 saves per minute per user.
create or replace function public.save_progress(p_tool text, p_lesson text, p_stage text, p_score int, p_seconds int, p_steps int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if (select count(*) from public.attempts where user_id = auth.uid() and created > now() - interval '1 minute') >= 30 then
    raise exception 'too many saves, slow down';
  end if;
  insert into public.attempts (user_id, tool, lesson, stage, score, seconds, steps)
    values (auth.uid(), p_tool, p_lesson, p_stage, p_score, p_seconds, p_steps);
  insert into public.progress (user_id, tool, lesson, stage, best)
    values (auth.uid(), p_tool, p_lesson, p_stage, p_score)
    on conflict (user_id, tool, lesson, stage)
    do update set best = greatest(public.progress.best, excluded.best), updated = now();
end $$;

-- Let a user delete their own account and, through "on delete cascade", all of their data.
create or replace function public.delete_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- A tiny function the daily keep-alive job calls so a free project is not paused for inactivity.
create or replace function public.ping() returns integer language sql stable as $$ select 1 $$;

revoke all on function public.save_progress(text,text,text,int,int,int) from public, anon;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.save_progress(text,text,text,int,int,int) to authenticated;
grant execute on function public.delete_account() to authenticated;
grant execute on function public.ping() to anon, authenticated;

-- Upgrade for projects created before the timed 'challenge' (speed run) stage existed. Safe to run again.
alter table public.progress drop constraint if exists progress_stage_check;
alter table public.progress add constraint progress_stage_check check (stage in ('why','guided','unguided','challenge'));
alter table public.attempts drop constraint if exists attempts_stage_check;
alter table public.attempts add constraint attempts_stage_check check (stage in ('why','guided','unguided','challenge'));
