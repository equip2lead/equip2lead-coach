// Equip2Lead app: phone notifications for questions and feedback.
//  { type: 'new', id }   — someone sent a question/feedback: notify the people listed in
//                          lead_secrets.feedback_notify_users (once per message, only for fresh messages).
//  { type: 'reply', id } — the admin answered: notify the person who asked. The caller must be a
//                          super admin (their sign-in token is checked here).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const admin = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const REPLY = {
  en: { title: 'Equip2Lead', body: 'You have an answer to your question. Tap to read it.' },
  fr: { title: 'Equip2Lead', body: 'Vous avez une réponse à votre question. Touchez pour la lire.' },
  es: { title: 'Equip2Lead', body: 'Tienes una respuesta a tu pregunta. Toca para leerla.' },
} as const;
const KIND = { question: '❓ Question', feedback: '💬 Feedback', up: '👍', down: '👎' } as Record<string, string>;

async function pushTo(userIds: string[], payload: string) {
  let sent = 0;
  if (!userIds.length) return 0;
  const { data: subs } = await admin.from('lead_push_subs').select('id, endpoint, p256dh, auth').in('user_id', userIds);
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from('lead_push_subs').delete().eq('id', s.id);
      else console.error('push failed', code);
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let body: { type?: string; id?: string } = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  if (!body.id || !/^[0-9a-f-]{36}$/i.test(body.id)) return json({ error: 'bad_id' }, 400);

  const { data: secrets } = await admin.from('lead_secrets').select('name, value').in('name', ['vapid_public', 'vapid_private', 'feedback_notify_users']);
  const S = Object.fromEntries((secrets ?? []).map((r) => [r.name, r.value]));
  webpush.setVapidDetails('mailto:equip2lead@gmail.com', S.vapid_public, S.vapid_private);

  const { data: row } = await admin.from('lead_feedback').select('*').eq('id', body.id).maybeSingle();
  if (!row) return json({ error: 'not_found' }, 404);

  if (body.type === 'new') {
    // only fresh, not-yet-notified messages (stops replays)
    if (row.notified_at || Date.now() - new Date(row.created_at).getTime() > 10 * 60 * 1000) return json({ ok: true, skipped: true });
    await admin.from('lead_feedback').update({ notified_at: new Date().toISOString() }).eq('id', row.id);
    let who = 'Guest';
    if (row.user_id) {
      const { data: p } = await admin.from('lead_profiles').select('display_name').eq('user_id', row.user_id).maybeSingle();
      if (p?.display_name) who = p.display_name;
    }
    const msg = (row.message ?? '').slice(0, 120);
    const payload = JSON.stringify({
      title: `${KIND[row.kind] ?? 'Feedback'} · ${who}${row.day ? ` · Day ${row.day}` : ''}`,
      body: msg || (row.kind === 'up' ? 'Liked the lesson' : row.kind === 'down' ? 'Did not like the lesson' : ''),
      url: '/lead/admin?tab=questions',
    });
    const ids = String(S.feedback_notify_users ?? '').split(',').map((x) => x.trim()).filter(Boolean);
    return json({ ok: true, sent: await pushTo(ids, payload) });
  }

  if (body.type === 'reply') {
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'auth' }, 401);
    const asCaller = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
    const { data: ok } = await asCaller.rpc('is_super_admin');
    if (!ok) return json({ error: 'forbidden' }, 403);
    if (!row.reply || !row.user_id || row.reply_notified_at) return json({ ok: true, skipped: true });
    await admin.from('lead_feedback').update({ reply_notified_at: new Date().toISOString() }).eq('id', row.id);
    const t = REPLY[(row.lang as 'en' | 'fr' | 'es') ?? 'en'] ?? REPLY.en;
    const payload = JSON.stringify({ title: t.title, body: t.body, url: '/lead/me#questions' });
    return json({ ok: true, sent: await pushTo([row.user_id], payload) });
  }

  return json({ error: 'type' }, 400);
});
