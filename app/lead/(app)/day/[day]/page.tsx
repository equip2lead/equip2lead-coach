'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { trackEvent } from '@/lib/lead/track';
import { playZuri } from '@/lib/lead/voice';
import { makeShareCard, shareOrDownload } from '@/lib/lead/shareCard';
import { audioSrc } from '@/lib/lead/audio';
import { art } from '@/lib/lead/art';
import LessonFlow, { type LessonResult } from '@/components/lead/LessonFlow';
import { Baobab, Button, GOLD, PATH_COLORS } from '@/components/lead/ui';
import { fillAnswers, loadPath, pathOf, type Lesson } from '@/lib/lead/content';
import { t } from '@/lib/lead/i18n';
import { baobabStage, dayStatus, loadState, saveDayToAccount, saveState, streak, type LeadState } from '@/lib/lead/progress';
import { ta } from '@/lib/lead/i18n-app';
import { createClient } from '@/lib/supabase/client';
import { streakLabel } from '@/lib/lead/i18n';
import { fillOptions } from '@/lib/lead/fillOptions';
import RemindCard from '@/components/lead/RemindCard';
import { LessonRating } from '@/components/lead/Feedback';

export default function DayPage({ params }: { params: { day: string } }) {
  const day = Number(params.day);
  const [state, setState] = useState<LeadState | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [distractors, setDistractors] = useState<string[]>([]);
  const [result, setResult] = useState<LessonResult | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<false | 'locked' | 'tomorrow'>(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    const s = loadState();
    if (!s.lang) {
      window.location.replace('/lead');
      return;
    }
    if (new URLSearchParams(window.location.search).get('preview') === '1') sessionStorage.setItem('e2l-preview', '1');
    const preview = sessionStorage.getItem('e2l-preview') === '1';
    setPreview(preview);
    const st = dayStatus(s, day, preview);
    if (!(day >= 1 && day <= 21) || st === 'locked' || st === 'tomorrow') {
      setBlocked(st === 'tomorrow' ? 'tomorrow' : 'locked');
    } else {
      trackEvent('day_start', { day, lang: s.lang, country: s.country });
    }
    setState(s);
    createClient()
      .auth.getSession()
      .then(({ data }) => setSignedIn(!!data.session))
      .catch(() => setSignedIn(false));
    loadPath(pathOf(day), s.lang).then((lessons) => {
      setLesson(lessons.find((l) => l.day === day) ?? null);
      const own = fillOptions(s.lang!, day);
      setDistractors(own.length ? own : fillAnswers(lessons));
    });
  }, [day]);

  if (!state || !state.lang) return null;
  const s = t(state.lang);
  const color = PATH_COLORS[pathOf(day) - 1] ?? PATH_COLORS[0];

  if (blocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <Baobab size={72} />
        <p className="mt-6 text-lg font-bold">{blocked === 'tomorrow' ? s.tomorrow : s.lockedFirst(Math.max(1, Math.min(21, day) - 1))}</p>
        <div className="mt-8 w-full">
          <Link href="/lead" className="block rounded-2xl bg-[#F97316] px-5 py-4 font-extrabold text-white">
            {s.backHome}
          </Link>
        </div>
      </div>
    );
  }

  // Day 1 is free to try; from Day 2 a free account is needed (progress saved, reminders possible).
  if (day >= 2 && !preview && !result) {
    if (signedIn === null) return null;
    if (signedIn === false) {
      const a = ta(state.lang);
      return (
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.zuri()} alt="" className="h-28 w-[120px] object-contain" />
          <h1 className="mt-5 text-[26px] font-black leading-tight" style={{ color }}>
            {a.gateTitle(day)}
          </h1>
          <p className="mt-3 text-[16px] font-semibold leading-snug text-[#6B5A4E]">{a.gateBody}</p>
          <div className="mt-8 w-full space-y-3">
            <a
              href={`/lead/signin?next=${encodeURIComponent(`/lead/day/${day}`)}`}
              className="block w-full rounded-2xl px-5 py-4 font-extrabold text-white"
              style={{ background: '#F76707', boxShadow: '0 4px 0 #C2540A' }}
            >
              {a.gateBtn}
            </a>
            <a
              href={`/lead/signin?mode=signin&next=${encodeURIComponent(`/lead/day/${day}`)}`}
              className="block w-full py-2 text-[15px] font-extrabold text-[#F76707] underline underline-offset-4"
            >
              {a.haveAccount}
            </a>
            <Link href="/lead" className="block w-full py-2 text-[15px] font-extrabold text-[#8A7B70]">
              {s.backHome}
            </Link>
          </div>
        </div>
      );
    }
  }

  if (!lesson) return null;

  if (result) {
    const endOfPath = day % 7 === 0;
    const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/` : '';
    const invite = `https://wa.me/?text=${encodeURIComponent(`${s.inviteText} ${shareUrl}`)}`;
    const wa = `https://wa.me/?text=${encodeURIComponent(`${s.shareText(day)} ${shareUrl}`)}`;
    return (
      <div className="flex min-h-screen flex-col items-center px-6 pb-8 pt-16 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art.complete(baobabStage(state))} alt="" className="-mt-8 w-full max-w-sm rounded-3xl" />
        <h1 className="mt-4 text-3xl font-extrabold" style={{ color }}>
          {endOfPath ? s.pathComplete : s.dayComplete}
        </h1>
        {endOfPath && <p className="mt-2 text-xl font-bold">{s.badges[pathOf(day) - 1]}</p>}
        <div className="mt-8 grid w-full grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white p-5 shadow-[0_3px_0_#F1E6DC]">
            <div className="text-3xl font-extrabold" style={{ color: GOLD }}>
              +{result.xp}
            </div>
            <div className="text-sm font-bold text-[#8A7B70]">{s.xp}</div>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-[0_3px_0_#F1E6DC]">
            <div className="text-3xl font-extrabold text-[#F97316]">🔥 {streak(state)}</div>
            <div className="text-sm font-bold text-[#8A7B70]">{streakLabel(state.lang!, streak(state))}</div>
          </div>
        </div>
        <div className="mt-auto w-full space-y-3 pt-10">
          {signedIn === false && (
            <div className="rounded-3xl border-2 border-[#FFE1C7] bg-[#FFF7EF] p-4 text-left">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.zuri()} alt="" className="h-14 w-[60px] shrink-0 object-contain" />
                <div>
                  <p className="text-[17px] font-black leading-tight">{ta(state.lang).saveTitle}</p>
                  <p className="mt-1 text-[14px] font-semibold leading-snug text-[#6B5A4E]">{ta(state.lang).nextNeedsAccount}</p>
                </div>
              </div>
              <a
                href="/lead/signin?next=/lead"
                className="mt-3 block w-full rounded-2xl px-5 py-4 text-center font-extrabold text-white"
                style={{ background: '#F76707', boxShadow: '0 4px 0 #C2540A' }}
              >
                {ta(state.lang).gateBtn}
              </a>
            </div>
          )}
          <LessonRating lang={state.lang} day={day} />
          {signedIn === true && <RemindCard lang={state.lang} />}
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-2xl bg-[#25D366] px-5 py-4 font-extrabold text-white shadow-[0_4px_0_#1DA851]"
          >
            {s.share}
          </a>
          <button
            type="button"
            disabled={sharing}
            onClick={async () => {
              setSharing(true);
              setShareMsg(null);
              const blob = await makeShareCard({
                lang: state.lang!,
                day,
                daysDone: Object.keys(state.done).length,
                streak: streak(state),
                name: (state.name || '').split(' ')[0],
                stage: baobabStage(state),
                color,
              }).catch(() => null);
              setSharing(false);
              if (!blob) return;
              const r = await shareOrDownload(blob, `lead-in-21-day-${day}.png`, `${s.shareText(day)} ${shareUrl}`);
              if (r === 'downloaded') setShareMsg(s.shareMade);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#EFE6DD] bg-white px-5 py-4 font-extrabold text-[#2D1B0E] shadow-[0_4px_0_#EFE6DD] disabled:opacity-60"
          >
            <span aria-hidden>🖼️</span> {sharing ? '…' : s.shareImage}
          </button>
          {shareMsg && <p className="text-sm font-extrabold text-[#0B7A5E]">{shareMsg}</p>}
          <a
            href={signedIn ? '/lead/circle' : invite}
            target={signedIn ? undefined : '_blank'}
            rel="noopener noreferrer"
            className="block w-full py-2 text-center text-[15px] font-extrabold text-[#F76707] underline underline-offset-4"
          >
            👥 {s.invite}
          </a>
          <Button variant="outline" onClick={() => (window.location.href = '/lead')}>
            {s.backHome}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <LessonFlow
      lesson={lesson}
      s={s}
      distractors={distractors}
      audio={audioSrc(day, state.lang)}
      lang={state.lang}
      onFinish={(r) => {
        const already = state.done[day];
        const record = {
          at: already?.at ?? new Date().toISOString(),
          xp: already ? already.xp : r.xp,
          note: r.note || already?.note,
          reflection: r.reflection || already?.reflection,
        };
        const next = { ...state, done: { ...state.done, [day]: record } };
        saveState(next);
        setState(next);
        saveDayToAccount(day, record);
        if (!already) trackEvent('day_done', { day, lang: state.lang, country: state.country });
        setResult({ ...r, xp: already ? 0 : r.xp });
        const st = streak(next);
        playZuri(day === 21 ? 'alldone' : day % 7 === 0 ? 'pathdone' : st === 7 ? 'streak7' : st === 3 ? 'streak3' : 'daydone', next.lang);
        window.scrollTo({ top: 0 });
      }}
    />
  );
}
