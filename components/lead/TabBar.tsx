'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ta } from '@/lib/lead/i18n-app';
import { loadState } from '@/lib/lead/progress';
import type { Lang } from '@/lib/lead/i18n';
import { tv } from '@/lib/lead/videos';

const ORANGE = '#F76707';

function Icon({ name, on }: { name: 'home' | 'leaders' | 'circle' | 'me'; on: boolean }) {
  const c = on ? ORANGE : '#AFA69C';
  if (name === 'home')
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill={on ? c : 'none'} stroke={c} strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
        <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
      </svg>
    );
  if (name === 'leaders')
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
        <rect x="2.5" y="5" width="19" height="14" rx="3.5" fill={on ? c : 'none'} />
        <path d="M10 9.2v5.6l4.8-2.8z" fill={on ? '#fff' : c} stroke={on ? '#fff' : c} strokeWidth="1.4" />
      </svg>
    );
  if (name === 'circle')
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" aria-hidden>
        <circle cx="8" cy="9" r="3.2" fill={on ? c : 'none'} />
        <circle cx="16.5" cy="9.5" r="2.6" />
        <path d="M2.5 20c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M13.5 15.6c.9-.4 1.9-.6 3-.6 2.4 0 4.3 1.5 4.9 4.6" />
      </svg>
    );
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="8" r="4" fill={on ? c : 'none'} />
      <path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" />
    </svg>
  );
}

export default function TabBar() {
  const path = usePathname() || '';
  const [lang, setLang] = useState<Lang | null>(null);
  useEffect(() => {
    setLang(loadState().lang);
  }, [path]);
  if (!lang) return null; // still choosing a language (onboarding)
  if (path.startsWith('/lead/day') || path.startsWith('/lead/certificate')) return null;
  const s = ta(lang);
  const tabs = [
    { href: '/lead', label: s.tabHome, icon: 'home' as const, on: path === '/lead' },
    { href: '/lead/leaders', label: tv(lang).tab, icon: 'leaders' as const, on: path.startsWith('/lead/leaders') },
    { href: '/lead/circle', label: s.tabCircle, icon: 'circle' as const, on: path.startsWith('/lead/circle') },
    { href: '/lead/me', label: s.tabMe, icon: 'me' as const, on: path.startsWith('/lead/me') || path.startsWith('/lead/signin') || path.startsWith('/lead/settings') || path.startsWith('/lead/journey') },
  ];
  return (
    <>
      {/* Computer: a left sidebar, like Duolingo on the web */}
      <aside className="fixed left-0 top-0 z-30 hidden h-full w-60 flex-col border-r-2 border-[#EFE6DD] bg-white px-4 py-6 lg:flex xl:w-64">
        <Link href="/" className="mb-8 flex items-center gap-2 px-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lead/icon-192.png" alt="" className="h-9 w-9 rounded-xl" />
          <span className="text-xl font-black tracking-tight text-[#2D1B0E]">
            Equip<span style={{ color: ORANGE }}>2</span>Lead
          </span>
        </Link>
        <nav className="flex flex-col gap-1.5" aria-label="Main">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={t.on ? 'page' : undefined}
              className="flex items-center gap-4 rounded-2xl border-2 px-3 py-2.5 text-[15px] font-extrabold uppercase tracking-wider"
              style={t.on ? { borderColor: '#FFD8B5', background: '#FFF4E6', color: ORANGE } : { borderColor: 'transparent', color: '#8A7B70' }}
            >
              <Icon name={t.icon} on={t.on} />
              {t.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="h-20 lg:hidden" aria-hidden />
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#EFE6DD] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="mx-auto flex max-w-md">
          {tabs.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-extrabold uppercase tracking-wider"
              style={{ color: t.on ? ORANGE : '#AFA69C' }}
              aria-current={t.on ? 'page' : undefined}
            >
              <Icon name={t.icon} on={t.on} />
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
