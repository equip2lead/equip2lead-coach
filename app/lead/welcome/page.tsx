'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Baobab } from '@/components/lead/ui';
import { LANGS, SOON, flag, langReady, type Lang } from '@/lib/lead/i18n';
import HeroCarousel, { type HeroSlide } from '@/components/lead/HeroCarousel';
import { LANDING } from '@/lib/lead/landing';
import { currentDay, loadState, type LeadState } from '@/lib/lead/progress';
import { createClient } from '@/lib/supabase/client';

// Main landing: the V4 design on a white background, with a swiping 3-slide hero (Dec 2026).
// Frozen copies: /lead/welcome-v4-white (single hero),
// Frozen copies: /lead/welcome-v4 (cream) and /lead/welcome-v5 (simple).
// Colours from the V3 "Blended direction" design.
const C = {
  orange: '#F76707',
  button: '#D9480F',
  buttonEdge: '#A63A0B',
  cream: '#FFF8F0',
  ink: '#2D1B0E',
  muted: '#6B5A4E',
  green: '#1F3B37',
  gold: '#E6C766',
  line: '#F1E4D8',
};
const PATHS = ['#F76707', '#12B886', '#7048E8'];
const STEP_COLORS = ['#F76707', '#7048E8', '#12B886', '#C9A227'];
const NATIONS = ['CM', 'NG', 'CI', 'GH', 'CD', 'SN', 'GA', 'KE', 'GQ', 'FR', 'US'];
const LANG_KEY = 'e2l-landing-lang';

function guessLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if ((saved === 'en' || saved === 'fr' || saved === 'es') && langReady(saved)) return saved;
  } catch {}
  const nav = navigator.language.slice(0, 2);
  return (nav === 'fr' || nav === 'es') && langReady(nav) ? nav : 'en';
}

function StepIcon({ i, color }: { i: number; color: string }) {
  const paths = [
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
    </>,
    <>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" />
      <path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2V13" />
      <path d="M12 16h.01" />
    </>,
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 9.8" />
    </>,
    <>
      <path d="M12 21v-7" />
      <path d="M9 21h6" />
      <path d="M5 10c0-3 3-5 7-5s7 2 7 5c-2 1.5-4.5 2-7 2s-5-.5-7-2z" />
    </>,
  ];
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[i]}
    </svg>
  );
}

// Store buttons: plain buttons until the app is published, then swap in the
// official Google Play and App Store badges with the real links.
function StoreButtons({ L, center = false }: { L: (typeof LANDING)['en']; center?: boolean }) {
  const stores = [
    { name: 'Google Play', top: L.soon },
    { name: 'App Store', top: L.soon },
  ];
  return (
    <div className={`flex flex-wrap gap-2.5 ${center ? 'justify-center' : ''}`}>
      {stores.map((s) => (
        <span
          key={s.name}
          aria-disabled="true"
          className="flex min-h-[52px] min-w-[160px] items-center gap-2.5 rounded-xl px-4 text-white"
          style={{ background: '#2D1B0E' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="6" y="2" width="12" height="20" rx="2.5" />
            <path d="M11 18h2" />
          </svg>
          <span className="flex flex-col leading-tight">
            <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">{s.top}</span>
            <span className="text-[17px] font-black">{s.name}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Landing() {
  const [lang, setLang] = useState<Lang>('en');
  const [state, setState] = useState<LeadState | null>(null);
  // Only greet people by name and offer "Continue Day N" once they are signed in.
  // A shared or borrowed phone must not show someone else's name on the public page.
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const s = loadState();
    setState(s);
    setLang(s.lang && langReady(s.lang) ? s.lang : guessLang());
    createClient()
      .auth.getSession()
      .then(({ data }) => setSignedIn(!!data.session))
      .catch(() => {});
  }, []);

  const L = LANDING[lang];
  const started = signedIn && !!state?.lang;
  const day = state ? currentDay(state) : 1;

  const chooseLang = (l: Lang) => {
    setLang(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {}
  };

  const Cta = ({ big = false, full = false, short = false }: { big?: boolean; full?: boolean; short?: boolean }) => (
    <Link
      href="/lead"
      className={`flex items-center justify-center rounded-2xl px-7 font-black text-white transition-transform active:translate-y-[3px] ${
        full ? 'w-full' : ''
      } ${big ? 'min-h-[62px] text-xl' : 'min-h-[50px] text-base'}`}
      style={{ background: C.button, borderBottom: `5px solid ${C.buttonEdge}` }}
    >
      {short ? L.startShort : started ? L.cont(day) : L.start} {!short && '→'}
    </Link>
  );

  const LangSwitch = (
    <div role="group" aria-label="Language" className="flex gap-0.5 rounded-full border-2 bg-white p-1" style={{ borderColor: C.line }}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          onClick={() => l.ready && chooseLang(l.code)}
          disabled={!l.ready}
          aria-pressed={lang === l.code}
          title={l.ready ? l.label : `${l.label}: ${SOON[lang]}`}
          className="relative min-h-[36px] min-w-[44px] rounded-full text-[13px] font-black disabled:cursor-not-allowed"
          style={lang === l.code ? { background: C.orange, color: '#fff' } : { color: l.ready ? C.muted : '#C9BDB2' }}
        >
          {l.code.toUpperCase()}
          {!l.ready && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black uppercase leading-tight text-white" style={{ background: C.gold, color: C.ink }}>
              {SOON[lang]}
            </span>
          )}
        </button>
      ))}
    </div>
  );

  const DayCard = (
    <div className="flex flex-col gap-2.5 rounded-[20px] bg-white px-4 py-3.5 shadow-[0_12px_32px_rgba(45,27,14,0.18)]">
      <div className="flex justify-between text-[13px] font-black">
        <span>{L.dayOf}</span>
        <span style={{ color: C.orange }}>{L.streakDemo}</span>
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span
            key={i}
            className="flex h-[26px] w-[26px] items-center justify-center rounded-full text-xs font-black"
            style={
              i < 3
                ? { background: C.orange, color: '#fff' }
                : i === 3
                  ? { border: `2px solid ${C.orange}`, color: C.orange }
                  : { border: `2px solid ${C.line}`, color: '#B3A396' }
            }
          >
            {i}
          </span>
        ))}
      </div>
    </div>
  );

  const TreeVisual = (
        <div className="relative h-[380px] lg:h-[600px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/lead/baobab-sunrise.webp"
            alt="Baobab tree at sunrise"
            className="absolute inset-0 h-full w-full rounded-[28px] object-cover lg:left-10 lg:w-[calc(100%-40px)] lg:rounded-[36px]"
            style={{ objectPosition: '50% 40%' }}
          />
          <div className="absolute bottom-3.5 left-3.5 right-3.5 lg:bottom-auto lg:left-0 lg:right-auto lg:top-14 lg:w-[290px]">{DayCard}</div>
          <div className="absolute -right-4 bottom-11 hidden w-[340px] items-center gap-3 rounded-[20px] px-[18px] py-4 text-white shadow-[0_12px_32px_rgba(45,27,14,0.25)] lg:flex" style={{ background: C.ink }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lead/art/zuri.webp" alt="" className="h-12 w-[52px] shrink-0 object-contain" />
            <div>
              <div className="text-[11px] font-black tracking-wider" style={{ color: C.gold }}>
                {L.proverbLabel.toUpperCase()}
              </div>
              <div className="text-[15px] font-extrabold leading-snug">{L.proverb}</div>
            </div>
          </div>
        </div>
  );

  const Badges = (
    <div className="flex flex-wrap gap-2">
      <span className="rounded-full px-3 py-1.5 text-xs font-black uppercase tracking-wider text-white lg:text-sm" style={{ background: C.ink }}>
        {L.kicker}
      </span>
      <span className="rounded-full bg-[#D3F9D8] px-3 py-1.5 text-xs font-black uppercase tracking-wider text-[#2B8A3E] lg:text-sm">
        {L.free}
      </span>
    </div>
  );

  const FlyVisual = (
    <div className="relative h-[380px] overflow-hidden rounded-[28px] lg:h-[600px] lg:overflow-visible">
      <div
        className="absolute left-1/2 top-1/2 aspect-square w-[92%] max-w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle at 55% 45%, #FFE6D2 0%, #FFF3EA 50%, rgba(255,255,255,0) 71%)' }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet" aria-hidden>
        <path d="M70 470 C 40 360, 140 330, 230 380" fill="none" stroke="#F8D77A" strokeWidth="10" strokeLinecap="round" opacity="0.55" />
        <path d="M95 520 C 70 430, 150 400, 215 430" fill="none" stroke="#FBE7AE" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/lead/art/zuri-fly.webp" alt="Zuri the weaver bird flying" className="e2l-fly w-[74%] max-w-[470px] object-contain" />
      </div>
    </div>
  );

  const shotLang = lang === 'fr' ? 'fr' : 'en';
  const Phone = ({ src, className, style }: { src: string; className: string; style?: React.CSSProperties }) => (
    <div
      className={`absolute overflow-hidden rounded-[30px] border-[7px] border-[#1E1A17] bg-white shadow-[0_24px_48px_rgba(45,27,14,0.28)] lg:rounded-[44px] lg:border-[10px] ${className}`}
      style={{ aspectRatio: '390 / 800', ...style }}
    >
      <div className="absolute left-1/2 top-1.5 z-10 h-4 w-[34%] -translate-x-1/2 rounded-full bg-[#1E1A17] lg:top-2 lg:h-5" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover object-top pt-6 lg:pt-8" />
    </div>
  );
  // Two real screens: the learning path behind, a real decision with its consequence in front.
  const PhoneVisual = (
    <div className="relative h-[380px] lg:h-[600px]">
      <div className="absolute inset-x-[2%] inset-y-[5%] rounded-[36px]" style={{ background: 'linear-gradient(140deg, #FFF3E3 0%, #FFE2C2 100%)' }} />
      <Phone src={`/lead/shots/home-${shotLang}.webp`} className="left-[8%] top-[9%] h-[80%]" style={{ transform: 'rotate(-7deg)' }} />
      <Phone src={`/lead/shots/scenario-${shotLang}.webp`} className="right-[8%] top-[3%] z-10 h-[92%]" style={{ transform: 'rotate(3deg)' }} />
      <div className="absolute left-[1%] top-[3%] z-20 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-[0_12px_28px_rgba(45,27,14,0.18)] lg:px-4 lg:py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2F9E44] text-white lg:h-9 lg:w-9">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        </span>
        <div className="leading-tight">
          <div className="text-[12px] font-black lg:text-[15px]">{L.shotDone}</div>
          <div className="mt-0.5 inline-block rounded-full px-2 py-px text-[10px] font-black lg:text-[11px]" style={{ background: '#FFE8A3', color: C.ink }}>{L.shotPath}</div>
        </div>
      </div>
      <div className="absolute bottom-[3%] left-[3%] z-20 rounded-2xl px-3 py-2 text-[12px] font-black text-white shadow-[0_12px_28px_rgba(45,27,14,0.25)] lg:px-4 lg:py-2.5 lg:text-[15px]" style={{ background: C.ink }}>
        🔥 {L.shotStreak}
      </div>
    </div>
  );

  const heroSlides: HeroSlide[] = L.hero.map((h, k) => {
    const Title = k === 0 ? 'h1' : 'p';
    return {
      label: L.heroLabels[k],
      visual: k === 0 ? FlyVisual : k === 1 ? TreeVisual : PhoneVisual,
      text: (
        <div className="flex flex-col gap-4 lg:gap-5">
          {Badges}
          <Title className="m-0 text-[31px] font-black leading-[1.1] tracking-tight lg:text-[58px] lg:leading-[1.05]">
            {h.a} <span style={{ color: C.orange }}>{h.b}</span>
          </Title>
          <p className="m-0 max-w-[540px] text-[17px] font-bold leading-relaxed lg:text-[21px]" style={{ color: C.muted }}>
            {h.sub}
          </p>
          {k === 2 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-4 text-[15px] font-black lg:text-[17px]">
                {L.feats.map(([icon, word], j) => (
                  <span key={word} className="flex items-center gap-4">
                    {j > 0 && <span className="h-6 w-0.5 rounded bg-[#EFE6DD]" aria-hidden />}
                    <span className="flex items-center gap-1.5"><span aria-hidden>{icon}</span>{word}</span>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold" style={{ color: C.muted }}>
                <span>{L.langsNow}</span>
                <span className="rounded-full px-2.5 py-1 text-xs font-black uppercase tracking-wider" style={{ background: '#FFF4E6', color: C.orange }}>
                  {L.esSoon}
                </span>
              </div>
            </div>
          )}
        </div>
      ),
    };
  });

  return (
    <main className="overflow-x-clip" style={{ background: '#FFFFFF', color: C.ink }}>
      <style>{`@keyframes e2lFly{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-14px) rotate(2deg)}}.e2l-fly{animation:e2lFly 4.5s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.e2l-fly{animation:none}}`}</style>
      {/* header */}
      <header className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-4 lg:px-10 lg:py-6">
        <div className="flex items-center gap-2.5">
          <Baobab size={44} label="Equip2Lead" />
          <span className="text-[22px] font-black tracking-tight lg:text-[28px]">
            Equip<span style={{ color: C.orange }}>2</span>Lead
          </span>
        </div>
        <nav aria-label="Main" className="flex items-center gap-7 text-base font-extrabold">
          <a href="#paths" className="hidden lg:inline" style={{ color: C.ink }}>
            {L.navPaths}
          </a>
          <a href="#how" className="hidden lg:inline" style={{ color: C.ink }}>
            {L.navHow}
          </a>
          {LangSwitch}
          <span className="hidden lg:block">
            <Cta short />
          </span>
        </nav>
      </header>

      {/* hero: three slides that swipe (Zuri in flight · the tree · the app) */}
      <HeroCarousel
        slides={heroSlides}
        accent={C.orange}
        ariaLabel={L.heroAria}
        below={
          <>
          {started && <p className="m-0 font-extrabold">{L.welcomeBack(state?.name || '')}</p>}
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
            <div className="lg:hidden">
              <Cta big full />
            </div>
            <div className="hidden lg:block">
              <Cta big />
            </div>
            {!started && (
              <span className="text-center text-sm font-extrabold lg:text-left" style={{ color: C.muted }}>
                {L.noAccount}
              </span>
            )}
          </div>
          {!started && (
            <Link href="/lead/signin?next=/lead" className="text-center text-[15px] font-black lg:text-left" style={{ color: C.button }}>
              {L.haveAccount}
            </Link>
          )}
          <div className="mt-1 flex flex-col gap-2">
            <span className="text-center text-[13px] font-black uppercase tracking-wider lg:text-left" style={{ color: C.muted }}>
              {L.getApp}
            </span>
            <div className="flex justify-center lg:justify-start">
              <StoreButtons L={L} />
            </div>
          </div>
          <div className="mt-2 hidden flex-col gap-2.5 lg:flex">
            <span className="text-[13px] font-black uppercase tracking-wider" style={{ color: C.muted }}>
              {L.community}
            </span>
            <div className="flex flex-wrap gap-2 text-[26px] leading-none">{NATIONS.map((n) => <span key={n}>{flag(n)}</span>)}</div>
          </div>
          </>
        }
      />

      {/* paths */}
      <section id="paths" className="bg-white px-5 py-10 lg:px-10 lg:py-[72px]">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-4 lg:gap-7">
          <div>
            <span className="hidden text-sm font-black uppercase tracking-wider lg:block" style={{ color: C.orange }}>
              {L.pathsTitle}
            </span>
            <h2 className="m-0 text-[22px] font-black lg:text-[42px] lg:leading-tight">
              <span className="lg:hidden">{L.pathsTitle}</span>
              <span className="hidden lg:inline">{L.paths.map((p) => p[0]).join(' · ')}</span>
            </h2>
          </div>
          <div className="grid gap-3 lg:grid-cols-3 lg:gap-[22px]">
            {L.paths.map(([name, days, desc], i) => (
              <div
                key={name}
                className="flex items-center gap-3.5 rounded-[22px] p-4 text-white lg:min-h-[230px] lg:flex-col lg:items-start lg:gap-2.5 lg:p-[26px]"
                style={{ background: PATHS[i], borderBottom: '6px solid rgba(0,0,0,0.18)' }}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-white/25 text-[22px] font-black lg:h-[54px] lg:w-[54px] lg:text-[26px]">
                  {i + 1}
                </div>
                <div className="flex flex-col lg:gap-1.5">
                  <div className="text-[11px] font-black uppercase tracking-wider opacity-90 lg:text-xs">{days}</div>
                  <div className="text-[19px] font-black leading-tight lg:text-[26px]">{name}</div>
                  <div className="text-[13px] font-bold leading-snug lg:text-base">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* a day */}
      <section id="how" className="px-5 py-10 lg:px-10 lg:py-[72px]">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-4 lg:gap-7">
          <h2 className="m-0 text-[22px] font-black lg:text-[42px]">{L.howTitle}</h2>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-5">
            {L.how.map(([, title, desc], i) => (
              <div key={title} className="flex flex-col gap-1.5 rounded-[20px] border-2 bg-white p-3.5 lg:gap-2.5 lg:p-6" style={{ borderColor: C.line, borderBottomWidth: 5 }}>
                <div className="flex h-11 w-11 items-center justify-center rounded-[13px] lg:h-14 lg:w-14" style={{ background: STEP_COLORS[i] + '1A' }}>
                  <StepIcon i={i} color={STEP_COLORS[i]} />
                </div>
                <div className="text-base font-black lg:text-xl">{title}</div>
                <div className="text-[13px] font-bold leading-snug lg:text-[15px]" style={{ color: C.muted }}>
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* meet your guides */}
      <section id="guides" className="px-5 pb-10 lg:px-10 lg:pb-[72px]">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-4 lg:gap-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider lg:text-sm" style={{ color: C.orange }}>
              {L.castLabel}
            </span>
            <h2 className="m-0 mt-1 text-[22px] font-black leading-tight lg:text-[40px]">{L.castTitle}</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
            {L.cast.map(([name, role], i) => (
              <figure key={name} className="m-0 flex flex-col overflow-hidden rounded-[22px] border-2 bg-white" style={{ borderColor: C.line, borderBottomWidth: 5 }}>
                <div className="relative aspect-[4/4.4] overflow-hidden" style={{ background: ['#FFF4E6', '#E7F5FF', '#FFF9DB', '#F3F0FF', '#FFF0E6'][i] }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/lead/art/people/${(['amara', 'kwame', 'nadia', 'esther', 'tunde'] as const)[i]}.webp`}
                    alt={name}
                    className="absolute inset-x-0 bottom-0 h-[94%] w-full object-contain object-bottom"
                    loading="lazy"
                  />
                </div>
                <figcaption className="px-3.5 py-3 lg:px-4">
                  <div className="text-base font-black lg:text-lg">{name}</div>
                  <div className="text-[13px] font-bold leading-snug lg:text-sm" style={{ color: C.muted }}>
                    {role}
                  </div>
                </figcaption>
              </figure>
            ))}
            <figure className="m-0 flex flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed p-4 text-center sm:col-span-3 lg:hidden" style={{ borderColor: C.line }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/lead/art/zuri.webp" alt="Zuri" className="h-24 w-auto" loading="lazy" />
              <figcaption className="text-[13px] font-extrabold" style={{ color: C.muted }}>{L.zuriNote}</figcaption>
            </figure>
          </div>
          <p className="m-0 hidden items-center gap-3 text-base font-extrabold lg:flex" style={{ color: C.muted }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lead/art/zuri.webp" alt="Zuri" className="h-14 w-auto" loading="lazy" />
            {L.zuriNote}
          </p>
        </div>
      </section>

      {/* leaders' words */}
      <section id="words" className="px-5 pb-10 lg:px-10 lg:pb-[72px]">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-4 lg:gap-6">
          <div>
            <span className="text-xs font-black uppercase tracking-wider lg:text-sm" style={{ color: C.orange }}>
              {L.wordsLabel}
            </span>
            <h2 className="m-0 mt-1 text-[22px] font-black leading-tight lg:text-[40px]">{L.wordsTitle}</h2>
          </div>
          <div className="grid gap-3 lg:grid-cols-2 lg:gap-[18px]">
            {L.quotes.map(([q, who]) => (
              <figure key={who} className="m-0 flex flex-col gap-2 rounded-[20px] border-2 bg-white p-4 lg:gap-3 lg:rounded-3xl lg:p-6" style={{ borderColor: C.line, borderBottomWidth: 5 }}>
                <svg width="30" height="22" viewBox="0 0 34 26" aria-hidden>
                  <path d="M0 26 V14 Q0 2 12 0 L13 5 Q6 7 6 13 H13 V26Z M20 26 V14 Q20 2 32 0 L33 5 Q26 7 26 13 H33 V26Z" fill={C.orange} />
                </svg>
                <blockquote className="m-0 text-[17px] font-extrabold leading-snug lg:text-xl">{q}</blockquote>
                <figcaption className="text-sm font-black lg:text-[15px]">{who}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* proverb band */}
      <section className="px-5 pb-10 lg:px-10 lg:pb-[72px]">
        <div className="mx-auto flex max-w-[1160px] items-center gap-4 rounded-3xl p-5 text-white lg:gap-9 lg:rounded-[32px] lg:px-14 lg:py-12" style={{ background: C.green }}>
          <span className="shrink-0 lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lead/art/zuri.webp" alt="" className="h-16 w-[70px] object-contain" />
          </span>
          <span className="hidden shrink-0 lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lead/art/zuri.webp" alt="" className="h-[130px] w-[142px] object-contain" />
          </span>
          <div className="flex flex-col gap-1 lg:gap-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider lg:text-[13px]" style={{ color: C.gold }}>
              {L.bandLabel}
            </span>
            <p className="m-0 text-[17px] font-black leading-snug lg:text-[32px]">{L.band}</p>
            <span className="text-xs font-bold lg:text-base" style={{ color: '#D8E2DF' }}>
              {L.bandFrom}
            </span>
          </div>
        </div>
      </section>

      {/* final call */}
      <section className="bg-white px-5 py-10 lg:px-10 lg:py-[72px]">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-4 text-center">
          <span className="text-xs font-black uppercase tracking-wider lg:hidden" style={{ color: C.muted }}>
            {L.community}
          </span>
          <div className="flex flex-wrap justify-center gap-2 text-2xl leading-none lg:hidden">{NATIONS.map((n) => <span key={n}>{flag(n)}</span>)}</div>
          <span className="hidden lg:block">
            <Baobab size={88} />
          </span>
          <h2 className="m-0 text-[22px] font-black lg:text-[42px] lg:leading-tight">{L.finalV4}</h2>
          <p className="m-0 text-base font-bold lg:text-[19px]" style={{ color: C.muted }}>
            {L.forAllV4}
          </p>
          <div className="w-full lg:w-auto">
            <Cta big full />
          </div>
          <div className="mt-4 flex flex-col items-center gap-3">
            <span className="text-lg font-black">{L.anywhere}</span>
            <StoreButtons L={L} center />
            <span className="text-sm font-extrabold" style={{ color: C.muted }}>
              {L.webNow}
            </span>
          </div>
        </div>
      </section>

      <footer className="border-t-2 px-5 py-6 lg:px-10" style={{ borderColor: C.line }}>
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 text-sm font-bold" style={{ color: C.muted }}>
          <div className="flex items-center gap-2.5">
            <Baobab size={32} />
            <span>{L.by}</span>
          </div>
          <span className="flex flex-wrap items-center gap-4">
            <Link href="/lead/partners" className="underline underline-offset-4">
              {({ en: 'For organisations', fr: 'Pour les organisations', es: 'Para organizaciones' } as const)[lang]}
            </Link>
            <span>English · Français · Español</span>
          </span>
        </div>
      </footer>
    </main>
  );
}
