-- Lead in 21: anonymous learning funnel (no names) + admin views for stats and partner applications.
create table if not exists public.lead_events (
  id bigint generated always as identity primary key,
  device text not null check (char_length(device) between 8 and 64),
  kind text not null check (kind in ('land','onboard','day_start','day_done','signup','install')),
  day int check (day between 1 and 21),
  lang text check (lang in ('en','fr','es')),
  country text check (char_length(country) <= 2),
  created_at timestamptz not null default now()
);
create index if not exists lead_events_kind_time on public.lead_events(kind, created_at);
alter table public.lead_events enable row level security;
drop policy if exists lead_events_insert on public.lead_events;
create policy lead_events_insert on public.lead_events for insert to anon, authenticated with check (true);
grant insert on public.lead_events to anon, authenticated;
grant usage on sequence public.lead_events_id_seq to anon, authenticated;

-- partner applications: admins can read and update status
alter table public.lead_partner_applications add column if not exists admin_note text check (char_length(admin_note) <= 1000);
drop policy if exists lead_partner_admin_read on public.lead_partner_applications;
create policy lead_partner_admin_read on public.lead_partner_applications for select to authenticated using (public.is_admin());
drop policy if exists lead_partner_admin_update on public.lead_partner_applications;
create policy lead_partner_admin_update on public.lead_partner_applications for update to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, update on public.lead_partner_applications to authenticated;

-- one call for the admin dashboard
create or replace function public.lead_admin_stats(p_days int default 14)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare r jsonb;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  select jsonb_build_object(
    'visitors', (select count(distinct device) from lead_events where kind = 'land'),
    'learners', (select count(distinct device) from lead_events where kind in ('onboard','day_start')),
    'accounts', (select count(*) from lead_profiles),
    'reminders', (select count(*) from lead_profiles where remind_on),
    'circles', (select count(*) from lead_circles),
    'partners_new', (select count(*) from lead_partner_applications where status = 'new'),
    'funnel', (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'done', n) order by d), '[]'::jsonb)
               from (select day d, count(distinct device) n from lead_events where kind = 'day_done' and day is not null group by day) f),
    'by_lang', (select coalesce(jsonb_object_agg(coalesce(lang,'?'), n), '{}'::jsonb)
                from (select lang, count(distinct device) n from lead_events where kind = 'onboard' group by lang) l),
    'by_country', (select coalesce(jsonb_agg(jsonb_build_object('c', country, 'n', n) order by n desc), '[]'::jsonb)
                   from (select country, count(distinct device) n from lead_events where kind = 'onboard' and country is not null group by country order by n desc limit 12) c),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'new', n, 'done', k) order by d), '[]'::jsonb)
              from (select g::date d,
                      (select count(distinct device) from lead_events e where e.kind = 'onboard' and e.created_at::date = g::date) n,
                      (select count(*) from lead_events e where e.kind = 'day_done' and e.created_at::date = g::date) k
                    from generate_series(current_date - (greatest(1, least(p_days, 90)) - 1), current_date, interval '1 day') g) x)
  ) into r;
  return r;
end $$;
revoke all on function public.lead_admin_stats(int) from public, anon;
grant execute on function public.lead_admin_stats(int) to authenticated;
