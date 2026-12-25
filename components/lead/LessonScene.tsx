'use client';

import { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import type { SceneLang, SceneProps } from './scenes/types';

// Follows the lesson's audio element and redraws the scene in time with the voice.
// The scene runs LEAD seconds ahead of the audio: labels are timed to start a little after
// their word (≈0.5 s on average) and pop in over ≈0.3 s, so without this they felt late.
const LEAD = 0.5;
export default function LessonScene({
  audio,
  Scene,
  cues,
  lang,
}: {
  audio: HTMLAudioElement | null;
  Scene: ComponentType<SceneProps>;
  cues: Record<string, number>;
  lang: SceneLang;
}) {
  const [t, setT] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!audio) return;
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      setT(audio.currentTime);
      raf.current = audio.paused || reduced ? null : requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf.current == null) raf.current = requestAnimationFrame(tick);
    };
    const sync = () => setT(audio.currentTime);
    audio.addEventListener('play', start);
    audio.addEventListener('seeked', sync);
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('ended', sync);
    if (!audio.paused) start();
    return () => {
      audio.removeEventListener('play', start);
      audio.removeEventListener('seeked', sync);
      audio.removeEventListener('timeupdate', sync);
      audio.removeEventListener('ended', sync);
      if (raf.current != null) cancelAnimationFrame(raf.current);
      raf.current = null;
    };
  }, [audio]);

  return (
    <div className="mb-4 aspect-[740/380] w-full overflow-hidden rounded-3xl bg-[#FFF3E4]">
      <Scene t={t > 0 ? t + LEAD : 0} cues={cues} lang={lang} />
    </div>
  );
}
