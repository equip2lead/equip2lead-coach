'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

// Landing hero that rotates through a few slides. Swipe, tap the dots, or let it
// advance on its own. All slides sit in the same grid cell, so the page never jumps
// when the slide changes.

export type HeroSlide = { text: ReactNode; visual: ReactNode; label: string };

const AUTO_MS = 5000;
const PAUSE_AFTER_TOUCH_MS = 12000;

export default function HeroCarousel({
  slides,
  below,
  accent,
  ariaLabel,
}: {
  slides: HeroSlide[];
  below: ReactNode; // what stays the same on every slide (buttons, stores…)
  accent: string;
  ariaLabel: string;
}) {
  const [i, setI] = useState(0);
  const pausedUntil = useRef(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;

  const go = useCallback(
    (next: number, byUser = false) => {
      setI(((next % n) + n) % n);
      if (byUser) pausedUntil.current = Date.now() + PAUSE_AFTER_TOUCH_MS;
    },
    [n],
  );

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      if (document.hidden || Date.now() < pausedUntil.current) return;
      setI((x) => (x + 1) % n);
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [n]);

  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    pausedUntil.current = Date.now() + PAUSE_AFTER_TOUCH_MS;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.changedTouches[0].clientX - s.x;
    const dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1), true);
  };

  const layer = (k: number) =>
    `col-start-1 row-start-1 transition-all duration-500 ease-out motion-reduce:transition-none ${
      k === i ? 'opacity-100 translate-x-0' : `pointer-events-none opacity-0 ${k < i ? '-translate-x-6' : 'translate-x-6'}`
    }`;

  const Dots = (
    <div className="flex justify-center gap-2.5 lg:justify-start" role="tablist" aria-label={ariaLabel}>
      {slides.map((s, k) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={k === i}
          aria-label={s.label}
          onClick={() => go(k, true)}
          className="flex h-6 items-center"
        >
          <span
            className="block h-2.5 rounded-full transition-all duration-300"
            style={{ width: k === i ? 28 : 10, background: k === i ? accent : '#E5DCD3' }}
          />
        </button>
      ))}
    </div>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onMouseEnter={() => (pausedUntil.current = Date.now() + PAUSE_AFTER_TOUCH_MS)}
      className="mx-auto grid max-w-[1240px] gap-5 px-4 pb-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:px-10 lg:pb-16 lg:pt-6"
    >
      {/* visual: first on a phone, on the right on a computer */}
      <div className="flex flex-col gap-3 lg:order-2">
        <div className="grid">
          {slides.map((s, k) => (
            <div key={k} className={layer(k)} aria-hidden={k !== i}>
              {s.visual}
            </div>
          ))}
        </div>
        <div className="lg:hidden">{Dots}</div>
      </div>

      <div className="flex flex-col gap-4 px-1 lg:order-1 lg:gap-5 lg:px-0">
        <div className="grid" aria-live="polite">
          {slides.map((s, k) => (
            <div key={k} className={layer(k)} aria-hidden={k !== i}>
              {s.text}
            </div>
          ))}
        </div>
        {below}
        <div className="hidden lg:block">{Dots}</div>
      </div>
    </section>
  );
}
