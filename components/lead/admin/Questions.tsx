'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminClient } from '@/lib/lead/adminClient';

// Admin inbox for learners' questions and feedback. Answers appear in the person's app
// ("My questions") and they get a phone notification if notifications are on.

type Row = {
  id: string;
  user_id: string | null;
  day: number | null;
  lang: string | null;
  kind: 'question' | 'feedback' | 'up' | 'down';
  message: string | null;
  reply: string | null;
  reply_by: 'zuri' | 'team' | null;
  replied_at: string | null;
  created_at: string;
};

const FN = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/lead-feedback`;
const ORANGE = '#D9480F';
const KIND: Record<Row['kind'], string> = { question: '❓ Question', feedback: '💬 Feedback', up: '👍', down: '👎' };

export default function Questions() {
  const [rows, setRows] = useState<Row[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<'open' | 'zuri' | 'all' | 'ratings'>('open');
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    const sb = adminClient();
    const { data } = await sb.from('lead_feedback').select('*').order('created_at', { ascending: false }).limit(500);
    const list = (data ?? []) as Row[];
    setRows(list);
    const ids = Array.from(new Set(list.map((r) => r.user_id).filter(Boolean))) as string[];
    if (ids.length) {
      const { data: p } = await sb.from('lead_profiles').select('user_id, display_name').in('user_id', ids);
      setNames(Object.fromEntries((p ?? []).map((x: { user_id: string; display_name: string | null }) => [x.user_id, x.display_name ?? 'Account'])));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const ratings = useMemo(() => {
    const by: Record<number, { up: number; down: number }> = {};
    rows.forEach((r) => {
      if ((r.kind === 'up' || r.kind === 'down') && r.day) {
        by[r.day] = by[r.day] ?? { up: 0, down: 0 };
        by[r.day][r.kind]++;
      }
    });
    return Object.entries(by).sort((a, b) => Number(a[0]) - Number(b[0]));
  }, [rows]);

  const shown = rows.filter((r) => (filter === 'open' ? r.kind === 'question' && !r.reply : filter === 'zuri' ? r.reply_by === 'zuri' : filter === 'all' ? r.kind === 'question' || r.kind === 'feedback' : false));
  const openCount = rows.filter((r) => r.kind === 'question' && !r.reply).length;

  const answer = async (r: Row) => {
    const text = (draft[r.id] ?? '').trim();
    if (!text) return;
    setBusy(r.id);
    const sb = adminClient();
    const { error } = await sb.from('lead_feedback').update({ reply: text, reply_by: 'team', replied_at: new Date().toISOString() }).eq('id', r.id);
    if (error) {
      setBusy(null);
      return setMsg((m) => ({ ...m, [r.id]: 'Could not save. Try again.' }));
    }
    const { data: s } = await sb.auth.getSession();
    let note = 'Answer saved. They will see it in the app.';
    try {
      const res = await fetch(FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.session?.access_token ?? ''}` },
        body: JSON.stringify({ type: 'reply', id: r.id }),
      });
      const j = await res.json().catch(() => ({}));
      if (j.sent > 0) note = 'Answer saved and sent to their phone.';
      else if (!r.user_id) note = 'Saved. This person has no account, so they cannot see the answer.';
    } catch {}
    setBusy(null);
    setMsg((m) => ({ ...m, [r.id]: note }));
    setDraft((d) => ({ ...d, [r.id]: '' }));
    load();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            ['open', `Waiting for an answer (${openCount})`],
            ['zuri', `Answered by Zuri (${rows.filter((r) => r.reply_by === 'zuri').length})`],
            ['all', 'All questions & feedback'],
            ['ratings', '👍 / 👎 per lesson'],
          ] as const
        )
          .filter(([k]) => k !== 'zuri' || rows.some((r) => r.reply_by === 'zuri'))
          .map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className="min-h-[40px] rounded-xl px-4 text-sm font-black"
            style={filter === k ? { background: ORANGE, color: '#fff' } : { border: '2px solid #EFE6DD', color: '#6B5A4E' }}
          >
            {label}
          </button>
        ))}
        <button onClick={load} className="ml-auto min-h-[40px] rounded-xl border-2 border-[#EFE6DD] px-3 text-sm font-black text-[#6B5A4E]">
          ↻ Refresh
        </button>
      </div>

      {filter === 'ratings' ? (
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b-2 border-[#EFE6DD] text-[#8A7B70]">
              <th className="py-2">Day</th>
              <th>👍</th>
              <th>👎</th>
            </tr>
          </thead>
          <tbody>
            {ratings.length === 0 && (
              <tr>
                <td colSpan={3} className="py-4 font-bold text-[#8A7B70]">
                  No ratings yet.
                </td>
              </tr>
            )}
            {ratings.map(([d, v]) => (
              <tr key={d} className="border-b border-[#F4EEE8] font-bold">
                <td className="py-2">Day {d}</td>
                <td>{v.up}</td>
                <td style={{ color: v.down > v.up ? '#B42318' : undefined }}>{v.down}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="space-y-4">
          {shown.length === 0 && <li className="py-8 text-center font-bold text-[#8A7B70]">{filter === 'open' ? 'Nothing waiting. 🎉' : 'No messages yet.'}</li>}
          {shown.map((r) => (
            <li key={r.id} className="rounded-2xl border-2 border-[#EFE6DD] p-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-extrabold text-[#8A7B70]">
                <span>{KIND[r.kind]}</span>
                <span>{r.user_id ? names[r.user_id] ?? 'Account' : 'Guest (no account)'}</span>
                {r.day ? <span>Day {r.day}</span> : null}
                {r.lang ? <span>{r.lang.toUpperCase()}</span> : null}
                <span>{new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-[16px] font-semibold">{r.message}</p>
              {r.reply && (
                <div className="mt-3 rounded-xl border-l-4 bg-[#FBF7F3] p-3" style={{ borderColor: ORANGE }}>
                  <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: ORANGE }}>
                    {r.reply_by === 'zuri' ? '🐦 Zuri answered' : 'Your answer'}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[15px] font-semibold">{r.reply}</p>
                </div>
              )}
              {r.kind === 'question' && r.user_id && (
                <div className="mt-3">
                  <textarea
                    value={draft[r.id] ?? ''}
                    onChange={(e) => setDraft((d) => ({ ...d, [r.id]: e.target.value }))}
                    rows={3}
                    maxLength={4000}
                    placeholder={r.reply_by === 'zuri' ? 'Not happy with Zuri’s answer? Write yours (it replaces hers)…' : r.reply ? 'Write a new answer (replaces the old one)…' : `Answer in ${r.lang === 'fr' ? 'French' : r.lang === 'es' ? 'Spanish' : 'English'}…`}
                    className="w-full rounded-xl border-2 border-[#EFE6DD] p-3 text-[15px] font-semibold outline-none focus:border-[#D9480F]"
                  />
                  <button
                    onClick={() => answer(r)}
                    disabled={busy === r.id || !(draft[r.id] ?? '').trim()}
                    className="mt-2 min-h-[44px] rounded-xl px-5 font-black text-white disabled:opacity-50"
                    style={{ background: ORANGE }}
                  >
                    {busy === r.id ? 'Sending…' : 'Send answer'}
                  </button>
                </div>
              )}
              {r.kind === 'question' && !r.user_id && <p className="mt-2 text-[13px] font-bold text-[#8A7B70]">Guest without an account: they cannot receive an answer in the app.</p>}
              {msg[r.id] && <p className="mt-2 text-sm font-extrabold text-[#0B7A5E]">{msg[r.id]}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
