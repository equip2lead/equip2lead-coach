'use client';

import Link from 'next/link';
import { FeedbackButton } from '@/components/lead/Feedback';
import { useState } from 'react';
import type { Lesson } from '@/lib/lead/content';
import type { Strings } from '@/lib/lead/i18n';
import AudioPlayer from './AudioPlayer';
import LessonScene from './LessonScene';
import { sceneFor } from './scenes';
import QuizItem from './QuizItem';
import { art, LEADERS_WORDS } from '@/lib/lead/art';
import DayVideo from '@/components/lead/DayVideo';
import SayItOutLoud from '@/components/lead/SayItOutLoud';
import ShareQuote from '@/components/lead/ShareQuote';
import { playZuri } from '@/lib/lead/voice';
import { NEXT_LABEL, whatNext } from '@/lib/lead/next';
import type { Lang } from '@/lib/lead/i18n';
import { Button, Card, GOLD, PATH_COLORS, Rich } from './ui';

export type LessonResult = { xp: number; note: string; reflection: string };

type Step =
  | { kind: 'insight' }
  | { kind: 'scenario'; i: number }
  | { kind: 'quiz'; i: number }
  | { kind: 'action' }
  | { kind: 'reflection' }
  | { kind: 'proverb' };

export default function LessonFlow({
  lesson,
  s,
  distractors,
  audio,
  lang,
  onFinish,
}: {
  lesson: Lesson;
  s: Strings;
  distractors: string[];
  audio?: string | null;
  lang: Lang;
  onFinish: (r: LessonResult) => void;
}) {
  const color = PATH_COLORS[Math.ceil(lesson.day / 7) - 1];
  const steps: Step[] = [
    { kind: 'insight' },
    ...lesson.scenarios.map((_, i) => ({ kind: 'scenario' as const, i })),
    ...lesson.quiz.map((_, i) => ({ kind: 'quiz' as const, i })),
    { kind: 'action' },
    { kind: 'reflection' },
    { kind: 'proverb' },
  ];
  const [leaving, setLeaving] = useState(false);
  const [n, setN] = useState(0);
  const [xp, setXp] = useState(0);
  const [note, setNote] = useState('');
  const [reflection, setReflection] = useState('');
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const scene = sceneFor(lesson.day, lang);
  const step = steps[n];
  const next = (gained = 0) => {
    setXp((x) => x + gained);
    setN((i) => Math.min(i + 1, steps.length - 1));
    window.scrollTo({ top: 0 });
  };
  const prev = () => {
    setN((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-screen flex-col px-5 pb-8 pt-4">
      {/* progress bar */}
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => (n === 0 ? (window.location.href = '/lead') : setLeaving(true))}
          aria-label={s.backHome}
          title={s.backHome}
          className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#8A7B70] active:bg-[#F4EEE8]"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {leaving && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={() => setLeaving(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label={s.leaveTitle}
              className="w-full max-w-md rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={art.zuri()} alt="" className="mx-auto h-24 w-24 object-contain" />
              <h2 className="mt-2 text-xl font-extrabold">{s.leaveTitle}</h2>
              <p className="mt-1 font-bold text-[#8A7B70]">{s.leaveBody}</p>
              <div className="mt-6 space-y-2">
                <Button color={color} onClick={() => setLeaving(false)}>
                  {s.leaveStay}
                </Button>
                <Link href="/lead" className="block py-3 font-extrabold uppercase tracking-wider text-[#E03131]">
                  {s.leaveGo}
                </Link>
              </div>
            </div>
          </div>
        )}
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#F1E6DC]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${((n + 1) / steps.length) * 100}%`, background: color }}
          />
        </div>
        <span className="text-sm font-extrabold" style={{ color: GOLD }}>
          ⭐ {xp}
        </span>
        <FeedbackButton lang={lang} day={lesson.day} />
      </div>

      <div className="mb-1 flex min-h-[32px] items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color }}>
          {s.day} {lesson.day} · {stepLabel(step, s)}
        </span>
        {n > 0 && (
          <button
            type="button"
            onClick={prev}
            className="-mr-2 flex min-h-[40px] items-center gap-1 rounded-full px-3 text-sm font-extrabold text-[#8A7B70] active:bg-[#F4EEE8]"
          >
            <span aria-hidden className="text-lg leading-none">‹</span> {s.prevStep}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col">
        {step.kind === 'insight' && (
          <>
            {scene && audio ? (
              <LessonScene audio={audioEl} Scene={scene.Scene} cues={scene.cues} lang={lang} />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={art.land(Math.ceil(lesson.day / 7))}
                alt=""
                className="mb-4 aspect-[740/380] w-full rounded-3xl object-cover"
              />
            )}
            <h1 className="mb-4 text-2xl font-extrabold leading-tight">{lesson.title}</h1>
            {audio ? (
              <AudioPlayer src={audio} color={color} label={s.listen} onAudio={setAudioEl} />
            ) : (
              <div className="mb-5 flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#EADFD5] bg-white px-4 py-3 text-left text-sm font-semibold text-[#8A7B70]">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white opacity-60"
                  style={{ background: color }}
                  aria-hidden
                >
                  ▶
                </span>
                <span>
                  <span className="block font-bold text-[#2B211C]">{s.listen}</span>
                  {s.audioSoon}
                </span>
              </div>
            )}
            <div className="space-y-4 text-[17px] leading-relaxed text-[#4A3F38]">
              {lesson.insight.map((p, i) => (
                <p key={i}>
                  <Rich text={p} />
                </p>
              ))}
            </div>
            {lesson.example && (
              <Card className="mt-5">
                <div className="mb-1 text-xs font-extrabold uppercase tracking-wider" style={{ color }}>
                  {s.example}
                </div>
                <p className="text-[16px] leading-relaxed text-[#4A3F38]">
                  <Rich text={lesson.example} />
                </p>
              </Card>
            )}
            {lesson.closing && <SeedCard text={lesson.closing} label={s.seed} color={color} share={{ lang, day: lesson.day }} />}
            <div className="mt-auto pt-8">
              <Button
                color={color}
                onClick={() => {
                  playZuri('start', lang);
                  next();
                }}
              >
                {s.continue}
              </Button>
            </div>
          </>
        )}

        {step.kind === 'scenario' && (
          <ScenarioStep key={step.i} lesson={lesson} i={step.i} s={s} lang={lang} color={color} onDone={(first) => next(first ? 10 : 0)} />
        )}

        {step.kind === 'quiz' && (
          <QuizItem
            key={step.i}
            q={lesson.quiz[step.i]}
            s={s}
            color={color}
            distractors={distractors}
            onDone={(first) => next(first ? 10 : 0)}
          />
        )}

        {step.kind === 'action' && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.action} alt="" className="mb-4 aspect-[600/260] w-full rounded-3xl object-cover" />
            <h2 className="mb-4 text-2xl font-extrabold">{s.actionTitle}</h2>
            <Card>
              <p className="text-[17px] font-semibold leading-relaxed">
                <Rich text={lesson.action} />
              </p>
            </Card>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 500))}
              placeholder={s.proofPlaceholder}
              rows={3}
              className="mt-5 w-full rounded-2xl border-2 border-[#F1E6DC] bg-white p-4 text-base outline-none placeholder:text-[#C2B4A8] focus:border-[#F97316]"
            />
            <div className="mt-auto space-y-2 pt-8">
              <Button color={color} onClick={() => next(10)}>
                ✓ {s.didIt}
              </Button>
              <Button variant="ghost" onClick={() => next(0)}>
                {s.later}
              </Button>
            </div>
          </>
        )}

        {step.kind === 'reflection' && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.reflection} alt="" className="mb-4 aspect-[600/260] w-full rounded-3xl object-cover" />
            <h2 className="mb-4 text-2xl font-extrabold">{s.reflectionTitle}</h2>
            <p className="mb-4 text-xl font-bold leading-snug">{lesson.reflection}</p>
            <textarea
              value={reflection}
              autoFocus
              onChange={(e) => setReflection(e.target.value.slice(0, 1000))}
              placeholder={s.reflectionPlaceholder}
              rows={5}
              className="w-full rounded-2xl border-2 border-[#F1E6DC] bg-white p-4 text-base outline-none placeholder:text-[#C2B4A8] focus:border-[#F97316]"
            />
            <div className="mt-auto pt-8">
              <Button color={color} onClick={() => next(reflection.trim() ? 10 : 0)}>
                {s.continue}
              </Button>
            </div>
          </>
        )}

        {step.kind === 'proverb' && (
          <>
            <h2 className="mb-6 text-center text-sm font-extrabold uppercase tracking-wider" style={{ color }}>
              {s.proverbTitle}
            </h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art.proverb} alt="" className="mb-4 aspect-[600/260] w-full rounded-3xl object-cover" />
            <div className="flex flex-1 flex-col justify-center gap-4">
              <ProverbCard text={lesson.proverb} color={color} />
              <div className="-mt-2 text-center">
                <ShareQuote lang={lang} day={lesson.day} kind="proverb" text={lesson.proverb} color={color} />
              </div>
              {LEADERS_WORDS[lesson.day] && (
                <figure className="m-0 rounded-3xl bg-[#FFF4E6] p-5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#F76707]">{s.leadersWords}</div>
                  <blockquote className="m-0 mt-2 text-lg font-extrabold leading-snug">
                    “{LEADERS_WORDS[lesson.day].text[lang]}”
                  </blockquote>
                  <figcaption className="mt-2 text-sm font-extrabold text-[#6B5A4E]">{LEADERS_WORDS[lesson.day].who}</figcaption>
                </figure>
              )}
              <SayItOutLoud text={(note.trim() || s.sayFallback).replace(/\*\*|__/g, '')} s={s} color={color} />
              <DayVideo day={lesson.day} lang={lang} />
            </div>
            <div className="mt-auto pt-8">
              <Button color={GOLD} onClick={() => onFinish({ xp: xp + 20, note, reflection })}>
                {s.finish} ⭐
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function stepLabel(step: Step, s: Strings) {
  const i = { insight: 0, scenario: 1, quiz: 2, action: 3, reflection: 4, proverb: 5 }[step.kind];
  return s.steps[i];
}

function ScenarioStep({
  lesson,
  i,
  s,
  lang,
  color,
  onDone,
}: {
  lesson: Lesson;
  i: number;
  s: Strings;
  lang: Lang;
  color: string;
  onDone: (firstTry: boolean) => void;
}) {
  const sc = lesson.scenarios[i];
  const [picked, setPicked] = useState<string[]>([]);
  const last = sc.options.find((o) => o.key === picked[picked.length - 1]);
  const solved = !!last?.correct;
  return (
    <>
      {sc.title && <div className="mb-2 text-sm font-bold text-[#8A7B70]">{sc.title}</div>}
      <div className="mb-2 flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art.zuri(solved ? 'cheer' : picked.length ? 'worried' : 'think')} alt="" width={80} height={72} className="object-contain" />
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#8A7B70]">{s.whatWouldYouDo}</h2>
      </div>
      <p className="mb-5 text-xl font-bold leading-snug">{sc.prompt}</p>
      <div className="space-y-3">
        {sc.options.map((o) => {
          const was = picked.includes(o.key);
          const border = was ? (o.correct ? '#16A34A' : '#DC2626') : '#F1E6DC';
          return (
            <button
              key={o.key}
              disabled={solved || was}
              onClick={() => {
                if (o.correct) playZuri('correct', lang);
                else if (picked.length === 0) playZuri('tryagain', lang);
                setPicked((p) => [...p, o.key]);
              }}
              className="w-full rounded-2xl border-2 bg-white px-4 py-3 text-left font-semibold transition"
              style={{ borderColor: border, boxShadow: `0 3px 0 ${border}` }}
            >
              <span className="mr-2 font-extrabold" style={{ color }}>
                {o.key}
              </span>
              {o.text}
            </button>
          );
        })}
      </div>
      {last && (
        <p
          className="mt-4 rounded-2xl p-4 font-semibold"
          style={last.correct ? { background: '#DCFCE7', color: '#166534' } : { background: '#FEF2F2', color: '#991B1B' }}
        >
          {last.correct ? '✓ ' : ''}
          {last.feedback.replace(/\s*\+10 XP\s*$/, '')}
        </p>
      )}
      {last && <NextTimeline key={last.key} beats={whatNext(lang, lesson.day, i, last.key)} good={!!last.correct} label={NEXT_LABEL[lang]} />}
      <div className="mt-auto pt-8">
        {solved ? (
          <Button color="#16A34A" onClick={() => onDone(picked.length === 1)}>
            {s.continue}
          </Button>
        ) : (
          last && <p className="text-center text-sm font-bold text-[#8A7B70]">{s.tryAgain}</p>
        )}
      </div>
    </>
  );
}

function NextTimeline({ beats, good, label }: { beats: { when: string; what: string }[]; good: boolean; label: string }) {
  if (!beats.length) return null;
  const dot = good ? '#16A34A' : '#DC2626';
  return (
    <div className="mt-3 rounded-2xl border-2 border-[#F1E6DC] bg-white p-4" data-testid="next-timeline">
      <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#8A7B70]">{label}</div>
      <ol className="relative ml-2 border-l-2 border-dashed border-[#F1E6DC]">
        {beats.map((b, n) => (
          <li
            key={n}
            className="relative mb-3 pl-5 last:mb-0 motion-safe:animate-[e2lfade_.4s_ease-out_both]"
            style={{ animationDelay: `${n * 0.35}s` }}
          >
            <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full" style={{ background: dot }} />
            <div className="text-xs font-extrabold" style={{ color: dot }}>{b.when}</div>
            <div className="font-semibold leading-snug">{b.what}</div>
          </li>
        ))}
      </ol>
      <style>{`@keyframes e2lfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}

// "Seed for today": the one thing to keep from the teaching, as a bold card.
// The baobab grows from seeds; each day plants one.
export function SeedCard({ text, label, color, share }: { text: string; label: string; color: string; share?: { lang: Lang; day: number } }) {
  return (
    <div className="relative mt-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={art.zuri()} alt="" className="pointer-events-none absolute -top-9 right-2 z-10 h-[72px] w-[78px] object-contain drop-shadow-md" />
      <div
        className="relative overflow-hidden rounded-[28px] px-5 pb-6 pt-5 text-white"
        style={{ background: `linear-gradient(150deg, ${color} 0%, ${shadeHex(color, -28)} 100%)`, boxShadow: `0 6px 0 ${shadeHex(color, -45)}` }}
      >
        <svg className="pointer-events-none absolute -bottom-6 -right-4 h-36 w-36 opacity-15" viewBox="0 0 24 24" fill="#fff" aria-hidden>
          <path d="M12 22c-.6 0-1-.4-1-1v-6.2C7.6 14.3 5 11.5 5 8c0-.6.4-1 1-1 3 0 5.4 1.8 6 4.4C12.6 8.8 15 7 18 7c.6 0 1 .4 1 1 0 3.5-2.6 6.3-6 6.8V21c0 .6-.4 1-1 1z" />
        </svg>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[12px] font-black uppercase tracking-wider">
          <span aria-hidden>🌱</span> {label}
        </span>
        <p className="relative mt-3 text-[20px] font-extrabold leading-snug [&_strong]:text-[#FFE8A3]">
          <Rich text={text} />
        </p>
        {share && <ShareQuote lang={share.lang} day={share.day} kind="seed" text={text} color={color} light />}
      </div>
    </div>
  );
}

function shadeHex(hex: string, pct: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct < 0 ? c : 255 - c))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// The proverb on its own, large; its origin ("Ethiopian proverb") as a small caption below.
function ProverbCard({ text, color }: { text: string; color: string }) {
  const m = text.match(/^(.*?)\s*\(([^()]{3,60})\)\s*\.?$/);
  const quote = (m ? m[1] : text).trim();
  const origin = m ? m[2] : null;
  return (
    <figure className="m-0 w-full rounded-3xl p-7 text-center text-white" style={{ background: color }}>
      <blockquote className="m-0 font-serif text-2xl leading-snug">{quote}</blockquote>
      {origin && <figcaption className="mt-3 text-sm font-extrabold uppercase tracking-wider text-white/80">{origin}</figcaption>}
    </figure>
  );
}
