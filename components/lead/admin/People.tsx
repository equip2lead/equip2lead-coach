'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminClient } from '@/lib/lead/adminClient';
import { flag } from '@/lib/lead/i18n';

// Everyone who saved an account: who they are, where they are, how far they got, and help with a forgotten PIN.

type Person = {
  user_id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  country: string | null;
  lang: string | null;
  joined_at: string;
  last_login_at: string | null;
  days_done: number;
  last_lesson_at: string | null;
  locked_until: string | null;
};

const countryName = (c: string | null) => {
  if (!c) return '—';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) ?? c;
  } catch {
    return c;
  }
};
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
const locked = (p: Person) => !!p.locked_until && new Date(p.locked_until) > new Date();

export default function People() {
  const [list, setList] = useState<Person[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [reset, setReset] = useState<{ p: Person; step: 'ask' | 'busy' | 'done' | 'error'; pin?: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await adminClient().rpc('lead_admin_people');
    setFailed(!!error);
    if (!error) setList((data ?? []) as Person[]);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return list ?? [];
    const digits = t.replace(/\D/g, '');
    return (list ?? []).filter(
      (p) =>
        [p.name, p.email, p.country, countryName(p.country)].some((v) => v?.toLowerCase().includes(t)) ||
        (digits.length > 2 && !!p.phone?.replace(/\D/g, '').includes(digits)),
    );
  }, [list, q]);

  const resetPin = async () => {
    if (!reset) return;
    const p = reset.p;
    setReset({ p, step: 'busy' });
    try {
      const sb = adminClient();
      const { data } = await sb.auth.getSession();
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
      const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/lead-auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ action: 'admin_reset_pin', user_id: p.user_id }),
      });
      const j = await r.json();
      if (!r.ok || !j.pin) throw new Error('reset');
      setReset({ p, step: 'done', pin: j.pin });
      load();
    } catch {
      setReset({ p, step: 'error' });
    }
  };

  const waText = (p: Person, pin: string) =>
    encodeURIComponent(
      p.lang === 'fr'
        ? `Bonjour ${p.name ?? ''}, votre nouveau code PIN Equip2Lead est ${pin}. Connectez-vous sur https://equip2lead.app puis changez-le dans Moi › Réglages.`
        : `Hello ${p.name ?? ''}, your new Equip2Lead PIN is ${pin}. Log in at https://equip2lead.app, then change it in Me › Settings.`,
    );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">People{list ? ` (${list.length})` : ''}</h1>
          <p className="text-sm font-bold text-[#6B5A4E]">Everyone who saved an account. People using the app without an account only appear as counts in Numbers.</p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, phone, email or country"
            aria-label="Search people"
            className="min-w-0 flex-1 rounded-xl border-2 border-[#EFE6DD] bg-white px-3 py-2 font-bold outline-none focus:border-[#D9480F] sm:w-72"
          />
          <button onClick={load} className="rounded-xl border-2 border-[#EFE6DD] bg-white px-3 text-sm font-extrabold text-[#6B5A4E]">
            Refresh
          </button>
        </div>
      </div>

      {failed && <p className="mt-4 font-bold text-[#C92A2A]">Could not load the list. Press Refresh.</p>}
      {!list && !failed && <p className="mt-6 font-bold text-[#8A7B70]">Loading…</p>}
      {list && !shown.length && <p className="mt-6 font-bold text-[#8A7B70]">{q ? 'Nobody matches this search.' : 'No accounts yet.'}</p>}

      <ul className="mt-5 space-y-3">
        {shown.map((p) => (
          <li key={p.user_id} className="grid gap-x-6 gap-y-3 rounded-2xl border-2 border-[#EFE6DD] bg-white p-4 md:grid-cols-[1.3fr_1.5fr_1.1fr_10rem] md:items-center">
            <div className="min-w-0">
              <div className="truncate text-lg font-black">{p.name || 'No name'}</div>
              <div className="text-sm font-bold text-[#6B5A4E]">
                {p.country ? flag(p.country) : ''} {countryName(p.country)} · {(p.lang ?? '').toUpperCase()}
              </div>
            </div>
            <div className="min-w-0 text-sm font-bold">
              <div>
                {p.phone ? (
                  <a href={`https://wa.me/${p.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-[#D9480F] underline underline-offset-2">
                    {p.phone}
                  </a>
                ) : (
                  <span className="text-[#8A7B70]">No phone</span>
                )}
              </div>
              <div className="break-all">
                {p.email ? <a href={`mailto:${p.email}`} className="text-[#D9480F] underline underline-offset-2">{p.email}</a> : <span className="text-[#8A7B70]">No email added</span>}
              </div>
            </div>
            <div className="text-sm font-bold text-[#6B5A4E]">
              <div className="font-black text-[#2D1B0E]">{p.days_done} of 21 days</div>
              <div>Last lesson: {date(p.last_lesson_at)}</div>
              <div>Last login: {date(p.last_login_at)}</div>
              <div>Joined: {date(p.joined_at)}</div>
            </div>
            <div>
              {locked(p) && <div className="mb-1 text-sm font-black text-[#C92A2A]">Locked: too many wrong PINs</div>}
              {p.phone && (
                <button onClick={() => setReset({ p, step: 'ask' })} className="min-h-[44px] rounded-xl border-2 border-[#EFE6DD] px-4 text-sm font-black text-[#D9480F]">
                  Reset PIN
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {reset && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
          <div role="dialog" aria-modal="true" aria-label="Reset PIN" className="w-full max-w-md rounded-t-3xl bg-white p-6 sm:rounded-3xl">
            <h2 className="text-xl font-black">{reset.step === 'done' ? 'New PIN' : `Reset PIN for ${reset.p.name || reset.p.phone}?`}</h2>
            {(reset.step === 'ask' || reset.step === 'busy') && (
              <>
                <p className="mt-2 font-bold text-[#6B5A4E]">The old PIN stops working and you get a new one to send them. Make sure the request really comes from {reset.p.phone}.</p>
                <div className="mt-5 flex gap-2">
                  <button onClick={() => setReset(null)} className="flex-1 rounded-2xl border-2 border-[#EFE6DD] py-3 font-black text-[#6B5A4E]">Cancel</button>
                  <button onClick={resetPin} disabled={reset.step === 'busy'} className="flex-1 rounded-2xl bg-[#D9480F] py-3 font-black text-white disabled:opacity-60">
                    {reset.step === 'busy' ? 'Working…' : 'Reset PIN'}
                  </button>
                </div>
              </>
            )}
            {reset.step === 'done' && reset.pin && (
              <>
                <p className="mt-3 text-center text-5xl font-black tracking-[0.2em]">{reset.pin}</p>
                <p className="mt-3 font-bold text-[#6B5A4E]">This is shown only once. Send it to {reset.p.name || 'them'} now; they can change it in the app.</p>
                <a
                  href={`https://wa.me/${reset.p.phone!.replace(/\D/g, '')}?text=${waText(reset.p, reset.pin)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 block rounded-2xl bg-[#1B7F3B] py-3 text-center font-black text-white"
                >
                  Send on WhatsApp
                </a>
                <button onClick={() => setReset(null)} className="mt-2 w-full py-3 font-black text-[#6B5A4E]">Close</button>
              </>
            )}
            {reset.step === 'error' && (
              <>
                <p className="mt-2 font-bold text-[#C92A2A]">The PIN was not confirmed as reset. Try again.</p>
                <button onClick={() => setReset({ p: reset.p, step: 'ask' })} className="mt-5 w-full rounded-2xl bg-[#D9480F] py-3 font-black text-white">Try again</button>
                <button onClick={() => setReset(null)} className="mt-2 w-full py-3 font-black text-[#6B5A4E]">Close</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
