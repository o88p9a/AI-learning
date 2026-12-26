-- Saved scores and study sessions for learners who sign in.
--
-- The site calls this database straight from the browser with a public key, so the grants and
-- policies below are the only thing that keeps one learner's rows from another. Test changes with
-- src/account/schema.test.ts.

create table public.sections_read (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) between 1 and 100),
  section_id text not null check (char_length(section_id) between 1 and 100),
  read_at timestamptz not null default now(),
  primary key (user_id, lesson_id, section_id)
);

-- Quizzes, and interview questions as `interview-<question id>`.
create table public.quiz_attempts (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) between 1 and 100),
  taken_at timestamptz not null,
  score integer not null,
  total integer not null check (total > 0),
  missed text[] not null default '{}' check (octet_length(missed::text) <= 10000),
  primary key (user_id, lesson_id, taken_at),
  check (score between 0 and total)
);

create table public.study_sessions (
  user_id uuid not null references auth.users (id) on delete cascade,
  id uuid not null,
  started_at timestamptz not null,
  last_active_at timestamptz not null,
  active_seconds integer not null check (active_seconds >= 0),
  pages text[] not null default '{}' check (octet_length(pages::text) <= 10000),
  primary key (user_id, id),
  check (last_active_at >= started_at)
);

create index study_sessions_recent on public.study_sessions (user_id, started_at desc);

alter table public.sections_read enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.study_sessions enable row level security;

create policy "Learners read their own sections" on public.sections_read
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Learners add their own sections" on public.sections_read
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Learners read their own attempts" on public.quiz_attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Learners add their own attempts" on public.quiz_attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Learners read their own study sessions" on public.study_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Learners add their own study sessions" on public.study_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Learners extend their own study sessions" on public.study_sessions
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Nothing for visitors who are not signed in, whatever the project's defaults are.
revoke all on public.sections_read, public.quiz_attempts, public.study_sessions
  from anon, authenticated;
grant select, insert on public.sections_read, public.quiz_attempts to authenticated;
grant select, insert, update on public.study_sessions to authenticated;

-- Deletes the caller's account. Their rows above go with it.
create function public.delete_account() returns void
  language sql
  security definer
  set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
