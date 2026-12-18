'use client';

// Questions & feedback: the "?" button + sheet, the 👍/👎 after a lesson,
// "My questions" with Denis's answers, and the home banner for a new answer.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { art } from '@/lib/lead/art';
import { createClient } from '@/lib/supabase/client';
import { markAnswersSeen, myFeedback, sendFeedback, unseenAnswers, type FbRow } from '@/lib/lead/feedback';

const ORANGE = '#F76707';

/** The sheet where people type a question or feedback. */
export function FeedbackSheet({ lang, day, open, onClose, start = 'question' }: { lang: Lang; day?: number | null; open: boolean; onClose: () => void; start?: 'question' | 'feedback' }) {
  const s = ta(lang);
  const [kind, setKind] = useState<'question' | 'feedback'>(start);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | 'question' | 'feedback'>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [asked, setAsked] = useState('');
  const [err, setErr] = useState(false);
  const [guest, setGuest] = useState(false);

  useEffect(() => {
    if (!open) return;
    setKind(start);
    setDone(null);
    setAnswer(null);
    setErr(false);
    createClient()
      .auth.getSession()
      .then(({ data }) => setGuest(!data.session))
      .catch(() => setGuest(true));
  }, [open, start]);

  if (!open) return null;

  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setErr(false);
    const r = await sendFeedback({ kind, message: text, day, lang });
    setBusy(false);
    if (r.status === 'ok') {
      setAsked(text.trim());
      setAnswer(r.answer);
      if (r.answer) markAnswersSeen();
      setDone(kind);
      setText('');
    } else setErr(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={s.fbTitle}
        className="w-full max-w-md rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.zuri()} alt="" className="h-14 w-[60px] object-contain" />
          <h2 className="flex-1 text-xl font-black">{s.fbTitle}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-11 w-11 items-center justify-center rounded-full text-[#8A7B70] active:bg-[#F4EEE8]">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {done && answer ? (
          <div className="py-4">
            <p className="rounded-2xl bg-[#FBF7F3] p-3 text-[14px] font-semibold text-[#6B5A4E]">{asked}</p>
            <div className="mt-3 max-h-[45vh] overflow-y-auto rounded-2xl border-l-4 bg-[#FFF7EF] p-4" style={{ borderColor: ORANGE }}>
              <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: ORANGE }}>
                {s.fbZuriSays}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-[16px] font-semibold leading-relaxed">{answer}</p>
            </div>
            <p className="mt-3 text-[13px] font-bold text-[#8A7B70]">{s.fbZuriNote}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setDone(null);
                  setAnswer(null);
                }}
                className="rounded-2xl border-2 border-[#EFE6DD] px-3 py-3 text-[15px] font-extrabold"
                style={{ color: ORANGE }}
              >
                {s.fbQuestion}
              </button>
              <button type="button" onClick={onClose} className="rounded-2xl px-3 py-3 font-extrabold text-white" style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}>
                OK
              </button>
            </div>
          </div>
        ) : done ? (
          <div className="py-6 text-center">
            <p className="text-4xl" aria-hidden>
              ✅
            </p>
            <p className="mt-3 text-[17px] font-black">{done === 'question' ? s.fbTeamWill : s.fbSent}</p>
            {done === 'question' && guest && <p className="mt-2 text-[14px] font-bold text-[#8A7B70]">{s.fbGuestNote}</p>}
            <button type="button" onClick={onClose} className="mt-5 w-full rounded-2xl px-5 py-3.5 font-extrabold text-white" style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}>
              OK
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2" role="tablist">
              {(['question', 'feedback'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={kind === k}
                  onClick={() => setKind(k)}
                  className="min-h-[48px] rounded-2xl border-2 px-3 text-[15px] font-extrabold"
                  style={kind === k ? { borderColor: ORANGE, background: '#FFF4E6', color: '#C2540A' } : { borderColor: '#EFE6DD', color: '#6B5A4E' }}
                >
                  {k === 'question' ? `❓ ${s.fbQuestion}` : `💬 ${s.fbFeedback}`}
                </button>
              ))}
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={2000}
              rows={5}
              placeholder={kind === 'question' ? s.fbPhQuestion : s.fbPhFeedback}
              className="mt-3 w-full rounded-2xl border-2 border-[#EFE6DD] p-3 text-[16px] font-semibold outline-none focus:border-[#F76707]"
            />
            {kind === 'question' && guest && <p className="mt-1 text-[13px] font-bold text-[#8A7B70]">{s.fbGuestNote}</p>}
            {err && <p className="mt-2 text-sm font-extrabold text-[#B42318]">{s.serverError}</p>}
            <button
              type="button"
              disabled={busy || !text.trim()}
              onClick={send}
              className="mt-3 w-full rounded-2xl px-5 py-3.5 font-extrabold text-white disabled:opacity-50"
              style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}
            >
              {busy ? (kind === 'question' ? s.fbThinking : '…') : s.fbSend}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** The small round "?" button (lesson header). */
export function FeedbackButton({ lang, day }: { lang: Lang; day?: number | null }) {
  const [open, setOpen] = useState(false);
  const s = ta(lang);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={s.fbOpen}
        title={s.fbOpen}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#EFE6DD] text-[17px] font-black text-[#8A7B70] active:bg-[#F4EEE8]"
      >
        ?
      </button>
      <FeedbackSheet lang={lang} day={day} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** "Was this lesson helpful?" 👍 👎 + a link to ask a question (after a lesson). */
export function LessonRating({ lang, day }: { lang: Lang; day: number }) {
  const s = ta(lang);
  const key = `e2l-rated-${day}`;
  const [rated, setRated] = useState<null | 'up' | 'down'>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      const v = localStorage.getItem(key);
      if (v === 'up' || v === 'down') setRated(v);
    } catch {}
  }, [key]);
  const rate = (k: 'up' | 'down') => {
    setRated(k);
    try {
      localStorage.setItem(key, k);
    } catch {}
    sendFeedback({ kind: k, day, lang }).catch(() => {});
    if (k === 'down') setOpen(true);
  };
  return (
    <div className="rounded-3xl border-2 border-[#EFE6DD] p-4 text-center">
      {rated ? (
        <p className="text-[15px] font-extrabold text-[#0B7A5E]">{s.fbThanks}</p>
      ) : (
        <>
          <p className="text-[15px] font-extrabold">{s.fbHelpful}</p>
          <div className="mt-2 flex justify-center gap-3">
            {(['up', 'down'] as const).map((k) => (
              <button key={k} type="button" onClick={() => rate(k)} aria-label={k} className="flex h-14 w-20 items-center justify-center rounded-2xl border-2 border-[#EFE6DD] text-2xl active:bg-[#F4EEE8]">
                {k === 'up' ? '👍' : '👎'}
              </button>
            ))}
          </div>
        </>
      )}
      <button type="button" onClick={() => setOpen(true)} className="mt-2 py-1 text-[14px] font-extrabold text-[#F76707] underline underline-offset-4">
        ❓ {s.fbOpen}
      </button>
      <FeedbackSheet lang={lang} day={day} open={open} onClose={() => setOpen(false)} start={rated === 'down' ? 'feedback' : 'question'} />
    </div>
  );
}

/** "My questions" on the Me screen, with Denis's answers. */
export function MyQuestions({ lang }: { lang: Lang }) {
  const s = ta(lang);
  const [rows, setRows] = useState<FbRow[] | null>(null);
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const load = () =>
    myFeedback()
      .then((r) => {
        if (!r) return setRows(null);
        let seen = 0;
        try {
          seen = Number(localStorage.getItem('e2l-fb-seen') || 0);
        } catch {}
        setFresh(new Set(r.filter((x) => x.replied_at && new Date(x.replied_at).getTime() > seen).map((x) => x.id)));
        setRows(r);
        markAnswersSeen();
      })
      .catch(() => setRows([]));
  useEffect(() => {
    load();
    if (typeof window !== 'undefined' && window.location.hash === '#questions')
      setTimeout(() => document.getElementById('questions')?.scrollIntoView({ behavior: 'smooth' }), 400);
  }, []);
  return (
    <section id="questions" className="rounded-3xl border-2 border-[#EFE6DD] bg-white p-5" style={{ boxShadow: '0 4px 0 #EFE6DD' }}>
      <h2 className="mb-3 text-lg font-black">❓ {s.fbMine}</h2>
      {rows && rows.length === 0 && <p className="text-[14px] font-bold text-[#8A7B70]">{s.fbNone}</p>}
      <ul className="space-y-3">
        {(rows ?? []).map((r) => (
          <li key={r.id} className="rounded-2xl bg-[#FBF7F3] p-3">
            <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#8A7B70]">
              {r.kind === 'question' ? s.fbQuestion : s.fbFeedback}
              {r.day ? ` · ${s.fbDay(r.day)}` : ''}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-[15px] font-semibold">{r.message}</p>
            {r.reply ? (
              <div className="mt-2 rounded-xl border-l-4 bg-white p-3" style={{ borderColor: ORANGE }}>
                <p className="text-[12px] font-extrabold uppercase tracking-wider" style={{ color: ORANGE }}>
                  {fresh.has(r.id) ? `● ${s.fbNew} · ` : ''}
                  {r.reply_by === 'zuri' ? s.fbZuriSays : s.fbTeamSays}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-[15px] font-semibold">{r.reply}</p>
              </div>
            ) : (
              r.kind === 'question' && <p className="mt-1 text-[13px] font-bold text-[#8A7B70]">⏳ {s.fbWaiting}</p>
            )}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 w-full rounded-2xl border-2 border-[#EFE6DD] px-4 py-3 text-[15px] font-black uppercase tracking-wider"
        style={{ color: ORANGE, boxShadow: '0 3px 0 #EFE6DD' }}
      >
        {s.fbOpen}
      </button>
      <FeedbackSheet
        lang={lang}
        open={open}
        onClose={() => {
          setOpen(false);
          load();
        }}
      />
    </section>
  );
}

/** Home banner when an answer is waiting. */
export function AnswerBanner({ lang }: { lang: Lang }) {
  const s = ta(lang);
  const [n, setN] = useState(0);
  useEffect(() => {
    myFeedback()
      .then((r) => setN(r ? unseenAnswers(r) : 0))
      .catch(() => {});
  }, []);
  if (!n) return null;
  return (
    <Link href="/lead/me#questions" className="mb-4 flex items-center gap-3 rounded-3xl border-2 border-[#FFE1C7] bg-[#FFF7EF] p-4">
      <span className="text-2xl" aria-hidden>
        💬
      </span>
      <span className="flex-1 text-[16px] font-black">{s.fbHaveAnswer}</span>
      <span className="text-2xl font-black text-[#F76707]" aria-hidden>
        ›
      </span>
    </Link>
  );
}
