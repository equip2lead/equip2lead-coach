'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { art } from '@/lib/lead/art';
import type { Lang } from '@/lib/lead/i18n';
import { loadState } from '@/lib/lead/progress';
import { FOUNDER, listVideos, topicName, TOPICS, tv, type Topic, type Video } from '@/lib/lead/videos';
import { VideoCard, VideoSheet } from '@/components/lead/VideoPlayer';

const ORANGE = '#F76707';

export default function LeadersPage() {
  const [lang, setLang] = useState<Lang | null>(null);
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [open, setOpen] = useState<Video | null>(null);

  useEffect(() => {
    const st = loadState();
    if (!st.lang) {
      window.location.replace('/lead');
      return;
    }
    setLang(st.lang);
    listVideos().then((list) => {
      // Videos in the person's own language come first.
      const l = st.lang as Lang;
      const sorted = [...list].sort((a, b) => Number(b.video_lang === l) - Number(a.video_lang === l));
      setVideos(sorted);
      const want = new URLSearchParams(window.location.search).get('v');
      if (want) setOpen(sorted.find((v) => v.youtube_id === want || v.id === want) ?? null);
    });
  }, []);

  const close = useCallback(() => {
    setOpen(null);
    if (window.location.search) window.history.replaceState(null, '', '/lead/leaders');
  }, []);

  const used = useMemo(() => TOPICS.filter((t) => videos?.some((v) => v.topic === t)), [videos]);
  const founder = useMemo(() => (videos ?? []).filter((v) => v.speaker.includes(FOUNDER)), [videos]);
  const featured = useMemo(() => (videos ?? []).filter((v) => v.featured).slice(0, 6), [videos]);
  const shown = useMemo(() => (videos ?? []).filter((v) => topic === 'all' || v.topic === topic), [videos, topic]);

  if (!lang) return null;
  const s = tv(lang);

  return (
    <div className="px-4 pb-6 pt-6">
      <header className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art.zuri()} alt="" className="h-16 w-16 object-contain" />
        <div>
          <h1 className="text-2xl font-extrabold leading-tight">{s.title}</h1>
          <p className="font-bold text-[#8A7B70]">{s.sub}</p>
        </div>
      </header>

      {videos === null ? (
        <div className="mt-8 space-y-4" aria-hidden>
          {[0, 1].map((i) => (
            <div key={i} className="aspect-video animate-pulse rounded-2xl bg-[#F4EEE8]" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="mt-10 rounded-3xl border-2 border-dashed border-[#EFE6DD] p-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.baobab(1)} alt="" className="mx-auto h-28 object-contain" />
          <p className="mt-4 text-lg font-extrabold text-[#6B5A4E]">{s.empty}</p>
        </div>
      ) : (
        <>
          {topic === 'all' && featured.length > 0 && (
            <Row title={s.featured} list={featured} lang={lang} onOpen={setOpen} />
          )}
          {topic === 'all' && founder.length > 0 && (
            <Row title={s.founder} list={founder} lang={lang} onOpen={setOpen} />
          )}

          {used.length > 1 && (
            <div className="-mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist">
              {(['all', ...used] as const).map((t) => {
                const on = topic === t;
                return (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTopic(t)}
                    className="shrink-0 rounded-full border-2 px-4 py-1.5 text-sm font-extrabold"
                    style={on ? { background: ORANGE, borderColor: ORANGE, color: 'white' } : { borderColor: '#EFE6DD', color: '#6B5A4E' }}
                  >
                    {t === 'all' ? s.all : topicName(lang, t)}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-5 grid gap-6">
            {shown.length === 0 ? (
              <p className="font-bold text-[#8A7B70]">{s.emptyTopic}</p>
            ) : (
              shown.map((v) => <VideoCard key={v.id} v={v} lang={lang} onOpen={setOpen} wide />)
            )}
          </div>
        </>
      )}

      <VideoSheet v={open} lang={lang} onClose={close} />
    </div>
  );
}

function Row({ title, list, lang, onOpen }: { title: string; list: Video[]; lang: Lang; onOpen: (v: Video) => void }) {
  return (
    <section className="mt-7">
      <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#F76707]">{title}</h2>
      <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
        {list.map((v) => (
          <VideoCard key={v.id} v={v} lang={lang} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
