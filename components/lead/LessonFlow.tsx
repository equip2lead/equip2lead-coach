'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Lesson } from '@/lib/lead/content';
import type { Strings } from '@/lib/lead/i18n';
import AudioPlayer from './AudioPlayer';
import QuizItem from './QuizItem';
import { art, LEADERS_WORDS } from '@/lib/lead/art';
import DayVideo from '@/components/lead/DayVideo';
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
  const [n, setN] = useState(0);
  const [xp, setXp] = useState(0);
  const [note, setNote] = useState('');
  const [reflection, setReflection] = useState('');
  const step = steps[n];
  const next = (gained = 0) => {
    setXp((x) => x + gained);
    setN((i) => Math.min(i + 1, steps.length - 1));
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-screen flex-col px-5 pb-8 pt-4">
      {/* progress bar */}
      <div className="mb-5 flex items-center gap-3">
        <Link href="/lead" aria-label={s.back} className="text-2xl font-bold text-[#B9AA9D]">
          ×
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#F1E6DC]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${((n + 1) / steps.length) * 100}%`, background: color }}
          />
        </div>
        <span className="text-sm font-extrabold" style={{ color: GOLD }}>
          ⭐ {xp}
        </span>
      </div>

      <div className="mb-1 text-xs font-extrabold uppercase tracking-wider" style={{ color }}>
        {s.day} {lesson.day} · {stepLabel(step, s)}
      </div>

      <div className="flex flex-1 flex-col">
        {step.kind === 'insight' && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={art.land(Math.ceil(lesson.day / 7))}
              alt=""
              className="mb-4 aspect-[740/380] w-full rounded-3xl object-cover"
            />
            <h1 className="mb-4 text-2xl font-extrabold leading-tight">{lesson.title}</h1>
            {audio ? (
              <AudioPlayer src={audio} color={color} label={s.listen} />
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
            {lesson.closing && (
              <p className="mt-5 rounded-2xl p-4 text-[16px] font-semibold leading-relaxed" style={{ background: '#FFF1E6' }}>
                <Rich text={lesson.closing} />
              </p>
            )}
            <div className="mt-auto pt-8">
              <Button color={color} onClick={() => next()}>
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
              <blockquote
                className="w-full rounded-3xl p-7 text-center font-serif text-2xl leading-snug text-white"
                style={{ background: color }}
              >
                {lesson.proverb}
              </blockquote>
              {LEADERS_WORDS[lesson.day] && (
                <figure className="m-0 rounded-3xl bg-[#FFF4E6] p-5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#F76707]">{s.leadersWords}</div>
                  <blockquote className="m-0 mt-2 text-lg font-extrabold leading-snug">
                    “{LEADERS_WORDS[lesson.day].text[lang]}”
                  </blockquote>
                  <figcaption className="mt-2 text-sm font-extrabold text-[#6B5A4E]">{LEADERS_WORDS[lesson.day].who}</figcaption>
                </figure>
              )}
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
              onClick={() => setPicked((p) => [...p, o.key])}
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
