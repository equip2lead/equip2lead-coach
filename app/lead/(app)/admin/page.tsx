'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import AdminGate from '@/components/lead/AdminGate';
import { flag } from '@/lib/lead/i18n';
import { createClient } from '@/lib/supabase/client';

// Admin hub for Lead in 21: numbers, organisation applications, and the video library.

const ORANGE = '#F76707';
type Stats = {
  visitors: number;
  learners: number;
  accounts: number;
  reminders: number;
  circles: number;
  partners_new: number;
  funnel: { day: number; done: number }[];
  by_lang: Record<string, number>;
  by_country: { c: string; n: number }[];
  daily: { d: string; new: number; done: number }[];
};
type App = {
  id: string;
  org_name: string;
  contact_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  website: string | null;
  audience: string | null;
  plan_title: string;
  plan_summary: string;
  days: number;
  lang: string;
  status: 'new' | 'reviewing' | 'approved' | 'declined';
  admin_note: string | null;
  created_at: string;
};
const STATUS: App['status'][] = ['new', 'reviewing', 'approved', 'declined'];
const STATUS_COLOR: Record<App['status'], string> = { new: '#F76707', reviewing: '#7048E8', approved: '#2F9E44', declined: '#868E96' };

export default function AdminHome() {
  return (
    <AdminGate title="Equip2Lead app · Admin" back="/lead/admin">
      <Dashboard />
    </AdminGate>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<'numbers' | 'partners'>('numbers');
  const [stats, setStats] = useState<Stats | null>(null);
  const [apps, setApps] = useState<App[]>([]);
  const [days, setDays] = useState(14);

  const loadApps = useCallback(async () => {
    const { data } = await createClient().from('lead_partner_applications').select('*').order('created_at', { ascending: false });
    setApps((data ?? []) as App[]);
  }, []);

  useEffect(() => {
    createClient()
      .rpc('lead_admin_stats', { p_days: days })
      .then(({ data }) => setStats(data as Stats));
  }, [days]);
  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const setStatus = async (a: App, status: App['status']) => {
    await createClient().from('lead_partner_applications').update({ status }).eq('id', a.id);
    loadApps();
  };
  const setNote = async (a: App, admin_note: string) => {
    await createClient().from('lead_partner_applications').update({ admin_note: admin_note || null }).eq('id', a.id);
  };

  const maxDaily = Math.max(1, ...(stats?.daily ?? []).map((d) => d.new));
  const day1 = stats?.funnel.find((f) => f.day === 1)?.done ?? 0;

  return (
    <div className="px-4 pb-10 pt-6">
      <h1 className="text-2xl font-extrabold">Equip2Lead app · Admin</h1>
      <div className="mt-4 flex gap-2">
        {(['numbers', 'partners'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="rounded-full border-2 px-4 py-1.5 text-sm font-black"
            style={tab === t ? { background: ORANGE, borderColor: ORANGE, color: '#fff' } : { borderColor: '#EFE6DD', color: '#6B5A4E' }}
          >
            {t === 'numbers' ? 'Numbers' : `Organisations${stats?.partners_new ? ` (${stats.partners_new} new)` : ''}`}
          </button>
        ))}
        <Link href="/lead/leaders/admin" className="rounded-full border-2 border-[#EFE6DD] px-4 py-1.5 text-sm font-black text-[#6B5A4E]">
          Videos ›
        </Link>
      </div>

      {tab === 'numbers' && (
        <>
          {!stats ? (
            <p className="mt-6 font-bold text-[#8A7B70]">Loading…</p>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Tile label="Visitors (landing)" value={stats.visitors} />
                <Tile label="Learners (started)" value={stats.learners} />
                <Tile label="Saved accounts" value={stats.accounts} />
                <Tile label="Reminders on" value={stats.reminders} />
                <Tile label="Finished Day 1" value={day1} />
                <Tile label="Circles" value={stats.circles} />
              </div>
              <p className="mt-2 text-xs font-bold text-[#AFA69C]">
                Counts are per phone, without names. Counting started on 14 Dec 2026. Visit details by page and country are also in Vercel → Analytics.
              </p>

              <section className="mt-6 rounded-3xl border-2 border-[#EFE6DD] p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-black">New learners per day</h2>
                  <select className="rounded-lg border-2 border-[#EFE6DD] px-2 py-1 text-sm font-bold" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                    <option value={14}>14 days</option>
                    <option value={30}>30 days</option>
                    <option value={90}>90 days</option>
                  </select>
                </div>
                <div className="mt-3 flex h-32 items-end gap-[3px]" role="img" aria-label="New learners per day">
                  {stats.daily.map((d) => (
                    <div key={d.d} className="group relative flex-1" title={`${d.d}: ${d.new} new · ${d.done} lessons done`}>
                      <div className="w-full rounded-t-[4px]" style={{ height: `${Math.max(2, (d.new / maxDaily) * 120)}px`, background: d.new ? ORANGE : '#F1E6DC' }} />
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[11px] font-bold text-[#AFA69C]">
                  <span>{stats.daily[0]?.d}</span>
                  <span>{stats.daily[stats.daily.length - 1]?.d}</span>
                </div>
              </section>

              <section className="mt-4 rounded-3xl border-2 border-[#EFE6DD] p-4">
                <h2 className="font-black">How far people get</h2>
                <p className="text-xs font-bold text-[#AFA69C]">Phones that finished each day</p>
                <div className="mt-3 space-y-1">
                  {Array.from({ length: 21 }, (_, i) => i + 1).map((d) => {
                    const n = stats.funnel.find((f) => f.day === d)?.done ?? 0;
                    const pct = stats.learners ? Math.round((n / stats.learners) * 100) : 0;
                    const color = d <= 7 ? '#F76707' : d <= 14 ? '#12B886' : '#7048E8';
                    return (
                      <div key={d} className="flex items-center gap-2 text-xs font-bold">
                        <span className="w-10 text-[#8A7B70]">Day {d}</span>
                        <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#F4EEE8]">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                        </div>
                        <span className="w-16 text-right">
                          {n} <span className="text-[#AFA69C]">({pct}%)</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <section className="rounded-3xl border-2 border-[#EFE6DD] p-4">
                  <h2 className="font-black">Languages</h2>
                  {Object.entries(stats.by_lang).length === 0 && <p className="mt-2 text-sm font-bold text-[#AFA69C]">No data yet.</p>}
                  {Object.entries(stats.by_lang).map(([l, n]) => (
                    <div key={l} className="mt-1 flex justify-between font-bold">
                      <span>{l.toUpperCase()}</span>
                      <span>{n}</span>
                    </div>
                  ))}
                </section>
                <section className="rounded-3xl border-2 border-[#EFE6DD] p-4">
                  <h2 className="font-black">Countries</h2>
                  {stats.by_country.length === 0 && <p className="mt-2 text-sm font-bold text-[#AFA69C]">No data yet.</p>}
                  {stats.by_country.map((c) => (
                    <div key={c.c} className="mt-1 flex justify-between font-bold">
                      <span>
                        {flag(c.c)} {c.c}
                      </span>
                      <span>{c.n}</span>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'partners' && (
        <div className="mt-5 space-y-4">
          {apps.length === 0 && <p className="font-bold text-[#8A7B70]">No applications yet.</p>}
          {apps.map((a) => (
            <article key={a.id} className="rounded-3xl border-2 border-[#EFE6DD] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold leading-snug">{a.org_name}</h2>
                  <p className="text-sm font-bold text-[#8A7B70]">
                    {a.contact_name} · {a.country ?? ''} · {new Date(a.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-black uppercase text-white" style={{ background: STATUS_COLOR[a.status] }}>
                  {a.status}
                </span>
              </div>
              <div className="mt-3 rounded-2xl bg-[#F8F5F1] p-3">
                <div className="text-xs font-black uppercase tracking-wider text-[#8A7B70]">
                  Plan · {a.days} days · {a.lang.toUpperCase()}
                </div>
                <div className="mt-1 font-extrabold">{a.plan_title}</div>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">{a.plan_summary}</p>
                {a.audience && <p className="mt-2 text-sm font-bold text-[#6B5A4E]">Audience: {a.audience}</p>}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-sm font-black" style={{ color: ORANGE }}>
                <a href={`mailto:${a.email}?subject=${encodeURIComponent('Equip2Lead · ' + a.plan_title)}`}>✉ {a.email}</a>
                {a.phone && <a href={`https://wa.me/${a.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">WhatsApp {a.phone}</a>}
                {a.website && <a href={a.website.startsWith('http') ? a.website : `https://${a.website}`} target="_blank" rel="noopener noreferrer">Website</a>}
              </div>
              <textarea
                className="mt-3 w-full rounded-xl border-2 border-[#EFE6DD] px-3 py-2 text-sm font-bold outline-none focus:border-[#F76707]"
                rows={2}
                placeholder="Private note (only admins see it)"
                defaultValue={a.admin_note ?? ''}
                onBlur={(e) => setNote(a, e.target.value.trim())}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {STATUS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(a, s)}
                    disabled={a.status === s}
                    className="rounded-full border-2 px-3 py-1 text-xs font-black uppercase disabled:opacity-100"
                    style={a.status === s ? { background: STATUS_COLOR[s], borderColor: STATUS_COLOR[s], color: '#fff' } : { borderColor: '#EFE6DD', color: '#6B5A4E' }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function Tile({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border-2 border-[#EFE6DD] bg-white p-4" style={{ boxShadow: '0 4px 0 #EFE6DD' }}>
      <div className="text-3xl font-extrabold text-[#F76707]">{value.toLocaleString()}</div>
      <div className="text-sm font-bold text-[#8A7B70]">{label}</div>
    </div>
  );
}
