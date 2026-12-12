-- When the person told the app they did the day's action (next-day check-in).
alter table public.lead_progress add column if not exists acted_at timestamptz;
