'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Baobab } from '@/components/lead/ui';
import { earnedBadges } from '@/lib/lead/account';
import { art } from '@/lib/lead/art';
import { t as tBase } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { loadState, type LeadState } from '@/lib/lead/progress';

const PATHS = ['#F76707', '#12B886', '#7048E8'];

export default function Certificate() {
  const [state, setState] = useState<LeadState | null>(null);
  const [name, setName] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / 1123));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  });
  useEffect(() => {
    const s = loadState();
    if (!s.lang || !earnedBadges(s).all) {
      window.location.replace('/lead/me');
      return;
    }
    setState(s);
    setName(s.name);
  }, []);
  if (!state || !state.lang) return null;
  const s = ta(state.lang);
  const base = tBase(state.lang);
  const finished = new Date(state.done[21].at).toLocaleDateString(state.lang, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <main className="min-h-screen bg-[#F8F4EF] px-4 py-6 print:bg-white print:p-0">
      <style>{`@page { size: A4 landscape; margin: 0 } @media print { .no-print { display: none !important } main { padding: 0 !important } body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }`}</style>
      <div className="no-print mx-auto mb-4 flex max-w-md items-center justify-between gap-3">
        <Link href="/lead/me" className="text-sm font-extrabold text-[#8A7B70]">
          ‹ {s.back}
        </Link>
        <button onClick={() => window.print()} className="rounded-xl px-4 py-2 text-sm font-black text-white" style={{ background: '#F76707', boxShadow: '0 3px 0 #C2540A' }}>
          {s.certPrint}
        </button>
      </div>
      <label className="no-print mx-auto mb-4 block max-w-md">
        <span className="mb-1 block text-sm font-extrabold text-[#6B5A4E]">{s.certNameHint}</span>
        <input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} className="w-full rounded-2xl border-2 border-[#EFE6DD] bg-white px-4 py-3 text-lg font-bold" />
      </label>

      {/* The certificate: drawn at A4 landscape (1123 x 794 px) and scaled to fit the screen */}
      <div ref={boxRef} className="mx-auto w-full max-w-[1123px] print:!h-auto print:max-w-none" style={{ height: 794 * scale }}>
        <div className="origin-top-left print:!transform-none" style={{ width: 1123, height: 794, transform: `scale(${scale})` }}>
          <div
            className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-white px-16 py-12 text-center"
            style={{ border: '14px solid #F76707', outline: '3px solid #C9A227', outlineOffset: '-30px', color: '#2D1B0E' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.baobab(4)} alt="" className="pointer-events-none absolute -bottom-10 -right-6 w-[380px] opacity-[0.13]" />
            <div className="flex items-center gap-3">
              <Baobab size={52} />
              <span className="text-[28px] font-black tracking-tight" style={{ color: '#F76707' }}>
                {base.appName} · Equip2Lead
              </span>
            </div>
            <div>
              <div className="text-[16px] font-black uppercase tracking-[0.3em] text-[#C9A227]">{s.certTitle}</div>
              <div className="mt-5 text-[20px] font-bold text-[#6B5A4E]">{s.certThis}</div>
              <div className="mx-auto mt-2 max-w-[820px] border-b-2 border-[#EFE6DD] px-10 pb-2 text-[60px] font-black leading-tight">{name || '—'}</div>
              <p className="mx-auto mt-5 max-w-[760px] text-[20px] font-bold leading-snug text-[#4A3A2E]">{s.certBody}</p>
              <div className="mt-6 flex justify-center gap-4">
                {base.paths.map((p, i) => (
                  <span key={p} className="rounded-full px-5 py-1.5 text-[15px] font-black text-white" style={{ background: PATHS[i] }}>
                    {p}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex w-full items-end justify-between px-6 text-left">
              <div>
                <div className="text-[15px] font-extrabold text-[#8A7B70]">{s.certOn}</div>
                <div className="text-[20px] font-black">{finished}</div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art.zuri()} alt="" className="h-[100px] w-auto" />
              <div className="text-right">
                <div className="font-[cursive] text-[30px] leading-none" style={{ color: '#1F3B37' }}>
                  Denis Ekobena
                </div>
                <div className="mt-1 border-t-2 border-[#2D1B0E] pt-1 text-[15px] font-extrabold">
                  Dr. Denis Ekobena · {({ en: 'Founder', fr: 'Fondateur', es: 'Fundador' } as const)[state.lang]}, Equip2Lead
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
