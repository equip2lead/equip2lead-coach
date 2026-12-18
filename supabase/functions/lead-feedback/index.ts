// Equip2Lead app: phone notifications for questions and feedback.
//  { type: 'new', id }   — someone sent a question/feedback: notify the people listed in
//                          lead_secrets.feedback_notify_users (once per message, only for fresh messages).
//                          For a question, Zuri first tries to answer from the app's own lessons
//                          (closed knowledge: /lead/zuri-lessons.json, no outside sources). Her answer is saved,
//                          returned to the app at once, and pushed to the person. If the lessons don't
//                          cover it, the question waits for the team.
//  { type: 'reply', id } — the admin answered: notify the person who asked. The caller must be a
//                          super admin (their sign-in token is checked here).
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const AI_KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODELS = ['claude-haiku-4-5', 'claude-sonnet-4-6'];
type L = 'en' | 'fr' | 'es';
const LANG_NAME = { en: 'English', fr: 'French', es: 'Spanish' } as const;

// The lesson text is published by the app itself (built from lib/lead/content by the app build) and kept in memory here.
type Lessons = Record<L, { day: number; text: string }[]>;
let LESSONS: Lessons | null = null;
async function lessons(): Promise<Lessons | null> {
  if (LESSONS) return LESSONS;
  try {
    const r = await fetch('https://equip2lead.app/lead/zuri-lessons.json');
    if (r.ok) LESSONS = await r.json();
  } catch (e) {
    console.error('lessons fetch', String(e));
  }
  return LESSONS;
}

function zuriSystem(all: Lessons, lang: L) {
  const lessons = all[lang] ?? all.en;
  return `You are Zuri, the friendly guide inside "Equip2Lead · Lead on the go", a free 21-day leadership app by Dr Denis Ekobena (Equip2Lead). Learners in Africa and beyond send you questions while doing the lessons.

CLOSED KNOWLEDGE. Answer ONLY from the lessons below. Never use outside knowledge, other authors, websites, statistics or examples that are not in the lessons. You may explain a lesson idea in simpler words and apply it to the learner's situation, as long as the idea itself comes from the lessons.

If the lessons do not answer the question (questions about the app's technical problems, accounts, payments, certificates, dates, events, personal matters, or any topic the lessons don't cover), do not answer: set "answerable" to false. The Equip2Lead team will answer instead.

Safety: never give medical, legal, financial or psychological advice. If the learner seems in danger, in crisis or speaks of harming themselves or someone else, set "answerable" to false and "urgent" to true.

Style: warm, simple, encouraging, like a good mentor. Speak to the learner directly ("you"). Secular tone: no scripture, no religious language. Short: 2 to 5 sentences, at most 110 words, plain text, no headings, no lists, no markdown. You may mention which day covers the idea ("Day 4 shows that…"). Reply in ${LANG_NAME[lang]}.

Reply with JSON only, nothing else:
{"answerable": true or false, "urgent": true or false, "answer": "your answer, or empty string"}

THE LESSONS:
${lessons.map((d) => d.text).join('\n\n')}`;
}

async function askZuri(lang: L, day: number | null, question: string): Promise<{ answer: string; urgent: boolean } | null> {
  if (!AI_KEY) return null;
  const all = await lessons();
  if (!all) return null;
  const user = `${day ? `The learner is on Day ${day}.\n` : ''}Question: ${question}`;
  for (const model of MODELS) {
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': AI_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({
          model,
          max_tokens: 500,
          system: [{ type: 'text', text: zuriSystem(all, lang), cache_control: { type: 'ephemeral' } }],
          messages: [{ role: 'user', content: user }],
        }),
      });
      if (res.status === 404 || res.status === 400) {
        console.error('model failed', model, res.status, (await res.text()).slice(0, 300));
        continue;
      }
      if (!res.ok) {
        console.error('ai error', res.status, (await res.text()).slice(0, 300));
        return null;
      }
      const j = await res.json();
      const text: string = j.content?.[0]?.text ?? '';
      const m = text.match(/\{[\s\S]*\}/);
      if (!m) return null;
      const out = JSON.parse(m[0]);
      if (out.urgent) return { answer: '', urgent: true };
      if (!out.answerable || !String(out.answer ?? '').trim()) return null;
      return { answer: String(out.answer).trim().slice(0, 4000), urgent: false };
    } catch (e) {
      console.error('ai exception', String(e));
      return null;
    }
  }
  return null;
}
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

    // Zuri tries first (questions only; max 8 per person/device per hour so nobody can run up costs)
    let zuri: { answer: string; urgent: boolean } | null = null;
    if (row.kind === 'question' && row.message) {
      const since = new Date(Date.now() - 3600 * 1000).toISOString();
      let q = admin.from('lead_feedback').select('id', { count: 'exact', head: true }).eq('kind', 'question').gte('created_at', since);
      q = row.user_id ? q.eq('user_id', row.user_id) : q.eq('device', row.device ?? '-');
      const { count } = await q;
      if ((count ?? 0) <= 8) zuri = await askZuri(((row.lang as L) ?? 'en') in LANG_NAME ? (row.lang as L) : 'en', row.day, row.message);
      if (zuri?.answer) {
        await admin
          .from('lead_feedback')
          .update({ reply: zuri.answer, reply_by: 'zuri', replied_at: new Date().toISOString(), reply_notified_at: new Date().toISOString() })
          .eq('id', row.id);
      }
    }

    const msg = (row.message ?? '').slice(0, 110);
    const tag = zuri?.urgent ? '🚨 URGENT ' : zuri?.answer ? '✅ Zuri answered · ' : row.kind === 'question' ? '⏳ Needs you · ' : '';
    const payload = JSON.stringify({
      title: `${tag}${KIND[row.kind] ?? 'Feedback'} · ${who}${row.day ? ` · Day ${row.day}` : ''}`,
      body: msg || (row.kind === 'up' ? 'Liked the lesson' : row.kind === 'down' ? 'Did not like the lesson' : ''),
      url: '/lead/admin?tab=questions',
    });
    const ids = String(S.feedback_notify_users ?? '').split(',').map((x) => x.trim()).filter(Boolean);
    const sent = await pushTo(ids, payload);
    return json({ ok: true, sent, answer: zuri?.answer ?? null });
  }

  if (body.type === 'reply') {
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'auth' }, 401);
    const asCaller = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
    const { data: ok } = await asCaller.rpc('is_super_admin');
    if (!ok) return json({ error: 'forbidden' }, 403);
    if (!row.reply || !row.user_id) return json({ ok: true, skipped: true });
    await admin.from('lead_feedback').update({ reply_by: 'team', reply_notified_at: new Date().toISOString() }).eq('id', row.id);
    const t = REPLY[(row.lang as 'en' | 'fr' | 'es') ?? 'en'] ?? REPLY.en;
    const payload = JSON.stringify({ title: t.title, body: t.body, url: '/lead/me#questions' });
    return json({ ok: true, sent: await pushTo([row.user_id], payload) });
  }

  return json({ error: 'type' }, 400);
});
