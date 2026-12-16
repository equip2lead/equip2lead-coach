'use client';

import { useEffect } from 'react';
import type { Lang } from '@/lib/lead/i18n';
import { embedSrc, thumb, tv, videoTakeaway, videoTitle, type Video } from '@/lib/lead/videos';

const ORANGE = '#F76707';

// A thumbnail card. Nothing from YouTube loads except the picture until the person taps.
export function VideoCard({ v, lang, onOpen, wide }: { v: Video; lang: Lang; onOpen: (v: Video) => void; wide?: boolean }) {
  const s = tv(lang);
  return (
    <button
      type="button"
      onClick={() => onOpen(v)}
      className={`group shrink-0 text-left ${wide ? 'w-full' : 'w-[15.5rem]'}`}
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#EFE6DD]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(v.youtube_id)} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/95 shadow-md transition group-active:scale-95">
          <svg width="20" height="20" viewBox="0 0 24 24" fill={ORANGE} aria-hidden>
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        {v.minutes ? (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-white">
            {v.minutes} {s.min}
          </span>
        ) : null}
        {v.video_lang !== lang && (
          <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#6B5A4E]">
            {v.video_lang}
          </span>
        )}
      </div>
      <div className="mt-2 line-clamp-2 font-extrabold leading-snug text-[#2B2118]">{videoTitle(v, lang)}</div>
      <div className="mt-0.5 text-sm font-bold text-[#8A7B70]">{v.speaker}</div>
    </button>
  );
}

// Full-screen sheet that plays the video (privacy-enhanced YouTube player).
export function VideoSheet({ v, lang, onClose }: { v: Video | null; lang: Lang; onClose: () => void }) {
  const s = tv(lang);
  useEffect(() => {
    if (!v) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [v, onClose]);
  if (!v) return null;
  const take = videoTakeaway(v, lang);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={videoTitle(v, lang)}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-video w-full overflow-hidden bg-black sm:rounded-t-3xl">
          <iframe
            src={embedSrc(v.youtube_id, lang, v.video_lang !== lang)}
            title={videoTitle(v, lang)}
            className="h-full w-full"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="p-5">
          <h2 className="text-xl font-extrabold leading-snug">{videoTitle(v, lang)}</h2>
          <div className="mt-1 text-sm font-bold text-[#8A7B70]">
            {v.speaker}
            {v.minutes ? ` · ${v.minutes} ${s.min}` : ''}
            {v.video_lang !== lang ? ` · ${s.inLang[v.video_lang]}` : ''}
          </div>
          {take && (
            <div className="mt-4 rounded-2xl bg-[#FFF4E6] p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#F76707]">{s.takeaway}</div>
              <p className="mt-1 font-bold leading-snug">{take}</p>
            </div>
          )}
          <p className="mt-4 text-xs font-bold text-[#AFA69C]">{s.dataNote}</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full rounded-2xl border-2 border-[#EFE6DD] py-3 font-extrabold uppercase tracking-wider text-[#6B5A4E]"
          >
            {s.close}
          </button>
        </div>
      </div>
    </div>
  );
}
