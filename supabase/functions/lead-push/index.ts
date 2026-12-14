// Lead in 21: hourly daily-reminder sender. Called by pg_cron with the private cron key.
// Sends one push per day to people whose chosen hour has come and who have not learned today.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

const TEXT = {
  en: {
    title: 'Lead in 21',
    day: (d: number) => `Day ${d} is ready: five minutes to grow as a leader.`,
    streak: (d: number, n: number) => `Keep your ${n}-day streak going. Day ${d} is waiting for you.`,
    week: (days: number, acts: number, d: number) => `This week: ${days} ${days === 1 ? 'day' : 'days'} learned, ${acts} ${acts === 1 ? 'action' : 'actions'} done. Day ${d} is ready. Keep going!`,
  },
  fr: {
    title: 'Diriger en 21',
    day: (d: number) => `Le jour ${d} est prêt : cinq minutes pour grandir comme leader.`,
    streak: (d: number, n: number) => `Gardez votre série de ${n} jours. Le jour ${d} vous attend.`,
    week: (days: number, acts: number, d: number) => `Cette semaine : ${days} ${days === 1 ? 'jour' : 'jours'} appris, ${acts} ${acts === 1 ? 'action faite' : 'actions faites'}. Le jour ${d} est prêt. Continuez !`,
  },
  es: {
    title: 'Liderar en 21',
    day: (d: number) => `El día ${d} está listo: cinco minutos para crecer como líder.`,
    streak: (d: number, n: number) => `Mantén tu racha de ${n} días. El día ${d} te espera.`,
    week: (days: number, acts: number, d: number) => `Esta semana: ${days} ${days === 1 ? 'día' : 'días'} aprendidos, ${acts} ${acts === 1 ? 'acción' : 'acciones'}. El día ${d} está listo. ¡Sigue así!`,
  },
} as const;

function localParts(tz: string) {
  try {
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false });
    const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24 };
  } catch {
    return null;
  }
}
function localDate(iso: string, tz: string) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

Deno.serve(async (req) => {
  const { data: secrets } = await admin.from('lead_secrets').select('name, value');
  const S = Object.fromEntries((secrets ?? []).map((r) => [r.name, r.value]));
  if (!S.cron_key || req.headers.get('x-cron-key') !== S.cron_key) return new Response('forbidden', { status: 403 });
  webpush.setVapidDetails('mailto:equip2lead@gmail.com', S.vapid_public, S.vapid_private);

  const { data: people } = await admin.from('lead_profiles').select('user_id, lang, tz, remind_hour').eq('remind_on', true).not('tz', 'is', null);
  let sent = 0;
  let removed = 0;
  for (const p of people ?? []) {
    const now = localParts(p.tz);
    if (!now || now.hour !== p.remind_hour) continue;

    const { data: prog } = await admin.from('lead_progress').select('day, completed_at, acted_at').eq('user_id', p.user_id);
    const done = new Set((prog ?? []).map((r) => r.day));
    if (done.size >= 21) continue;
    const dates = new Set((prog ?? []).map((r) => localDate(r.completed_at, p.tz)));
    if (dates.has(now.date)) continue; // already learned today

    let next = 1;
    while (done.has(next) && next < 21) next++;
    // streak up to yesterday, forgiving one missed day per 7 (same rule as the app)
    let n = 0;
    let step = 0;
    let lastFreeze = -Infinity;
    const d = new Date(now.date + 'T12:00:00Z');
    const has = (x: Date) => dates.has(x.toISOString().slice(0, 10));
    for (;;) {
      d.setUTCDate(d.getUTCDate() - 1);
      if (has(d)) n++;
      else {
        const before = new Date(d);
        before.setUTCDate(before.getUTCDate() - 1);
        if (step - lastFreeze >= 7 && has(before)) lastFreeze = step;
        else break;
      }
      if (++step > 400) break;
    }
    const t = TEXT[(p.lang as 'en' | 'fr' | 'es') ?? 'en'] ?? TEXT.en;
    // Sundays: a short summary of the week instead of the usual nudge.
    const weekday = new Date(now.date + 'T12:00:00Z').getUTCDay();
    let body = n >= 2 ? t.streak(next, n) : t.day(next);
    if (weekday === 0) {
      const weekAgo = new Date(now.date + 'T12:00:00Z');
      weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);
      const wk = weekAgo.toISOString().slice(0, 10);
      const daysWeek = (prog ?? []).filter((r) => localDate(r.completed_at, p.tz) > wk).length;
      const acts = (prog ?? []).filter((r) => r.acted_at && localDate(r.acted_at, p.tz) > wk).length;
      if (daysWeek > 0) body = t.week(daysWeek, acts, next);
    }
    const payload = JSON.stringify({ title: t.title, body, url: '/lead' });

    const { data: subs } = await admin.from('lead_push_subs').select('id, endpoint, p256dh, auth, last_sent_on').eq('user_id', p.user_id);
    for (const s of subs ?? []) {
      if (s.last_sent_on === now.date) continue;
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 6 * 3600 });
        await admin.from('lead_push_subs').update({ last_sent_on: now.date }).eq('id', s.id);
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await admin.from('lead_push_subs').delete().eq('id', s.id);
          removed++;
        } else console.error('push failed', code);
      }
    }
  }
  return new Response(JSON.stringify({ sent, removed }), { headers: { 'Content-Type': 'application/json' } });
});
