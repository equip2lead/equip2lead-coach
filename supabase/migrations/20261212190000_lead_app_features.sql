-- Lead in 21: sign-in by phone + PIN, daily push reminders, Circles, partner applications.
-- Everything is new and prefixed lead_; nothing in the coaching tables changes.

-- 1. Profile extras: reminder time and time zone
alter table public.lead_profiles add column if not exists phone text;
alter table public.lead_profiles add column if not exists remind_on boolean not null default false;
alter table public.lead_profiles add column if not exists remind_hour smallint check (remind_hour between 0 and 23);
alter table public.lead_profiles add column if not exists tz text check (char_length(tz) <= 64);

-- 2. Phone + PIN logins (read only by the lead-auth edge function, never by the browser)
create table if not exists public.lead_pins (
  user_id      uuid primary key references auth.users(id) on delete cascade,
  phone        text not null unique check (phone ~ '^\+[1-9][0-9]{6,14}$'),
  pin_hash     text not null,
  salt         text not null,
  failed       smallint not null default 0,
  locked_until timestamptz,
  updated_at   timestamptz not null default now()
);
alter table public.lead_pins enable row level security;  -- no policies: service role only

-- 3. Private settings for server jobs (VAPID keys, cron key). Service role only.
create table if not exists public.lead_secrets (
  name  text primary key,
  value text not null
);
alter table public.lead_secrets enable row level security;

-- 4. Push subscriptions
create table if not exists public.lead_push_subs (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  endpoint     text not null unique check (char_length(endpoint) <= 1000),
  p256dh       text not null check (char_length(p256dh) <= 200),
  auth         text not null check (char_length(auth) <= 100),
  last_sent_on date,
  created_at   timestamptz not null default now()
);
create index if not exists lead_push_subs_user_idx on public.lead_push_subs (user_id);
alter table public.lead_push_subs enable row level security;
create policy "lead_push_subs: own rows" on public.lead_push_subs
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 5. Circles: small groups doing the 21 days together
create table if not exists public.lead_circles (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  code       text not null unique check (code ~ '^[A-Z0-9]{6}$'),
  owner      uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.lead_circle_members (
  circle_id uuid not null references public.lead_circles(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);
create index if not exists lead_circle_members_user_idx on public.lead_circle_members (user_id);
alter table public.lead_circles enable row level security;
alter table public.lead_circle_members enable row level security;

create or replace function public.lead_is_member(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from lead_circle_members where circle_id = c and user_id = auth.uid());
$$;

create policy "lead_circles: members read" on public.lead_circles
  for select to authenticated using (public.lead_is_member(id) or owner = (select auth.uid()));
create policy "lead_circles: owner deletes" on public.lead_circles
  for delete to authenticated using (owner = (select auth.uid()));
create policy "lead_circle_members: members read" on public.lead_circle_members
  for select to authenticated using (public.lead_is_member(circle_id));
create policy "lead_circle_members: leave" on public.lead_circle_members
  for delete to authenticated using (user_id = (select auth.uid()));

-- Create a circle (and join it) in one step
create or replace function public.lead_create_circle(p_name text) returns table (id uuid, code text)
language plpgsql security definer set search_path = public as $$
declare c uuid; k text; tries int := 0;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if (select count(*) from lead_circles where owner = auth.uid()) >= 10 then raise exception 'too many circles'; end if;
  loop
    k := upper(substr(translate(encode(extensions.gen_random_bytes(8), 'base64'), '+/=0O1IL', ''), 1, 6));
    exit when char_length(k) = 6 and not exists (select 1 from lead_circles where lead_circles.code = k);
    tries := tries + 1; if tries > 20 then raise exception 'try again'; end if;
  end loop;
  insert into lead_circles (name, code, owner) values (left(trim(p_name), 60), k, auth.uid()) returning lead_circles.id into c;
  insert into lead_circle_members (circle_id, user_id) values (c, auth.uid());
  return query select c, k;
end $$;

-- Join with a code (max 50 people per circle)
create or replace function public.lead_join_circle(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select lead_circles.id into c from lead_circles where lead_circles.code = upper(trim(p_code));
  if c is null then raise exception 'code not found'; end if;
  if (select count(*) from lead_circle_members where circle_id = c) >= 50 then raise exception 'circle full'; end if;
  insert into lead_circle_members (circle_id, user_id) values (c, auth.uid()) on conflict do nothing;
  return c;
end $$;

-- What members of a circle see about each other: name, country, days done, last lesson
create or replace function public.lead_circle_board(p_circle uuid)
returns table (user_id uuid, display_name text, country text, days_done int, xp int, last_at timestamptz, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not lead_is_member(p_circle) then raise exception 'not a member'; end if;
  return query
    select m.user_id, p.display_name, p.country,
           coalesce(count(g.day), 0)::int,
           coalesce(sum(g.xp), 0)::int + 20 * coalesce(count(g.acted_at), 0)::int,
           max(g.completed_at),
           m.user_id = auth.uid()
    from lead_circle_members m
    left join lead_profiles p on p.user_id = m.user_id
    left join lead_progress g on g.user_id = m.user_id
    where m.circle_id = p_circle
    group by m.user_id, p.display_name, p.country
    order by 4 desc, 6 desc nulls last;
end $$;

revoke all on function public.lead_create_circle(text) from public, anon;
revoke all on function public.lead_join_circle(text) from public, anon;
revoke all on function public.lead_circle_board(uuid) from public, anon;
grant execute on function public.lead_create_circle(text) to authenticated;
grant execute on function public.lead_join_circle(text) to authenticated;
grant execute on function public.lead_circle_board(uuid) to authenticated;

-- 6. Partner plans: organisations apply to add a short plan (max 7 days)
create table if not exists public.lead_partner_applications (
  id           bigint generated always as identity primary key,
  org_name     text not null check (char_length(org_name) between 2 and 120),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  email        text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  phone        text check (char_length(phone) <= 30),
  country      text check (char_length(country) <= 60),
  website      text check (char_length(website) <= 200),
  audience     text check (char_length(audience) <= 500),
  plan_title   text not null check (char_length(plan_title) between 2 and 120),
  plan_summary text not null check (char_length(plan_summary) between 10 and 2000),
  days         smallint not null check (days between 1 and 7),
  lang         text not null check (lang in ('en', 'fr', 'es')),
  status       text not null default 'new' check (status in ('new', 'reviewing', 'approved', 'declined')),
  created_at   timestamptz not null default now()
);
alter table public.lead_partner_applications enable row level security;
create policy "lead_partner_applications: anyone can apply" on public.lead_partner_applications
  for insert to anon, authenticated with check (status = 'new');
