'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { art, LAND_NAMES } from '@/lib/lead/art';
import { loadPath, type Lesson } from '@/lib/lead/content';
import { t } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { loadState, syncWithAccount, type LeadState } from '@/lib/lead/progress';

// "My journey": every finished day, with the action they chose and what they wrote.
// Tapping a day opens it again to review.

const PATH_COLORS = ['#F76707', '#12B886', '#7048E8'];

export default function JourneyPage() {
  const [state, setState] = useState<LeadState | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    const s = loadState();
    if (!s.lang) {
      window.location.replace('/lead');
      return;
    }
    setState(s);
    syncWithAccount(s).then(({ state: merged }) => setState(merged)).catch(() => {});
    Promise.all([1, 2, 3].map((p) => loadPath(p, s.lang!))).then((all) => setLessons(all.flat()));
  }, []);

  if (!state || !state.lang) return null;
  const lang = state.lang;
  const s = ta(lang);
  const base = t(lang);
  const days = Object.keys(state.done)
    .map(Number)
    .filter((d) => d >= 1 && d <= 21)
    .sort((a, b) => a - b);
  const fmt = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(lang, { day: 'numeric', month: 'short' });
    } catch {
      return '';
    }
  };

  return (
    <div className="px-4 pb-8 pt-6">
      <Link href="/lead" className="inline-flex min-h-[44px] items-center gap-1 font-extrabold text-[#8A7B70]">
        <span aria-hidden className="text-xl">‹</span> {base.backHome}
      </Link>
      <h1 className="mt-1 text-3xl font-extrabold">{s.journey}</h1>
      <p className="mt-1 font-bold text-[#8A7B70]">{s.journeySub}</p>
      <div className="mt-3 inline-block rounded-full bg-[#FFF4E6] px-3 py-1 text-sm font-black text-[#F76707]">{s.journeyOf(days.length)}</div>

      {days.length === 0 ? (
        <div className="mt-8 rounded-3xl border-2 border-dashed border-[#EFE6DD] p-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.baobab(0)} alt="" className="mx-auto h-24 object-contain" />
          <p className="mt-3 text-lg font-extrabold text-[#6B5A4E]">{s.journeyEmpty}</p>
          <Link href="/lead/day/1" className="mt-5 inline-block rounded-2xl bg-[#F76707] px-6 py-3 font-black text-white shadow-[0_4px_0_#C2540A]">
            {base.day} 1 →
          </Link>
        </div>
      ) : (
        <ol className="relative mt-6 space-y-4 border-l-4 border-[#F1E6DC] pl-5">
          {days.map((d) => {
            const r = state.done[d];
            const p = Math.ceil(d / 7);
            const color = PATH_COLORS[p - 1];
            const lesson = lessons.find((l) => l.day === d);
            const startOfPath = d === 1 || d === 8 || d === 15;
            return (
              <li key={d} className="relative">
                {startOfPath && (
                  <div className="-ml-5 mb-3 text-xs font-black uppercase tracking-wider" style={{ color }}>
                    {LAND_NAMES[lang][p - 1]}
                  </div>
                )}
                <span
                  className="absolute -left-[34px] top-4 flex h-6 w-6 items-center justify-center rounded-full text-white"
                  style={{ background: color }}
                  aria-hidden
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </span>
                <div className="rounded-3xl border-2 border-[#EFE6DD] bg-white p-4" style={{ boxShadow: '0 4px 0 #EFE6DD' }}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider" style={{ color }}>
                      {base.day} {d}
                    </span>
                    <span className="text-xs font-bold text-[#AFA69C]">{fmt(r.at)}</span>
                  </div>
                  <div className="mt-0.5 text-lg font-extrabold leading-snug">{lesson?.title ?? ''}</div>
                  {r.note && (
                    <div className="mt-3 rounded-2xl bg-[#F8F5F1] p-3">
                      <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-[#8A7B70]">
                        <span>{s.myAction}</span>
                        {r.acted && <span className="rounded-full bg-[#D3F9D8] px-2 py-0.5 text-[#2B8A3E]">✓ {s.acted}</span>}
                      </div>
                      <p className="mt-1 font-bold leading-snug">{r.note}</p>
                    </div>
                  )}
                  {r.reflection && (
                    <div className="mt-2 rounded-2xl bg-[#FFF8EC] p-3">
                      <div className="text-[11px] font-black uppercase tracking-wider text-[#8A7B70]">{s.myReflection}</div>
                      <p className="mt-1 font-bold italic leading-snug">“{r.reflection}”</p>
                    </div>
                  )}
                  <Link
                    href={`/lead/day/${d}`}
                    className="mt-3 inline-flex min-h-[40px] items-center rounded-xl border-2 px-4 text-sm font-black uppercase tracking-wider"
                    style={{ borderColor: color, color }}
                  >
                    {s.review} →
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
