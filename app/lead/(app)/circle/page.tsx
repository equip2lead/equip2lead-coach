'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { art } from '@/lib/lead/art';
import { flag } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { loadState, localDate, syncWithAccount, type LeadState } from '@/lib/lead/progress';
import { createClient } from '@/lib/supabase/client';

const ORANGE = '#F76707';
type Circle = { id: string; name: string; code: string };
type Row = { user_id: string; display_name: string | null; country: string | null; days_done: number; xp: number; last_at: string | null; is_me: boolean };

export default function CirclePage() {
  const [state, setState] = useState<LeadState | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [board, setBoard] = useState<Row[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadCircles = useCallback(async (select?: string) => {
    const sb = createClient();
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return;
    const { data: mine } = await sb.from('lead_circle_members').select('circle_id').eq('user_id', u.user.id);
    const ids = (mine ?? []).map((m) => m.circle_id);
    if (!ids.length) {
      setCircles([]);
      setActive(null);
      return;
    }
    const { data } = await sb.from('lead_circles').select('id, name, code').in('id', ids).order('created_at');
    const list = (data ?? []) as Circle[];
    setCircles(list);
    setActive((cur) => select ?? (cur && list.some((c) => c.id === cur) ? cur : list[0]?.id ?? null));
  }, []);

  useEffect(() => {
    const s = loadState();
    if (!s.lang) {
      // New person opening an invite link: keep the code, set up first, then come back here.
      const j0 = new URLSearchParams(window.location.search).get('join');
      try {
        if (j0) localStorage.setItem('e2l-join', j0.toUpperCase().slice(0, 6));
      } catch {}
      window.location.replace('/lead');
      return;
    }
    setState(s);
    const j = new URLSearchParams(window.location.search).get('join');
    if (j) setCode(j.toUpperCase().slice(0, 6));
    syncWithAccount(s).then(({ signedIn }) => {
      setSignedIn(signedIn);
      if (signedIn) loadCircles();
    });
  }, [loadCircles]);

  useEffect(() => {
    if (!active) return setBoard([]);
    createClient()
      .rpc('lead_circle_board', { p_circle: active })
      .then(({ data }) => setBoard((data ?? []) as Row[]));
  }, [active]);

  if (!state || !state.lang) return null;
  const s = ta(state.lang);
  const current = circles.find((c) => c.id === active);

  const create = async () => {
    if (!name.trim()) return;
    setBusy(true);
    setMsg(null);
    const { data, error } = await createClient().rpc('lead_create_circle', { p_name: name.trim() });
    setBusy(false);
    if (error) return setMsg(s.serverError);
    setName('');
    await loadCircles((data as { id: string }[])?.[0]?.id);
  };

  const join = async () => {
    if (!/^[A-Za-z0-9]{6}$/.test(code.trim())) return setMsg(s.codeNotFound);
    setBusy(true);
    setMsg(null);
    const { data, error } = await createClient().rpc('lead_join_circle', { p_code: code.trim() });
    setBusy(false);
    if (error) return setMsg(/full/.test(error.message) ? s.circleFull : /not found/.test(error.message) ? s.codeNotFound : s.serverError);
    setCode('');
    window.history.replaceState(null, '', '/lead/circle');
    await loadCircles(data as string);
  };

  const leave = async () => {
    if (!current) return;
    const sb = createClient();
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return;
    await sb.from('lead_circle_members').delete().eq('circle_id', current.id).eq('user_id', u.user.id);
    await loadCircles();
  };

  const today = localDate();
  const daysAgo = (iso: string) => Math.max(0, Math.round((Date.parse(today) - Date.parse(localDate(new Date(iso)))) / 86400000));
  const link = current ? `${typeof window !== 'undefined' ? window.location.origin : 'https://equip2lead.app'}/lead/circle?join=${current.code}` : '';
  const shareText = current ? `${s.inviteText(current.name, current.code)} ${link}` : '';

  return (
    <main className="space-y-5 px-5 pb-6 pt-6">
      <header className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art.person('kwame')} alt="" className="h-20 w-auto" />
        <div>
          <h1 className="text-2xl font-black">{s.circleTitle}</h1>
          <p className="text-[14px] font-semibold leading-snug text-[#6B5A4E]">{s.circleBody}</p>
        </div>
      </header>


      {(signedIn === false || (signedIn && circles.length === 0 && !code)) && (
        <section className="rounded-3xl bg-[#FFF8F0] p-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#C2540A]">{s.howTitle}</h2>
          <ol className="mt-3 space-y-3">
            {s.howSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 font-bold text-[#2D1B0E]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F76707] font-black text-white">{i + 1}</span>
                <span className="pt-1 leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {signedIn === false && (
        <section className="rounded-3xl border-2 border-[#EFE6DD] p-5 text-center" style={{ boxShadow: '0 4px 0 #EFE6DD' }}>
          <p className="font-bold text-[#6B5A4E]">{s.circleNeedsSignIn}</p>
          <Link
            href={`/lead/signin?next=${encodeURIComponent('/lead/circle' + (code ? `?join=${code}` : ''))}`}
            className="mt-4 block rounded-2xl px-4 py-3 font-black uppercase tracking-wider text-white"
            style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}
          >
            {s.saveTitle}
          </Link>
        </section>
      )}

      {signedIn && (
        <>
          {/* Circle switcher */}
          {circles.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {circles.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  className="shrink-0 rounded-full px-4 py-2 text-sm font-black"
                  style={c.id === active ? { background: ORANGE, color: '#fff' } : { border: '2px solid #EFE6DD' }}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          {current && (
            <section className="rounded-3xl border-2 border-[#EFE6DD] p-5" style={{ boxShadow: '0 4px 0 #EFE6DD' }}>
              <h2 className="truncate text-xl font-black">{current.name}</h2>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#FFF4E6] px-4 py-3">
                <span className="text-sm font-extrabold uppercase tracking-wider text-[#8A7B70]">{s.codeLabel}</span>
                <span className="font-mono text-2xl font-black tracking-[0.25em] text-[#C2540A]">{current.code}</span>
              </div>
              <div className="mt-3 space-y-2">
                <div className="text-sm font-extrabold uppercase tracking-wider text-[#8A7B70]">{s.inviteTitle}</div>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-2xl bg-[#25D366] px-4 py-3 text-center font-black text-white"
                  style={{ boxShadow: '0 4px 0 #1DA851' }}
                >
                  {s.inviteWa}
                </a>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(shareText);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    } catch {}
                  }}
                  className="w-full rounded-2xl border-2 border-[#EFE6DD] px-4 py-3 font-black"
                  style={{ color: ORANGE }}
                >
                  {copied ? s.copied : s.copyCode}
                </button>
              </div>

              <div className="mt-4 text-sm font-extrabold uppercase tracking-wider text-[#8A7B70]">
                {s.members} · {board.length}
              </div>
              <ol className="mt-2 divide-y-2 divide-[#F5EFE9]">
                {board.map((r) => {
                  const ago = r.last_at ? daysAgo(r.last_at) : null;
                  return (
                    <li key={r.user_id} className="flex items-center gap-3 py-3">
                      <span className="text-2xl" aria-hidden>
                        {r.country ? flag(r.country) : '🌍'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-black">
                          {r.display_name || '—'} {r.is_me && <span className="text-[#8A7B70]">({s.you})</span>}
                        </div>
                        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#F1ECE6]">
                          <div className="h-full rounded-full" style={{ width: `${(r.days_done / 21) * 100}%`, background: ORANGE }} />
                        </div>
                        <div className="mt-1 text-[12px] font-bold text-[#8A7B70]">
                          {r.days_done}/21 · ⭐ {r.xp} · {ago === null ? s.notStarted : ago === 0 ? s.learnedToday : s.lastSeen(ago)}
                        </div>
                      </div>
                      {ago === 0 && <span className="text-xl" aria-hidden>🔥</span>}
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4">
                <button onClick={leave} className="w-full pt-2 text-center text-sm font-extrabold text-[#8A7B70]">
                  {s.leave}
                </button>
              </div>
            </section>
          )}

          {/* Create first (unless they came with a code to join) */}
          {(() => {
            const createCard = (
              <section className="rounded-3xl border-2 p-5" style={{ borderColor: circles.length ? '#EFE6DD' : '#FFD8B5', background: circles.length ? '#fff' : '#FFFCF8', boxShadow: '0 4px 0 #EFE6DD' }}>
                <h2 className="text-lg font-black">{circles.length ? s.createAnother : s.createCircle}</h2>
                <label className="mt-3 block text-sm font-extrabold text-[#6B5A4E]" htmlFor="circle-name">
                  {s.circleName}
                </label>
                <input
                  id="circle-name"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 60))}
                  placeholder={s.circleNamePh}
                  className="mt-1 w-full rounded-2xl border-2 border-[#EFE6DD] px-4 py-3 text-[16px] font-bold outline-none focus:border-[#F76707]"
                />
                <button
                  onClick={create}
                  disabled={busy || !name.trim()}
                  className="mt-3 w-full rounded-2xl px-4 py-3.5 text-[16px] font-black uppercase tracking-wider text-white disabled:opacity-50"
                  style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}
                >
                  {s.createBtn}
                </button>
              </section>
            );
            const joinCard = (
              <section className="rounded-3xl border-2 border-dashed border-[#E5DCD3] p-5">
                <h2 className="text-base font-black text-[#6B5A4E]">{s.haveCode}</h2>
                <p className="mt-1 text-sm font-bold text-[#8A7B70]">{s.joinHint}</p>
                <div className="mt-3 flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                    placeholder={s.codePh}
                    aria-label={s.joinCircle}
                    className="min-w-0 flex-1 rounded-2xl border-2 border-[#EFE6DD] px-3 py-3 font-mono text-lg font-black tracking-widest outline-none focus:border-[#F76707]"
                  />
                  <button onClick={join} disabled={busy || code.length !== 6} className="rounded-2xl px-5 font-black text-white disabled:opacity-50" style={{ background: '#12B886', boxShadow: '0 4px 0 #0B7A5E' }}>
                    {s.join}
                  </button>
                </div>
              </section>
            );
            return code && !circles.some((c) => c.code === code) ? (
              <>
                {joinCard}
                {createCard}
              </>
            ) : (
              <>
                {createCard}
                {joinCard}
              </>
            );
          })()}

          {msg && <p className="rounded-2xl bg-[#FFF0F0] px-4 py-3 text-sm font-extrabold text-[#C92A2A]">{msg}</p>}
        </>
      )}
    </main>
  );
}
