-- Lead in 21: Leaders video library (YouTube links only, no uploads)
create table if not exists public.lead_videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null,
  title_fr text,
  title_es text,
  speaker text not null,
  topic text not null check (topic in ('vision','character','self','communication','team','service','courage','mentoring','legacy')),
  video_lang text not null default 'en' check (video_lang in ('en','fr','es')),
  minutes int check (minutes between 1 and 600),
  takeaway text,
  takeaway_fr text,
  takeaway_es text,
  day int check (day between 1 and 21),
  featured boolean not null default false,
  published boolean not null default true,
  sort int not null default 100,
  created_at timestamptz not null default now()
);
create index if not exists lead_videos_topic on public.lead_videos(topic) where published;
create index if not exists lead_videos_day on public.lead_videos(day) where published;
alter table public.lead_videos enable row level security;
drop policy if exists lead_videos_read on public.lead_videos;
create policy lead_videos_read on public.lead_videos for select to anon, authenticated using (published or public.is_admin());
drop policy if exists lead_videos_admin on public.lead_videos;
create policy lead_videos_admin on public.lead_videos for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.lead_videos to anon, authenticated;
grant insert, update, delete on public.lead_videos to authenticated;
