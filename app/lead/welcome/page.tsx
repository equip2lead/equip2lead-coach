'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BaobabScene, Baobab, GOLD, PATH_COLORS, shade } from '@/components/lead/ui';
import { LANGS, type Lang } from '@/lib/lead/i18n';
import { LANDING } from '@/lib/lead/landing';
import { currentDay, loadState, type LeadState } from '@/lib/lead/progress';

const LANG_KEY = 'e2l-landing-lang';

function guessLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY) as Lang | null;
    if (saved && ['en', 'fr', 'es'].includes(saved)) return saved;
  } catch {}
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'en').slice(0, 2);
  return nav === 'fr' || nav === 'es' ? nav : 'en';
}

export default function Landing() {
  const [lang, setLang] = useState<Lang>('en');
  const [state, setState] = useState<LeadState | null>(null);

  useEffect(() => {
    const s = loadState();
    setState(s);
    setLang(s.lang ?? guessLang());
  }, []);

  const L = LANDING[lang];
  const started = !!state?.lang;
  const day = state ? currentDay(state) : 1;

  const chooseLang = (l: Lang) => {
    setLang(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {}
  };

  const cta = (
    <Link
      href="/lead"
      className="block w-full rounded-2xl px-6 py-4 text-center text-lg font-extrabold text-white transition-transform active:translate-y-[3px] active:shadow-none"
      style={{ background: '#F97316', boxShadow: `0 4px 0 ${shade('#F97316', -0.25)}` }}
    >
      {started ? L.cont(day) : L.start} →
    </Link>
  );

  return (
    <main className="pb-10">
      {/* top bar */}
      <header className="flex items-center justify-between px-5 pt-5">
        <div className="flex items-center gap-2.5">
          <Baobab size={38} />
          <span className="text-lg font-extrabold">Equip2Lead</span>
        </div>
        <div className="flex rounded-full bg-white p-1 text-xs font-extrabold shadow-sm" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => chooseLang(l.code)}
              aria-pressed={lang === l.code}
              className={`rounded-full px-2.5 py-1.5 ${lang === l.code ? 'bg-[#F97316] text-white' : 'text-[#8A7B70]'}`}
            >
              {l.code.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      {/* hero */}
      <section className="px-5 pt-6">
        <span className="inline-block rounded-full bg-[#FFE8D1] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#C2410C]">
          {L.badge}
        </span>
        <h1 className="mt-3 text-[28px] font-extrabold leading-[1.15]">{L.title}</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-[#5C4F46]">{L.sub}</p>
        <BaobabScene className="mt-5 w-full drop-shadow-sm" />
        <div className="mt-5">
          {started && <p className="mb-2 text-center font-bold text-[#5C4F46]">{L.welcomeBack(state?.name || '')}</p>}
          {cta}
          {!started && <p className="mt-2 text-center text-sm font-semibold text-[#8A7B70]">{L.noAccount}</p>}
        </div>
      </section>

      {/* paths */}
      <section className="mt-10 px-5">
        <h2 className="mb-4 text-xl font-extrabold">{L.pathsTitle}</h2>
        <div className="space-y-3">
          {L.paths.map(([name, days, desc], i) => (
            <div
              key={name}
              className="flex items-center gap-4 rounded-3xl p-4 text-white"
              style={{ background: PATH_COLORS[i], boxShadow: `0 4px 0 ${shade(PATH_COLORS[i], -0.25)}` }}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/25 text-2xl font-extrabold">
                {i + 1}
              </div>
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider opacity-85">{days}</div>
                <div className="text-lg font-extrabold leading-tight">{name}</div>
                <div className="text-sm font-semibold opacity-90">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="mt-10 px-5">
        <h2 className="mb-4 text-xl font-extrabold">{L.howTitle}</h2>
        <div className="grid grid-cols-2 gap-3">
          {L.how.map(([icon, title, desc]) => (
            <div key={title} className="rounded-3xl border-2 border-[#F1E6DC] bg-white p-4">
              <div className="text-3xl" aria-hidden>
                {icon}
              </div>
              <div className="mt-2 font-extrabold">{title}</div>
              <div className="text-sm font-semibold leading-snug text-[#8A7B70]">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* proverb */}
      <section className="mt-10 px-5">
        <div className="rounded-3xl p-6 text-center" style={{ background: '#2B211C' }}>
          <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: GOLD }}>
            {L.proverbLabel}
          </div>
          <p className="mt-3 font-serif text-xl font-bold leading-snug text-white">{L.proverb}</p>
          <p className="mt-2 text-sm font-semibold text-[#C2B4A8]">{L.proverbFrom}</p>
        </div>
      </section>

      {/* for everyone */}
      <section className="mt-10 px-5 text-center">
        <p className="text-lg font-extrabold">{L.forAll}</p>
        <p className="mt-1 font-semibold text-[#8A7B70]">{L.langs}</p>
        <div className="mt-3 text-2xl" aria-hidden>
          🇨🇲 🇳🇬 🇨🇮 🇬🇭 🇨🇩 🇸🇳 🇰🇪 🇬🇶 🇿🇦 🇫🇷 🇺🇸
        </div>
      </section>

      {/* final call */}
      <section className="mt-10 px-5">
        <h2 className="mb-4 text-center text-xl font-extrabold">{L.finalTitle}</h2>
        {cta}
      </section>

      <footer className="mt-10 px-5 text-center text-xs font-semibold text-[#B9AA9D]">
        <div className="mb-2 flex justify-center">
          <Baobab size={28} color="#C2B4A8" />
        </div>
        {L.by}
      </footer>
    </main>
  );
}
