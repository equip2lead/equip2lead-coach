'use client';

import { useEffect, useRef, useState } from 'react';
import type { Strings } from '@/lib/lead/i18n';
import { playZuri } from '@/lib/lead/voice';

// "Say it out loud": the person records themselves saying today's commitment and hears it back.
// Nothing is graded and nothing leaves the phone (the recording lives only in memory).

const MAX_SECONDS = 30;

export default function SayItOutLoud({ text, s, color }: { text: string; s: Strings; color: string }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<'idle' | 'rec' | 'done' | 'blocked'>('idle');
  const [url, setUrl] = useState<string | null>(null);
  const [secs, setSecs] = useState(0);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setSupported(typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined');
    playZuri('sayit');
    return () => {
      if (timer.current) clearInterval(timer.current);
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    if (rec.current && rec.current.state !== 'inactive') rec.current.stop();
  };

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: BlobPart[] = [];
      const r = new MediaRecorder(stream);
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: r.mimeType || 'audio/webm' });
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(blob);
        });
        setState('done');
      };
      rec.current = r;
      r.start();
      setSecs(0);
      setState('rec');
      timer.current = setInterval(() => {
        setSecs((x) => {
          if (x + 1 >= MAX_SECONDS) stop();
          return x + 1;
        });
      }, 1000);
    } catch {
      setState('blocked');
    }
  };

  return (
    <section className="rounded-3xl border-2 p-5" style={{ borderColor: color, background: '#FFFCF8' }}>
      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider" style={{ color }}>
        <span aria-hidden>🎤</span> {s.sayTitle}
      </div>
      <p className="mt-1 text-sm font-bold text-[#6B5A4E]">{s.sayBody}</p>
      <blockquote className="mt-3 rounded-2xl bg-white p-4 text-lg font-extrabold leading-snug shadow-[0_3px_0_#F1E6DC]">“{text}”</blockquote>

      {!supported || state === 'blocked' ? (
        <p className="mt-3 text-sm font-bold text-[#8A7B70]">{s.sayBlocked}</p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {state === 'rec' ? (
            <button type="button" onClick={stop} className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#E03131] px-5 font-black text-white shadow-[0_4px_0_#A61E1E]">
              <span className="h-3 w-3 animate-pulse rounded-sm bg-white" aria-hidden />
              {s.sayStop} · {MAX_SECONDS - secs}s
            </button>
          ) : (
            <button
              type="button"
              onClick={start}
              className="flex min-h-[48px] items-center gap-2 rounded-2xl px-5 font-black text-white"
              style={{ background: color, boxShadow: '0 4px 0 rgba(0,0,0,0.25)' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12z" />
              </svg>
              {state === 'done' ? s.sayAgain : s.sayRecord}
            </button>
          )}
          {state === 'done' && url && (
            <audio controls src={url} className="h-11 max-w-full flex-1" aria-label={s.sayPlay} />
          )}
        </div>
      )}
      <p className="mt-3 text-xs font-bold text-[#AFA69C]">🔒 {s.sayPrivate}</p>
    </section>
  );
}
