'use client';

import { useMemo, useEffect, useState } from 'react';
import type { Quiz } from '@/lib/lead/content';
import type { Strings } from '@/lib/lead/i18n';
import { Button } from './ui';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const GREEN = '#16A34A';
const RED = '#DC2626';

import { playZuri } from '@/lib/lead/voice';

/**
 * One quiz question. Calls onDone(firstTry) once the person has the right answer;
 * every question can be retried, so nobody gets stuck.
 */
export default function QuizItem({
  q,
  s,
  color,
  distractors,
  onDone,
}: {
  q: Quiz;
  s: Strings;
  color: string;
  distractors: string[];
  onDone: (firstTry: boolean) => void;
}) {
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  useEffect(() => {
    if (solved) playZuri('correct');
  }, [solved]);
  useEffect(() => {
    if (mistakes === 1) playZuri('tryagain');
  }, [mistakes]);

  const finish = (
    <div className="mt-6">
      <Button color={GREEN} onClick={() => onDone(mistakes === 0)}>
        {s.continue}
      </Button>
    </div>
  );

  return (
    <div>
      <div className="mb-2 text-xs font-extrabold uppercase tracking-wider" style={{ color }}>
        {q.prompt}
      </div>
      {q.type === 'truefalse' && (
        <TrueFalse q={q} s={s} onWrong={() => setMistakes((m) => m + 1)} onRight={() => setSolved(true)} solved={solved} />
      )}
      {q.type === 'choice' && (
        <Choice q={q} onWrong={() => setMistakes((m) => m + 1)} onRight={() => setSolved(true)} solved={solved} />
      )}
      {q.type === 'fill' && (
        <Fill q={q} s={s} distractors={distractors} onWrong={() => setMistakes((m) => m + 1)} onRight={() => setSolved(true)} solved={solved} />
      )}
      {q.type === 'match' && (
        <Match q={q} s={s} onWrong={() => setMistakes((m) => m + 1)} onRight={() => setSolved(true)} />
      )}
      {q.type === 'order' && (
        <Order q={q} s={s} onWrong={() => setMistakes((m) => m + 1)} onRight={() => setSolved(true)} />
      )}
      {solved && (
        <p className="mt-4 rounded-2xl bg-[#DCFCE7] p-4 font-bold text-[#166534]">
          ✓ {s.correct}
          {q.type === 'truefalse' && q.explain ? <span className="mt-1 block font-semibold">{q.explain}</span> : null}
        </p>
      )}
      {solved && finish}
    </div>
  );
}

type Handlers = { onWrong: () => void; onRight: () => void };

function Opt({
  children,
  state,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  state?: 'right' | 'wrong';
  onClick: () => void;
  disabled?: boolean;
}) {
  const border = state === 'right' ? GREEN : state === 'wrong' ? RED : '#F1E6DC';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl border-2 bg-white px-4 py-3 text-left font-semibold transition"
      style={{ borderColor: border, boxShadow: `0 3px 0 ${border}`, background: state === 'right' ? '#F0FDF4' : state === 'wrong' ? '#FEF2F2' : '#fff' }}
    >
      {children}
    </button>
  );
}

function TrueFalse({ q, s, onWrong, onRight, solved }: Handlers & { q: Extract<Quiz, { type: 'truefalse' }>; s: Strings; solved: boolean }) {
  const [picked, setPicked] = useState<boolean | null>(null);
  return (
    <>
      <p className="mb-5 text-xl font-bold leading-snug">{q.statement}</p>
      <div className="grid grid-cols-2 gap-3">
        {[true, false].map((v) => (
          <Opt
            key={String(v)}
            disabled={solved}
            state={picked === v ? (v === q.answer ? 'right' : 'wrong') : undefined}
            onClick={() => {
              setPicked(v);
              v === q.answer ? onRight() : onWrong();
            }}
          >
            <span className="block text-center">{v ? s.true : s.false}</span>
          </Opt>
        ))}
      </div>
      {picked !== null && picked !== q.answer && <p className="mt-3 font-bold text-[#DC2626]">{s.notQuite}</p>}
    </>
  );
}

function Choice({ q, onWrong, onRight, solved }: Handlers & { q: Extract<Quiz, { type: 'choice' }>; solved: boolean }) {
  const [tried, setTried] = useState<Record<string, boolean>>({});
  return (
    <>
      <p className="mb-5 text-xl font-bold leading-snug">{q.question}</p>
      <div className="space-y-3">
        {q.options.map((o) => (
          <Opt
            key={o.key}
            disabled={solved || tried[o.key] === false}
            state={o.key in tried ? (o.correct ? 'right' : 'wrong') : undefined}
            onClick={() => {
              setTried((t) => ({ ...t, [o.key]: o.correct }));
              o.correct ? onRight() : onWrong();
            }}
          >
            {o.text}
          </Opt>
        ))}
      </div>
    </>
  );
}

function Fill({ q, s, distractors, onWrong, onRight, solved }: Handlers & { q: Extract<Quiz, { type: 'fill' }>; s: Strings; distractors: string[]; solved: boolean }) {
  const words = useMemo(() => {
    const others = shuffle(
      Array.from(new Set(distractors.filter((d) => d.toLowerCase() !== q.answer.toLowerCase())))
    ).slice(0, 3);
    return shuffle([q.answer, ...others]);
  }, [q, distractors]);
  const [wrong, setWrong] = useState<string[]>([]);
  const blank = q.statement.split(/_{3,}/);
  return (
    <>
      <p className="mb-2 text-sm font-semibold text-[#8A7B70]">{s.fillHint}</p>
      <p className="mb-5 text-xl font-bold leading-snug">
        {blank[0]}
        <span
          className="mx-1 inline-block min-w-[5rem] border-b-4 px-1 text-center"
          style={{ borderColor: solved ? GREEN : '#EADFD5', color: GREEN }}
        >
          {solved ? q.answer : ' '}
        </span>
        {blank.slice(1).join('')}
      </p>
      <div className="flex flex-wrap gap-2">
        {words.map((w) => (
          <button
            key={w}
            disabled={solved || wrong.includes(w)}
            onClick={() => {
              if (w === q.answer) onRight();
              else {
                setWrong((x) => [...x, w]);
                onWrong();
              }
            }}
            className="rounded-xl border-2 border-[#F1E6DC] bg-white px-4 py-2 font-bold shadow-[0_3px_0_#F1E6DC] disabled:opacity-40"
            style={wrong.includes(w) ? { borderColor: RED, color: RED } : undefined}
          >
            {w}
          </button>
        ))}
      </div>
    </>
  );
}

function Match({ q, s, onWrong, onRight }: Handlers & { q: Extract<Quiz, { type: 'match' }>; s: Strings }) {
  const rights = useMemo(() => shuffle(q.pairs.map((p, i) => ({ text: p[1], i }))), [q]);
  const [left, setLeft] = useState<number | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [flash, setFlash] = useState<{ l: number; r: string } | null>(null);
  const [misses, setMisses] = useState<Record<number, number>>({});
  const [hint, setHint] = useState<number | null>(null);

  // Either side can be tapped first. Several left items can share one right answer ("killer" / "protector").
  const check = (l: number, r: string) => {
    setLeft(null);
    setRight(null);
    if (q.pairs[l][1] === r) {
      const next = [...matched, l];
      setMatched(next);
      setHint(null);
      if (next.length === q.pairs.length) onRight();
    } else {
      setFlash({ l, r });
      setTimeout(() => setFlash(null), 900);
      const n = (misses[l] ?? 0) + 1;
      setMisses((m) => ({ ...m, [l]: n }));
      // After two wrong tries on the same item, show its right answer.
      setHint(n >= 2 ? l : null);
      onWrong();
    }
  };
  const pickLeft = (i: number) => (right !== null ? check(i, right) : setLeft(left === i ? null : i));
  const pickRight = (text: string) => (left !== null ? check(left, text) : setRight(right === text ? null : text));
  const allRightMatched = (text: string) =>
    q.pairs.every((p, i) => p[1] !== text || matched.includes(i));
  const uniqueRights = rights.filter((r, idx) => rights.findIndex((x) => x.text === r.text) === idx);
  const done = matched.length === q.pairs.length;

  return (
    <>
      <p className="mb-4 text-sm font-semibold text-[#8A7B70]">{s.matchHint}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {q.pairs.map((p, i) => {
            const isMatched = matched.includes(i);
            const border = flash?.l === i ? RED : isMatched ? GREEN : left === i ? '#F97316' : '#F1E6DC';
            return (
              <button
                key={i}
                disabled={isMatched}
                onClick={() => pickLeft(i)}
                className="w-full rounded-xl border-2 bg-white px-3 py-3 text-left text-sm font-bold transition disabled:opacity-60"
                style={{ borderColor: border, background: left === i ? '#FFF7ED' : isMatched ? '#F0FDF4' : '#fff' }}
              >
                {p[0]}
                {isMatched && <span className="mt-1 block text-xs font-extrabold text-[#166534]">✓ {p[1]}</span>}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {uniqueRights.map((r) => {
            const full = allRightMatched(r.text);
            const border = flash?.r === r.text ? RED : full ? GREEN : right === r.text ? '#F97316' : '#F1E6DC';
            return (
              <button
                key={r.i}
                disabled={full}
                onClick={() => pickRight(r.text)}
                className="w-full rounded-xl border-2 bg-white px-3 py-3 text-left text-sm font-bold transition disabled:opacity-40"
                style={{ borderColor: border, background: right === r.text ? '#FFF7ED' : '#fff' }}
              >
                {r.text}
              </button>
            );
          })}
        </div>
      </div>
      {!done && flash && (
        <p className="mt-3 font-bold text-[#DC2626]">
          {s.notQuite}
          {hint !== null && (
            <span className="mt-1 block font-semibold text-[#3F3A36]">
              {q.pairs[hint][0]} → {q.pairs[hint][1]}
            </span>
          )}
        </p>
      )}
      {!done && !flash && hint !== null && (
        <p className="mt-3 font-semibold text-[#3F3A36]">
          {q.pairs[hint][0]} → {q.pairs[hint][1]}
        </p>
      )}
      {done && (
        <ul className="mt-4 space-y-1 rounded-2xl border-2 border-[#BBF7D0] bg-white p-3 text-sm font-bold text-[#166534]">
          {q.pairs.map((p, i) => (
            <li key={i}>
              {p[0]} → {p[1]}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Order({ q, s, onWrong, onRight }: Handlers & { q: Extract<Quiz, { type: 'order' }>; s: Strings }) {
  const pool = useMemo(() => shuffle(q.steps.map((t, i) => ({ t, i }))), [q]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [flash, setFlash] = useState<number | null>(null);
  return (
    <>
      <p className="mb-4 text-sm font-semibold text-[#8A7B70]">{s.orderHint}</p>
      <ol className="mb-4 min-h-[3rem] space-y-2 rounded-2xl border-2 border-dashed border-[#EADFD5] p-3">
        {placed.map((i, n) => (
          <li key={i} className="flex items-center gap-2 font-bold text-[#166534]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DCFCE7] text-xs">{n + 1}</span>
            {q.steps[i]}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {pool
          .filter((p) => !placed.includes(p.i))
          .map((p) => (
            <button
              key={p.i}
              onClick={() => {
                if (p.i === placed.length) {
                  const next = [...placed, p.i];
                  setPlaced(next);
                  if (next.length === q.steps.length) onRight();
                } else {
                  setFlash(p.i);
                  setTimeout(() => setFlash(null), 500);
                  onWrong();
                }
              }}
              className="rounded-xl border-2 bg-white px-3 py-2 text-left text-sm font-bold shadow-[0_3px_0_#F1E6DC]"
              style={{ borderColor: flash === p.i ? RED : '#F1E6DC' }}
            >
              {p.t}
            </button>
          ))}
      </div>
    </>
  );
}
