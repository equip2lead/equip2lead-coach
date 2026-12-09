-- Equip2Lead App ("Lead in 21"): the free daily leadership app.
-- Lesson content lives in the code (lib/lead/content); these tables only hold
-- each person's settings and progress. Nothing here touches the coaching tables.

create table if not exists public.lead_profiles (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  lang         text not null default 'en' check (lang in ('en', 'fr', 'es')),
  country      text check (country ~ '^[A-Z]{2}$'),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.lead_progress (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  day          smallint not null check (day between 1 and 21),
  completed_at timestamptz not null default now(),
  xp           smallint not null default 0 check (xp between 0 and 100),
  action_note  text check (char_length(action_note) <= 500),   -- the "I did it" proof
  reflection   text check (char_length(reflection) <= 1000),
  unique (user_id, day)
);

create index if not exists lead_progress_user_idx on public.lead_progress (user_id, completed_at desc);

alter table public.lead_profiles enable row level security;
alter table public.lead_progress enable row level security;

create policy "lead_profiles: own row" on public.lead_profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "lead_progress: own rows" on public.lead_progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
