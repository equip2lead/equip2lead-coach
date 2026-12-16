'use client';

import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/lead/i18n';
import { tv, videoForDay, type Video } from '@/lib/lead/videos';
import { VideoCard, VideoSheet } from '@/components/lead/VideoPlayer';

// "Watch more on this": shows the Leaders video linked to this day, if there is one.
export default function DayVideo({ day, lang }: { day: number; lang: Lang }) {
  const [v, setV] = useState<Video | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    videoForDay(day, lang).then((x) => live && setV(x)).catch(() => {});
    return () => {
      live = false;
    };
  }, [day, lang]);
  if (!v) return null;
  return (
    <div className="rounded-3xl border-2 border-[#EFE6DD] p-4">
      <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#F76707]">{tv(lang).watchMore}</div>
      <VideoCard v={v} lang={lang} onOpen={() => setOpen(true)} wide />
      <VideoSheet v={open ? v : null} lang={lang} onClose={() => setOpen(false)} />
    </div>
  );
}
