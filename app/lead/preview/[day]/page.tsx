'use client';

// Watch an animated lesson with its audio, without opening the lesson itself
// (no progress, no daily lock). /lead/preview/3?lang=fr
import { useEffect, useState } from 'react';
import AudioPlayer from '@/components/lead/AudioPlayer';
import LessonScene from '@/components/lead/LessonScene';
import { SeedCard } from '@/components/lead/LessonFlow';
import { Card, Rich } from '@/components/lead/ui';
import { t as strings } from '@/lib/lead/i18n';
import { sceneFor } from '@/components/lead/scenes';
import { audioSrc } from '@/lib/lead/audio';
import { loadLesson, type Lesson } from '@/lib/lead/content';
import type { Lang } from '@/lib/lead/i18n';

export default function Preview({ params }: { params: { day: string } }) {
  const day = Number(params.day);
  const [lang, setLang] = useState<Lang>('en');
  const [lesson, setLesson] = useState<Lesson | undefined>();
  const [el, setEl] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'fr' || q === 'en' || q === 'es') setLang(q);
  }, []);
  useEffect(() => {
    loadLesson(day, lang).then(setLesson);
  }, [day, lang]);

  const scene = sceneFor(day, lang);
  const audio = audioSrc(day, lang);

  return (
    <main className="mx-auto max-w-md px-5 py-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#F76707]">Preview · Day {day}</span>
        <span className="flex gap-2">
          {(['en', 'fr'] as Lang[]).map((l) => (
            <a key={l} href={`?lang=${l}`} className={`rounded-full px-3 py-1 text-sm font-extrabold ${l === lang ? 'bg-[#F76707] text-white' : 'bg-[#FFF3E8] text-[#8A7B70]'}`}>
              {l.toUpperCase()}
            </a>
          ))}
        </span>
      </div>
      {scene ? (
        <LessonScene key={lang} audio={el} Scene={scene.Scene} cues={scene.cues} lang={lang} />
      ) : (
        <p className="mb-4 rounded-2xl bg-[#FFF3E8] p-4 font-bold text-[#8A7B70]">No animation for this day yet.</p>
      )}
      {lesson && <h1 className="mb-4 text-2xl font-extrabold leading-tight">{lesson.title}</h1>}
      {audio && <AudioPlayer key={audio} src={audio} color="#F76707" label="Listen" onAudio={setEl} />}
      {lesson && (
        <div className="space-y-4 text-[17px] leading-relaxed text-[#4A3F38]">
          {lesson.insight.map((p, i) => (
            <p key={i}>
              <Rich text={p} />
            </p>
          ))}
        </div>
      )}
      {lesson?.example && (
        <Card className="mt-5">
          <div className="mb-1 text-xs font-extrabold uppercase tracking-wider text-[#F76707]">{strings(lang).example}</div>
          <p className="text-[16px] leading-relaxed text-[#4A3F38]">
            <Rich text={lesson.example} />
          </p>
        </Card>
      )}
      {lesson?.closing && <SeedCard text={lesson.closing} label={strings(lang).seed} color="#F76707" />}
    </main>
  );
}
