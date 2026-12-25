// Equip2Lead app: one-off announcement push to everyone with notifications on, in their language.
// Called with the private cron key: POST { title: {en,fr,es}, body: {en,fr,es}, url }.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
type L = 'en' | 'fr' | 'es';

Deno.serve(async (req) => {
  const { data: secrets } = await admin.from('lead_secrets').select('name, value');
  const S = Object.fromEntries((secrets ?? []).map((r) => [r.name, r.value]));
  if (!S.cron_key || req.headers.get('x-cron-key') !== S.cron_key) return new Response('forbidden', { status: 403 });
  webpush.setVapidDetails('mailto:equip2lead@gmail.com', S.vapid_public, S.vapid_private);
  const b = (await req.json()) as { title: Record<L, string>; body: Record<L, string>; url?: string };
  const { data: subs } = await admin.from('lead_push_subs').select('id, user_id, endpoint, p256dh, auth');
  const ids = [...new Set((subs ?? []).map((s) => s.user_id).filter(Boolean))];
  const { data: profs } = ids.length ? await admin.from('lead_profiles').select('user_id, lang').in('user_id', ids) : { data: [] };
  const lang = Object.fromEntries((profs ?? []).map((p) => [p.user_id, p.lang]));
  let sent = 0, failed = 0, removed = 0;
  for (const s of subs ?? []) {
    const l = (['en', 'fr', 'es'].includes(lang[s.user_id]) ? lang[s.user_id] : 'en') as L;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: b.title[l], body: b.body[l], url: b.url ?? '/lead' }), { TTL: 48 * 3600 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { await admin.from('lead_push_subs').delete().eq('id', s.id); removed++; } else failed++;
    }
  }
  return new Response(JSON.stringify({ subs: subs?.length ?? 0, sent, failed, removed }), { headers: { 'Content-Type': 'application/json' } });
});
