-- Lead in 21: run the reminder sender every hour. The key is read from lead_secrets at run time.
select cron.schedule(
  'lead21-push-hourly',
  '2 * * * *',
  $$
  select net.http_post(
    url := 'https://vjnzvrhbzaqmzneirmjq.supabase.co/functions/v1/lead-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-key', (select value from public.lead_secrets where name = 'cron_key')),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
  $$
);
