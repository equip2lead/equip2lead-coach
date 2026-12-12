'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Onboarding from '@/components/lead/Onboarding';
import { Baobab, Button, Card, GOLD, GrowingBaobab, PATH_COLORS, Rich, WeaverBird, shade } from '@/components/lead/ui';
import { art, LAND_NAMES } from '@/lib/lead/art';
import { loadPath, type Lesson } from '@/lib/lead/content';
import { LANGS, flag, t, type Lang } from '@/lib/lead/i18n';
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
} from '@/lib/lead/progress';

export default function LeadHome() {
  const [state, setState] = useState<LeadState | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [preview, setPreview] = useState(false);
  const [thanks, setThanks] = useState(false);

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
        }}
      />
    );
  }

  const s = t(state.lang);
  const day = currentDay(state);
  const today = lessons.find((l) => l.day === day);
  const todayStatus = dayStatus(state, day, preview);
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
    <main className="px-5 pb-16 pt-6">
      {/* Top bar: who, streak, XP */}
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Baobab size={36} />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-[#8A7B70]">
              {state.country ? flag(state.country) : ''} {state.name || s.appName}
            </div>
            <div className="text-base font-extrabold">{s.appName}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Stat icon="🔥" value={streak(state)} label={s.streak} color="#F97316" />
          <Stat icon="⭐" value={totalXp(state)} label={s.xp} color={GOLD} />
        </div>
      </header>

      {/* Yesterday's action: did you do it? */}
      {checkDay && checkLesson && (
        <section className="mb-4 rounded-3xl border-2 border-[#F1E6DC] bg-white p-4">
          <div className="flex items-start gap-3">
            <span className="shrink-0">
              <WeaverBird size={52} />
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

      {/* Your baobab */}
      <section className="mb-4 flex items-center gap-3 rounded-3xl bg-[#FFE8CC] px-4 py-3">
        <GrowingBaobab stage={baobabStage(state)} size={96} />
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0B7A5E]">
            {s.yourBaobab} · {s.stages[baobabStage(state)]}
          </div>
          <div className="text-lg font-extrabold leading-tight">
            {Object.keys(state.done).length} / 21
          </div>
          <p className="mt-0.5 text-[13px] font-bold leading-snug text-[#6B5A4E]">{s.baobabNote}</p>
        </div>
      </section>

      {/* Today's lesson */}
      <section
        className="relative mb-8 overflow-hidden rounded-3xl p-6 text-white"
        style={{ background: PATH_COLORS[pathIdx], boxShadow: `0 5px 0 ${shade(PATH_COLORS[pathIdx])}` }}
      >
        <div className="pointer-events-none absolute -right-6 -top-6 opacity-20">
          <Baobab size={140} ring="#fff" crown="#fff" trunk="#fff" />
        </div>
        <div className="text-sm font-bold uppercase tracking-wider opacity-90">
          {allDone ? s.allDays : `${s.today} · ${s.day} ${day} ${s.of} 21`}
        </div>
        <div className="mt-1 text-sm font-semibold opacity-90">{s.paths[pathIdx]}</div>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight">{today?.title ?? '…'}</h1>
        <div className="mt-5">
          {todayStatus === 'tomorrow' ? (
            <p className="rounded-2xl bg-white/20 p-4 text-sm font-semibold">{s.tomorrow}</p>
          ) : (
            <Link
              href={`/lead/day/${day}`}
              className="block w-full rounded-2xl bg-white px-5 py-4 text-center text-base font-extrabold"
              style={{ color: PATH_COLORS[pathIdx], boxShadow: '0 4px 0 rgba(0,0,0,0.15)' }}
            >
              {state.done[day] ? s.review : s.startLesson}
            </Link>
          )}
        </div>
      </section>

      {/* The three paths */}
      {[0, 1, 2].map((p) => (
        <section key={p} className="mb-8">
          <div className="relative mb-3 overflow-hidden rounded-3xl" style={{ borderBottom: `5px solid ${PATH_COLORS[p]}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.land(p + 1)} alt="" className="aspect-[740/300] w-full object-cover object-bottom" loading="lazy" />
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-2xl bg-white/90 px-3 py-1.5">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-extrabold text-white"
                style={{ background: PATH_COLORS[p] }}
              >
                {p + 1}
              </span>
              <span className="leading-tight">
                <span className="block text-[15px] font-extrabold">{s.paths[p]}</span>
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6B5A4E]">{LAND_NAMES[state.lang ?? "en"][p]}</span>
              </span>
            </div>
          </div>
          <ol className="space-y-2">
            {Array.from({ length: 7 }, (_, i) => p * 7 + i + 1).map((d) => {
              const st = dayStatus(state, d, preview);
              const lesson = lessons.find((l) => l.day === d);
              const color = PATH_COLORS[p];
              const open = st === 'open' || st === 'done';
              const inner = (
                <div
                  className={`flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 ${
                    open ? '' : 'opacity-50'
                  }`}
                  style={{ borderColor: st === 'open' ? color : '#F1E6DC' }}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold"
                    style={
                      st === 'done'
                        ? { background: color, color: '#fff' }
                        : { background: st === 'open' ? '#FFF1E6' : '#F5EFE9', color }
                    }
                  >
                    {st === 'done' ? '✓' : open ? d : '🔒'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold uppercase tracking-wide text-[#8A7B70]">
                      {s.day} {d}
                    </span>
                    <span className="block truncate font-bold">{lesson?.title ?? ''}</span>
                  </span>
                </div>
              );
              return (
                <li key={d}>
                  {open ? <Link href={`/lead/day/${d}`}>{inner}</Link> : inner}
                </li>
              );
            })}
          </ol>
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/60 px-4 py-2 text-sm font-bold text-[#8A7B70]">
            <span>🏅</span>
            <span>{s.badges[p]}</span>
            {[1, 2, 3, 4, 5, 6, 7].every((i) => state.done[p * 7 + i]) && <span className="ml-auto">✓</span>}
          </div>
        </section>
      ))}

      {/* Account and language */}
      <Card className="mb-4">
        {signedIn ? (
          <p className="text-sm font-semibold text-[#0E9F8E]">✓ {s.signedIn}</p>
        ) : (
          <Link href="/auth?redirect=/lead" className="block text-sm font-bold text-[#F97316]">
            {s.saveProgress} →
          </Link>
        )}
      </Card>
      <div className="flex items-center justify-center gap-2 text-sm">
        <span className="font-semibold text-[#8A7B70]">{s.changeLang}:</span>
        {LANGS.map((l) => (
          <button
            key={l.code}
            onClick={() => setLang(l.code)}
            className={`rounded-full px-3 py-1 font-bold ${
              state.lang === l.code ? 'bg-[#F97316] text-white' : 'bg-white text-[#2B211C]'
            }`}
          >
            {l.code.toUpperCase()}
          </button>
        ))}
      </div>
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
