'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Baobab } from '@/components/lead/ui';
import type { Lang } from '@/lib/lead/i18n';
import { LANDING_V5, type V5Strings } from '@/lib/lead/landing-v5';
import { loadState, type LeadState } from '@/lib/lead/progress';

// V5 landing: white, airy, one idea per section, characters in motion.
// V4 is kept unchanged at /lead/welcome-v4 for comparison.
const C = { orange: '#F76707', button: '#F76707', edge: '#C2540A', ink: '#3C2A1E', muted: '#77665A', line: '#EFE6DD' };
const LANG_KEY = 'e2l-landing-lang';
const ART = '/lead/art';
const LANGS: Lang[] = ['en', 'fr', 'es'];
const LANG_LABEL: Record<Lang, string> = { en: 'English', fr: 'Français', es: 'Español' };

function guessLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'fr' || saved === 'es') return saved;
  } catch {}
  const nav = typeof navigator !== 'undefined' ? navigator.language.slice(0, 2) : 'en';
  return nav === 'fr' || nav === 'es' ? nav : 'en';
}

const CSS = `
@keyframes e2l-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-12px) } }
@keyframes e2l-flap { 0%,49.9% { opacity: 1 } 50%,100% { opacity: 0 } }
@keyframes e2l-flap2 { 0%,49.9% { opacity: 0 } 50%,100% { opacity: 1 } }
@keyframes e2l-blink { 0%,92% { opacity: 0 } 93%,97% { opacity: 1 } 98%,100% { opacity: 0 } }
@keyframes e2l-grow { 0% { opacity: 0; transform: scale(.94) } 4%,18% { opacity: 1; transform: scale(1) } 22%,100% { opacity: 0; transform: scale(1) } }
@keyframes e2l-pop { 0%,100% { transform: scale(1) } 50% { transform: scale(1.06) } }
.e2l-float { animation: e2l-float 3.4s ease-in-out infinite }
.e2l-reveal { opacity: 0; transform: translateY(28px); transition: opacity .7s ease, transform .7s ease }
.e2l-reveal.is-in { opacity: 1; transform: none }
@media (prefers-reduced-motion: reduce) {
  .e2l-float, .e2l-anim { animation: none !important }
  .e2l-reveal { opacity: 1; transform: none; transition: none }
  .e2l-tree-last { opacity: 1 !important }
}
`;

/** A character that gently floats. */
function Floater({ src, className, delay = 0, dur = 3.4 }: { src: string; className: string; delay?: number; dur?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      className={`e2l-float absolute select-none ${className}`}
      style={{ animationDelay: `${delay}s`, animationDuration: `${dur}s` }}
      draggable={false}
    />
  );
}

/** Zuri flapping her wings: two frames swapped. */
function FlyingZuri({ className }: { className: string }) {
  return (
    <div className={`e2l-float absolute ${className}`} style={{ animationDuration: '2.6s' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${ART}/zuri/zuri-fly.svg`} alt="" className="e2l-anim absolute inset-0 h-full w-full" style={{ animation: 'e2l-flap .5s steps(1) infinite' }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${ART}/zuri/zuri-fly-down.svg`} alt="" className="e2l-anim absolute inset-0 h-full w-full" style={{ animation: 'e2l-flap2 .5s steps(1) infinite' }} />
    </div>
  );
}

/** Zuri standing, blinking now and then. */
function BlinkingZuri({ pose, className }: { pose: string; className: string }) {
  return (
    <div className={`absolute ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${ART}/zuri/zuri-${pose}.svg`} alt="" className="absolute inset-0 h-full w-full" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${ART}/zuri/zuri-blink.svg`} alt="" className="e2l-anim absolute inset-0 h-full w-full" style={{ animation: 'e2l-blink 4s linear infinite', opacity: 0 }} />
    </div>
  );
}

function GrowingTree() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-[8%] rounded-full" style={{ background: '#FFF4E6' }} />
      {[0, 1, 2, 3, 4].map((i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={`${ART}/baobab-${i}.webp`}
          alt=""
          className={`e2l-anim absolute inset-0 h-full w-full ${i === 4 ? 'e2l-tree-last' : ''}`}
          style={{ animation: 'e2l-grow 10s ease-in-out infinite', animationDelay: `${i * 2}s`, opacity: 0 }}
        />
      ))}
    </div>
  );
}

function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('is-in');
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="e2l-reveal">
      {children}
    </div>
  );
}

function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="block w-full rounded-2xl px-6 py-4 text-center text-[17px] font-black uppercase tracking-wider text-white transition active:translate-y-[3px] active:shadow-none"
      style={{ background: C.button, boxShadow: `0 4px 0 ${C.edge}` }}
    >
      {children}
    </Link>
  );
}

function SecondaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="block w-full rounded-2xl border-2 bg-white px-6 py-[14px] text-center text-[16px] font-black uppercase tracking-wider transition active:translate-y-[3px] active:shadow-none"
      style={{ borderColor: C.line, color: C.orange, boxShadow: `0 4px 0 ${C.line}` }}
    >
      {children}
    </Link>
  );
}

function Section({ title, body, art, flip }: { title: string; body: string; art: ReactNode; flip?: boolean }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:gap-20 lg:py-28">
      <div className={flip ? 'lg:order-2' : ''}>
        <Reveal>
          <h2 className="m-0 text-[44px] font-black leading-[1.02] lg:text-[64px]" style={{ color: C.orange, letterSpacing: '-0.02em' }}>
            {title}
          </h2>
          <p className="mt-5 max-w-[520px] text-[19px] font-semibold leading-relaxed" style={{ color: C.muted }}>
            {body}
          </p>
        </Reveal>
      </div>
      <div className={flip ? 'lg:order-1' : ''}>
        <Reveal>{art}</Reveal>
      </div>
    </section>
  );
}

function Stores({ L }: { L: V5Strings }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {['Google Play', 'App Store'].map((s) => (
        <span key={s} aria-disabled="true" className="flex min-h-[52px] min-w-[170px] items-center gap-2.5 rounded-xl px-4 text-white" style={{ background: C.ink }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFF" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <rect x="6" y="2" width="12" height="20" rx="2.5" />
            <path d="M11 18h2" />
          </svg>
          <span className="flex flex-col leading-tight">
            <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">{L.soon}</span>
            <span className="text-[17px] font-black">{s}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Landing() {
  const [lang, setLang] = useState<Lang>('en');
  const [state, setState] = useState<LeadState | null>(null);
  useEffect(() => {
    setLang(guessLang());
    setState(loadState());
  }, []);
  const L = LANDING_V5[lang];
  const pick = (l: Lang) => {
    setLang(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {}
  };
  const started = !!state?.lang;

  return (
    <main className="min-h-screen bg-white" style={{ color: C.ink, fontFamily: 'Nunito, system-ui, sans-serif' }}>
      <style>{CSS}</style>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur" style={{ borderColor: C.line }}>
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-6">
          <Link href="/lead/welcome-v5" className="flex items-center gap-2.5 no-underline" style={{ color: C.orange }}>
            <Baobab size={40} />
            <span className="text-[24px] font-black tracking-tight">Lead in 21</span>
          </Link>
          <label className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wider" style={{ color: C.muted }}>
            <span className="hidden sm:inline">{L.siteLang}:</span>
            <select
              value={lang}
              onChange={(e) => pick(e.target.value as Lang)}
              className="cursor-pointer rounded-lg border-0 bg-transparent py-1 text-[13px] font-extrabold uppercase tracking-wider outline-none"
              style={{ color: C.muted }}
              aria-label={L.siteLang}
            >
              {LANGS.map((l) => (
                <option key={l} value={l}>
                  {LANG_LABEL[l]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid min-h-[calc(100vh-72px)] max-w-6xl items-center gap-6 px-6 py-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative mx-auto aspect-[1/0.9] w-full max-w-[560px]">
          <div className="absolute inset-[10%] rounded-full" style={{ background: '#FFF4E6' }} />
          <FlyingZuri className="left-[33%] top-[0%] w-[34%] aspect-[320/290]" />
          <Floater src={`${ART}/cast/amara-celebrate.svg`} className="left-[0%] top-[24%] w-[24%]" delay={0.3} />
          <Floater src={`${ART}/cast/tunde-listen.svg`} className="left-[20%] top-[44%] w-[22%]" delay={1.1} dur={3.8} />
          <Floater src={`${ART}/cast/nadia-celebrate.svg`} className="left-[40%] top-[38%] w-[24%]" delay={0.7} dur={3.1} />
          <Floater src={`${ART}/cast/kwame-point.svg`} className="right-[0%] top-[18%] w-[24%]" delay={1.6} dur={3.6} />
          <Floater src={`${ART}/cast/esther-celebrate.svg`} className="right-[10%] top-[46%] w-[22%]" delay={0.9} dur={4} />
        </div>
        <div className="mx-auto w-full max-w-[460px] text-center">
          <h1 className="m-0 text-[40px] font-black leading-[1.1] lg:text-[52px]" style={{ letterSpacing: '-0.02em' }}>
            {L.hero}
          </h1>
          <p className="mx-auto mt-4 max-w-[400px] text-[19px] font-bold leading-snug" style={{ color: C.muted }}>
            {L.heroSub}
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <PrimaryButton href="/lead">{L.start}</PrimaryButton>
            {!started && <SecondaryButton href="/auth?redirect=/lead">{L.haveAccount}</SecondaryButton>}
          </div>
        </div>
      </section>

      {/* Language strip */}
      <div className="border-y" style={{ borderColor: C.line }}>
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-x-2 px-3 py-4 sm:gap-x-10 sm:py-5">
          {LANGS.map((l) => (
            <button
              key={l}
              onClick={() => pick(l)}
              className="flex items-center gap-2 rounded-xl px-2 py-2 text-[13px] font-black uppercase tracking-wider transition hover:bg-[#FFF4E6] sm:gap-3 sm:px-3 sm:text-[17px]"
              style={{ color: l === lang ? C.orange : C.muted }}
            >
              <span className="grid h-8 w-9 place-items-center rounded-lg text-[12px] text-white sm:h-9 sm:w-11 sm:text-[13px]" style={{ background: l === 'en' ? '#228BE6' : l === 'fr' ? '#7048E8' : '#12B886' }}>
                {l.toUpperCase()}
              </span>
              {LANG_LABEL[l]}
            </button>
          ))}
        </div>
      </div>

      <Section
        title={L.s1Title}
        body={L.s1Body}
        art={
          <div className="relative mx-auto aspect-square w-full max-w-[440px]">
            <div className="absolute inset-[8%] rounded-[48px]" style={{ background: '#E6FCF5' }} />
            <Floater src={`${ART}/cast/kwame-speak.svg`} className="left-[10%] top-[12%] w-[42%]" />
            <BlinkingZuri pose="talk" className="right-[6%] top-[38%] w-[44%] aspect-[320/290]" />
          </div>
        }
      />
      <Section
        flip
        title={L.s2Title}
        body={L.s2Body}
        art={
          <div className="relative mx-auto aspect-square w-full max-w-[440px]">
            <div className="absolute inset-[8%] rounded-[48px]" style={{ background: '#F3F0FF' }} />
            <Floater src={`${ART}/cast/nadia-think.svg`} className="left-[8%] top-[16%] w-[40%]" dur={4} />
            <Floater src={`${ART}/cast/amara-speak.svg`} className="right-[6%] top-[20%] w-[40%]" delay={1.2} dur={3.6} />
            <div className="e2l-anim absolute left-[40%] top-[6%] grid h-16 w-16 place-items-center rounded-full bg-white text-3xl font-black shadow-md" style={{ color: C.orange, animation: 'e2l-pop 2.4s ease-in-out infinite' }}>
              ?
            </div>
          </div>
        }
      />
      <Section title={L.s3Title} body={L.s3Body} art={<GrowingTree />} />
      <Section
        flip
        title={L.s4Title}
        body={L.s4Body}
        art={
          <div className="relative mx-auto aspect-[1/0.85] w-full max-w-[500px]">
            <div className="absolute inset-x-[4%] inset-y-[10%] rounded-[48px]" style={{ background: '#FFF4E6' }} />
            <Floater src={`${ART}/cast/amara-celebrate.svg`} className="left-[4%] top-[14%] w-[24%]" />
            <Floater src={`${ART}/cast/kwame-celebrate.svg`} className="left-[26%] top-[22%] w-[24%]" delay={0.5} />
            <Floater src={`${ART}/cast/esther-celebrate.svg`} className="left-[49%] top-[14%] w-[24%]" delay={1} />
            <Floater src={`${ART}/cast/tunde-celebrate.svg`} className="right-[4%] top-[22%] w-[23%]" delay={1.5} />
          </div>
        }
      />

      {/* Final call */}
      <section className="px-6 pb-20 pt-10 text-center">
        <Reveal>
          <div className="relative mx-auto mb-4 h-[150px] w-[166px]">
            <BlinkingZuri pose="happy" className="inset-0" />
          </div>
          <h2 className="m-0 text-[40px] font-black leading-tight lg:text-[52px]" style={{ color: C.orange, letterSpacing: '-0.02em' }}>
            {L.finalTitle}
          </h2>
          <div className="mx-auto mt-8 max-w-[360px]">
            <PrimaryButton href="/lead">{L.start}</PrimaryButton>
          </div>
          <div className="mt-8">
            <Stores L={L} />
          </div>
        </Reveal>
      </section>

      <footer className="px-6 py-8 text-center text-[14px] font-bold" style={{ background: C.orange, color: '#FFF' }}>
        {L.footer}
      </footer>
    </main>
  );
}
