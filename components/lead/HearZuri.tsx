'use client';

import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/lead/i18n';
import { ZURI_HELLO } from '@/lib/lead/voice';

const LABEL: Record<Lang, [string, string]> = {
  en: ['Hear Zuri', 'Pause'],
  fr: ['Écouter Zuri', 'Pause'],
  es: ['Escuchar a Zuri', 'Pausa'],
};

// "Hear Zuri": plays Zuri's spoken hello. Shown only in languages that have the recording.
export default function HearZuri({ lang, className = '' }: { lang: Lang; className?: string }) {
  const src = ZURI_HELLO[lang];
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => audio.current?.pause(), []);
  useEffect(() => {
    audio.current?.pause();
    audio.current = null;
    setPlaying(false);
  }, [lang]);
  if (!src) return null;
  const toggle = () => {
    if (!audio.current) {
      audio.current = new Audio(src);
      audio.current.onended = () => setPlaying(false);
      audio.current.onpause = () => setPlaying(false);
      audio.current.onplay = () => setPlaying(true);
    }
    if (audio.current.paused) audio.current.play().catch(() => {});
    else audio.current.pause();
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 text-[15px] font-black text-[#2D1B0E] shadow-[0_6px_18px_rgba(45,27,14,0.18)] ${className}`}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F76707] text-white" aria-hidden>
        {playing ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
        )}
      </span>
      🔊 {LABEL[lang][playing ? 1 : 0]}
      {playing && (
        <span className="flex h-4 items-end gap-[2px]" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="w-[3px] animate-pulse rounded bg-[#F76707]" style={{ height: `${8 + i * 4}px`, animationDelay: `${i * 150}ms` }} />
          ))}
        </span>
      )}
    </button>
  );
}
