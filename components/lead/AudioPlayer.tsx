'use client';

import { useEffect, useRef, useState } from 'react';

const BARS = 28;
const SPEEDS = [1, 1.25, 1.5];

function fmt(sec: number) {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Fixed bar heights so the "voice wave" looks natural but never changes between renders.
const HEIGHTS = Array.from({ length: BARS }, (_, i) => 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));

export default function AudioPlayer({
  src,
  color,
  label,
  onAudio,
}: {
  src: string;
  color: string;
  label: string;
  /** Gives the audio element to an animated scene that follows the voice. */
  onAudio?: (el: HTMLAudioElement | null) => void;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    onAudio?.(ref.current);
    return () => onAudio?.(null);
  }, [onAudio]);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const onTime = () => setTime(a.currentTime);
    const onMeta = () => setDur(a.duration);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onWait = () => setLoading(true);
    const onReady = () => setLoading(false);
    const onErr = () => {
      setFailed(true);
      setLoading(false);
    };
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('durationchange', onMeta);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('ended', onPause);
    a.addEventListener('waiting', onWait);
    a.addEventListener('playing', onReady);
    a.addEventListener('canplay', onReady);
    a.addEventListener('error', onErr);
    return () => {
      a.pause();
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('durationchange', onMeta);
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('ended', onPause);
      a.removeEventListener('waiting', onWait);
      a.removeEventListener('playing', onReady);
      a.removeEventListener('canplay', onReady);
      a.removeEventListener('error', onErr);
    };
  }, []);

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      setLoading(a.readyState < 3);
      a.play().catch(() => setLoading(false));
    } else a.pause();
  };

  const seekTo = (frac: number) => {
    const a = ref.current;
    if (!a || !dur) return;
    a.currentTime = Math.max(0, Math.min(dur, frac * dur));
    setTime(a.currentTime);
  };

  const back10 = () => {
    const a = ref.current;
    if (a) a.currentTime = Math.max(0, a.currentTime - 10);
  };

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(next);
    if (ref.current) ref.current.playbackRate = next;
  };

  const frac = dur ? time / dur : 0;

  if (failed) return null;

  return (
    <div className="mb-5 rounded-2xl border-2 bg-white px-4 py-3" style={{ borderColor: color + '55' }}>
      <audio ref={ref} src={src} preload="metadata" />
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          aria-label={playing ? 'Pause' : label}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-md transition-transform active:scale-95"
          style={{ background: color }}
        >
          {loading && playing ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : playing ? (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <rect x="3" y="2" width="4" height="14" rx="1.5" fill="currentColor" />
              <rect x="11" y="2" width="4" height="14" rx="1.5" fill="currentColor" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <path d="M5 2.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 5 2.5z" fill="currentColor" />
            </svg>
          )}
        </button>

        {/* voice wave; tap or drag anywhere on it to jump */}
        <div
          role="slider"
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuenow={Math.round(time)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') seekTo(frac + 5 / (dur || 1));
            if (e.key === 'ArrowLeft') seekTo(frac - 5 / (dur || 1));
          }}
          onPointerDown={(e) => {
            const el = e.currentTarget;
            el.setPointerCapture(e.pointerId);
            const r = el.getBoundingClientRect();
            seekTo((e.clientX - r.left) / r.width);
          }}
          onPointerMove={(e) => {
            if (e.buttons !== 1) return;
            const r = e.currentTarget.getBoundingClientRect();
            seekTo((e.clientX - r.left) / r.width);
          }}
          className="flex h-10 flex-1 cursor-pointer touch-none items-center gap-[3px]"
        >
          {HEIGHTS.map((h, i) => {
            const done = (i + 0.5) / BARS <= frac;
            return (
              <span
                key={i}
                className={`flex-1 rounded-full ${playing ? 'e2l-wave' : ''}`}
                style={{
                  height: `${h * 100}%`,
                  background: done ? color : '#EADFD5',
                  animationDelay: `${(i % 7) * 0.11}s`,
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#8A7B70]">
        <span className="tabular-nums">
          {fmt(time)} / {fmt(dur)}
        </span>
        <span className="flex items-center gap-2">
          <button onClick={back10} className="rounded-full bg-[#FFF3E8] px-2.5 py-1" aria-label="Back 10 seconds">
            ↺ 10s
          </button>
          <button onClick={cycleSpeed} className="rounded-full bg-[#FFF3E8] px-2.5 py-1 tabular-nums">
            {speed}×
          </button>
        </span>
      </div>

      <style>{`
        @keyframes e2lWave { 0%,100% { transform: scaleY(1) } 50% { transform: scaleY(0.55) } }
        .e2l-wave { animation: e2lWave 0.9s ease-in-out infinite; transform-origin: center; }
        @media (prefers-reduced-motion: reduce) { .e2l-wave { animation: none } }
      `}</style>
    </div>
  );
}
