'use client';

import Link from 'next/link';
import RemindCard from '@/components/lead/RemindCard';
import { AnswerBanner } from '@/components/lead/Feedback';
import HolidayBanner from '@/components/lead/HolidayBanner';
import { useEffect, useState } from 'react';
import Onboarding from '@/components/lead/Onboarding';
import { Baobab, Button, Card, GOLD, GrowingBaobab, PATH_COLORS, Rich, WeaverBird, shade } from '@/components/lead/ui';
import { art, LAND_NAMES } from '@/lib/lead/art';
import { ta } from '@/lib/lead/i18n-app';
import { trackEvent } from '@/lib/lead/track';
import { prefetchForOffline } from '@/components/lead/Offline';
import { audioSrc } from '@/lib/lead/audio';
import { playZuri } from '@/lib/lead/voice';
import { loadPath, type Lesson } from '@/lib/lead/content';
import { streakLabel, LANGS, flag, t, type Lang } from '@/lib/lead/i18n';
import {
  ACTED_XP,
  baobabStage,
  checkInDay,
  currentDay,
  localDate,
  saveDayToAccount,
  dayStatus,
  loadState,
  saveState,
  streak,
  syncWithAccount,
  totalXp,
  type LeadState,
  bonusDay,
} from '@/lib/lead/progress';

export default function LeadHome() {
  const [state, setState] = useState<LeadState | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [preview, setPreview] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [hint, setHint] = useState<{ d: number; text: string } | null>(null);

  useEffect(() => {
    const s = loadState();
    setState(s);
    const p = new URLSearchParams(window.location.search).get('preview') === '1';
    if (p) sessionStorage.setItem('e2l-preview', '1');
    setPreview(p || sessionStorage.getItem('e2l-preview') === '1');
    syncWithAccount(s).then(({ state: merged, signedIn }) => {
      setSignedIn(signedIn);
      if (signedIn) setState(merged);
    });
  }, []);

  useEffect(() => {
    if (!state?.lang) return;
    const lang = state.lang;
    Promise.all([1, 2, 3].map((p) => loadPath(p, lang))).then((all) => setLessons(all.flat()));
    // Save today's and the next lesson's audio and pictures, so they work without data later.
    const d = currentDay(state);
    prefetchForOffline([audioSrc(d, lang), audioSrc(Math.min(21, d + 1), lang), art.land(Math.ceil(d / 7)), art.action, art.reflection, art.proverb]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.lang]);

  if (!state) return null;

  if (!state.lang) {
    return (
      <Onboarding
        onDone={({ lang, country, name }) => {
          const next = { ...state, lang, country, name };
          saveState(next);
          setState(next);
          syncWithAccount(next);
          trackEvent('onboard', { lang, country });
          try {
            const j = localStorage.getItem('e2l-join');
            if (j) {
              localStorage.removeItem('e2l-join');
              window.location.href = `/lead/circle?join=${j}`;
            }
          } catch {}
          playZuri('welcome', lang);
        }}
      />
    );
  }

  const s = t(state.lang);
  const day = currentDay(state);
  const today = lessons.find((l) => l.day === day);
  const todayStatus = dayStatus(state, day, preview);
  const bonus = bonusDay(state);
  const allDone = Object.keys(state.done).length >= 21;
  const pathIdx = Math.ceil(day / 7) - 1;

  const checkDay = checkInDay(state);
  const checkLesson = checkDay ? lessons.find((l) => l.day === checkDay) : undefined;

  const answerCheckIn = (did: boolean) => {
    if (!checkDay) return;
    const r = state.done[checkDay];
    const rec = did ? { ...r, acted: new Date().toISOString() } : { ...r, nudged: localDate() };
    const next = { ...state, done: { ...state.done, [checkDay]: rec } };
    saveState(next);
    setState(next);
    if (did) {
      setThanks(true);
      saveDayToAccount(checkDay, rec);
    }
  };

  const setLang = (lang: Lang) => {
    const next = { ...state, lang };
    saveState(next);
    setState(next);
    syncWithAccount(next);
  };

  return (
    <main className="px-5 pb-16 pt-5">
      <style>{`@keyframes lead-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.lead-bob{animation:lead-bob 3.2s ease-in-out infinite}@keyframes lead-bubble{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-5px)}}.lead-bubble{animation:lead-bubble 1.6s ease-in-out infinite}@keyframes lead-pulse{0%{box-shadow:0 6px 0 rgba(0,0,0,.18),0 0 0 0 rgba(247,103,7,.35)}100%{box-shadow:0 6px 0 rgba(0,0,0,.18),0 0 0 16px rgba(247,103,7,0)}}.lead-pulse{animation:lead-pulse 1.8s ease-out infinite}@media (prefers-reduced-motion:reduce){.lead-bob,.lead-bubble,.lead-pulse{animation:none}}`}</style>
      {/* Top bar: who, streak, XP */}
      <header className="mb-6 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Baobab size={34} />
          <span className="truncate text-[15px] font-extrabold" title={state.name}>
            {state.country ? flag(state.country) : ''} {(state.name || '').split(' ')[0]}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Link href="/lead/journey" className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-[0_2px_0_#EFE6DD]" title={`${s.yourBaobab} · ${s.stages[baobabStage(state)]}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.baobab(Math.max(1, baobabStage(state)))} alt="" className="h-6 w-6" />
            <span className="text-sm font-extrabold text-[#2F9E44]">{Object.keys(state.done).length}/21</span>
          </Link>
          <Stat icon="🔥" value={streak(state)} label={streakLabel(state.lang!, streak(state))} color="#F97316" />
          <Stat icon="⭐" value={totalXp(state)} label={s.xp} color={GOLD} />
        </div>
      </header>
      <HolidayBanner lang={state.lang} />
      {signedIn === true && <AnswerBanner lang={state.lang} />}
      {Object.keys(state.done).length > 0 && (
        <Link
          href="/lead/journey"
          className="mb-5 flex items-center gap-3 rounded-2xl border-2 border-[#EFE6DD] bg-white px-4 py-3 font-extrabold shadow-[0_3px_0_#EFE6DD]"
        >
          <span className="text-xl" aria-hidden>📖</span>
          <span className="flex-1">{ta(state.lang!).journey}</span>
          <span className="text-sm font-black text-[#8A7B70]">{ta(state.lang!).journeyOf(Object.keys(state.done).length)} ›</span>
        </Link>
      )}

      {/* Yesterday's action: did you do it? */}
      {checkDay && checkLesson && (
        <section className="mb-4 rounded-3xl border-2 border-[#F1E6DC] bg-white p-4">
          <div className="flex items-start gap-3">
            <span className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art.zuri('think')} alt="" className="h-[52px] w-[58px] object-contain" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#8A7B70]">{s.checkinQ(checkDay)}</p>
              <p className="mt-1 text-[15px] font-bold leading-snug">
                <Rich text={checkLesson.action} />
              </p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => answerCheckIn(true)}
              className="flex-1 rounded-2xl px-4 py-3 text-base font-extrabold text-white"
              style={{ background: '#12B886', boxShadow: '0 4px 0 #0B7A5E' }}
            >
              {s.didItYes} · +{ACTED_XP} XP
            </button>
            <button
              onClick={() => answerCheckIn(false)}
              className="rounded-2xl border-2 border-[#F1E6DC] px-4 py-3 text-base font-extrabold text-[#8A7B70]"
            >
              {s.notYet}
            </button>
          </div>
        </section>
      )}
      {thanks && (
        <p className="mb-4 rounded-2xl bg-[#E6FCF5] px-4 py-3 text-sm font-extrabold text-[#0B7A5E]">{s.actedThanks}</p>
      )}

      {/* Already done today */}
      {todayStatus === 'tomorrow' && !allDone && bonus && (
        <section className="mb-4 rounded-3xl border-2 border-[#B2F2BB] bg-[#EBFBEE] p-4">
          <p className="font-extrabold leading-snug text-[#2B8A3E]">{s.bonusAsk}</p>
          <button
            type="button"
            onClick={() => {
              const r = state.done[bonus];
              const rec = { ...r, acted: new Date().toISOString() };
              const next = { ...state, done: { ...state.done, [bonus]: rec } };
              saveState(next);
              setState(next);
              saveDayToAccount(bonus, rec);
            }}
            className="mt-3 w-full rounded-2xl bg-[#2F9E44] px-4 py-3 font-black text-white shadow-[0_4px_0_#237032]"
          >
            {s.bonusBtn}
          </button>
        </section>
      )}
      {todayStatus === 'tomorrow' && !allDone && (
        <section className="mb-6 rounded-3xl border-2 border-[#FFD8B5] bg-[#FFF8F0] p-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.zuri()} alt="" className="h-14 w-14 shrink-0 object-contain" />
            <div>
              <p className="font-extrabold leading-snug text-[#2D1B0E]">{s.waitTitle}</p>
              <p className="text-sm font-bold text-[#8A7B70]">{s.waitBody}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href="/lead/leaders" className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#F76707] px-3 text-center text-sm font-black text-white shadow-[0_3px_0_#C2540A]">
              <span aria-hidden>▶</span> {s.waitWatch}
            </Link>
            <Link href="/lead/journey" className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-2 border-[#EFE6DD] bg-white px-3 text-center text-sm font-black text-[#6B5A4E]">
              <span aria-hidden>📖</span> {s.waitReview}
            </Link>
          </div>
        </section>
      )}

      {/* The three paths, as one winding road */}
      {[0, 1, 2].map((p) => {
        const color = PATH_COLORS[p];
        const days = Array.from({ length: 7 }, (_, i) => p * 7 + i + 1);
        const pathDone = days.every((d) => state.done[d]);
        const mascot = [
          { src: '/lead/art/zuri.webp', side: 'left' },
          { src: '/lead/art/people/kwame.webp', side: 'left' },
          { src: '/lead/art/people/tunde.webp', side: 'left' },
        ][p];
        return (
          <section key={p} className="mb-10">
            <div
              className="flex items-center justify-between gap-3 rounded-2xl px-5 py-4 text-white"
              style={{ background: color, boxShadow: `0 4px 0 ${shade(color)}` }}
            >
              <div className="min-w-0">
                <div className="text-[12px] font-extrabold uppercase tracking-wider opacity-85">
                  {s.day} {p * 7 + 1}–{p * 7 + 7} · {LAND_NAMES[state.lang ?? 'en'][p]}
                </div>
                <div className="text-xl font-extrabold leading-tight">{s.paths[p]}</div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art.land(p + 1)} alt="" className="h-14 w-20 shrink-0 rounded-xl border-2 border-white/60 object-cover" loading="lazy" />
            </div>

            <div className="relative mt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mascot.src}
                alt=""
                className="lead-bob pointer-events-none absolute left-1 top-24 w-[104px]"
                loading="lazy"
              />
              <ol className="flex flex-col items-center gap-5">
                {days.map((d, i) => {
                  const st = dayStatus(state, d, preview);
                  const open = st === 'open' || st === 'done';
                  const isToday = d === day && st === 'open';
                  const off = [0, 52, 78, 52, 0, -52, -78][i];
                  const lesson = lessons.find((l) => l.day === d);
                  const bg = st === 'done' ? color : isToday ? color : open ? color : '#E5E0DA';
                  const node = (
                    <span
                      className={`relative flex h-[68px] w-[72px] items-center justify-center rounded-full ${isToday ? 'lead-pulse' : ''}`}
                      style={{ background: bg, boxShadow: `0 6px 0 ${open ? shade(color) : '#C9C2BA'}` }}
                      title={`${s.day} ${d} · ${lesson?.title ?? ''}`}
                    >
                      {st === 'done' ? (
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                      ) : open ? (
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" aria-hidden><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" /></svg>
                      ) : (
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="#AFA69C" aria-hidden><path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z" /></svg>
                      )}
                    </span>
                  );
                  return (
                    <li key={d} className={`relative ${isToday ? 'mt-9' : ''} ${hint?.d === d ? 'z-30' : ''}`} style={{ transform: `translateX(${off}px)` }}>
                      {isToday && (
                        <span
                          className="lead-bubble absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 bg-white px-3 py-1.5 text-sm font-extrabold uppercase tracking-wider"
                          style={{ borderColor: '#EFE6DD', color }}
                        >
                          {s.startLesson}
                          <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 bg-white" style={{ borderColor: '#EFE6DD' }} />
                        </span>
                      )}
                      {open ? (
                        <Link href={`/lead/day/${d}`} aria-label={`${s.day} ${d}: ${lesson?.title ?? ''}`}>
                          {node}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          aria-label={`${s.day} ${d}: ${st === 'tomorrow' ? s.tomorrow : s.lockedFirst(d - 1)}`}
                          onClick={() => {
                            setHint({ d, text: st === 'tomorrow' ? s.tomorrow : s.lockedFirst(d - 1) });
                            window.setTimeout(() => setHint((h) => (h?.d === d ? null : h)), 2800);
                          }}
                        >
                          {node}
                        </button>
                      )}
                      {hint?.d === d && (
                        <span
                          role="status"
                          className="absolute left-1/2 top-full z-20 mt-3 w-56 -translate-x-1/2 rounded-2xl bg-[#2D1B0E] px-4 py-3 text-center text-sm font-extrabold leading-snug text-white shadow-lg"
                        >
                          {`${s.day} ${d} · ${lesson?.title ?? ''}`}
                          <span className="mt-1 block font-bold text-[#FFE8A3]">{hint.text}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
                <li className="mt-1">
                  <span
                    className="flex h-[64px] w-[64px] items-center justify-center rounded-2xl"
                    style={{ background: pathDone ? '#FCC419' : '#F1ECE6', boxShadow: `0 5px 0 ${pathDone ? '#D9A400' : '#DDD5CC'}` }}
                    title={s.badges[p]}
                  >
                    <svg width="30" height="30" viewBox="0 0 24 24" fill={pathDone ? '#fff' : '#BDB3A8'} aria-hidden><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3zm0 4H6v1a2 2 0 0 0 1 1.7zm10 0v2.7A2 2 0 0 0 18 8V7z" /></svg>
                  </span>
                </li>
              </ol>
              <p className="mt-3 text-center text-[13px] font-extrabold uppercase tracking-wider text-[#A89A8E]">{s.badges[p]}</p>
            </div>
          </section>
        );
      })}

      {signedIn === true && Object.keys(state.done).length > 0 && <RemindCard lang={state.lang} className="mb-4" />}

      {/* Save progress (only when not signed in) */}
      {signedIn === false && (
        <Link
          href="/lead/signin"
          className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-[#EFE6DD] bg-white px-4 py-3"
          style={{ boxShadow: '0 4px 0 #EFE6DD' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.zuri()} alt="" className="h-12 w-[52px] object-contain" />
          <span className="flex-1 text-[15px] font-extrabold leading-snug">{ta(state.lang).saveTitle}</span>
          <span className="text-xl font-black text-[#F76707]">›</span>
        </Link>
      )}
    </main>
  );
}

function Stat({ icon, value, label, color }: { icon: string; value: number; label: string; color: string }) {
  return (
    <div className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-[0_2px_0_#F1E6DC]" title={label}>
      <span aria-hidden>{icon}</span>
      <span className="text-sm font-extrabold" style={{ color }}>
        {value}
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
