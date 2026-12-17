'use client';

// Day 19 — "Mentor someone": teaching shares information, mentoring shares a life;
// the old leader's cloak; share life, skills, lessons and doors; Grace in Malabo.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, FONT, Fig, Glow, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d19';
const IMG = {
  road: `${A}/bg-road.webp`,
  veranda: `${A}/bg-veranda.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  walk: `${A}/walk.webp`, // 462×453
  cloak: `${A}/cloak.webp`, // 273×286
  farmer: `${A}/farmer-cloak.webp`, // 315×453
  grace: `${A}/grace.webp`, // 240×453
  retired: `${A}/retired.webp`, // 306×453
  tea: `${A}/tea.webp`, // 513×453
  visit: `${A}/visit.webp`, // 342×386
  mentor: `${A}/grace-mentor.webp`, // 504×453
  door: `${A}/door.webp`, // card 291×453
};

const T = {
  en: { info: 'Teaching: information', life: 'Mentoring: a life', further: 'Carried it further', shares: ['Your life', 'Your skills', 'Your lessons', 'Your doors'], years: 'years of Sundays', term: 'Once a term: a classroom visit', ready: 'Ready', three: 'Now she mentors three', rel: 'A relationship, not a programme' },
  fr: { info: 'Enseigner : des informations', life: 'Le mentorat : une vie', further: 'Il porta l’œuvre plus loin', shares: ['Votre vie', 'Vos savoir-faire', 'Vos leçons', 'Vos portes'], years: 'ans de dimanches', term: 'Chaque trimestre : visite de classe', ready: 'Prête', three: 'Elle accompagne trois enseignants', rel: 'Une relation, pas un programme' },
  es: { info: 'Enseñar: información', life: 'Mentorear: una vida', further: 'Lo llevó más lejos', shares: ['Tu vida', 'Tus habilidades', 'Tus lecciones', 'Tus puertas'], years: 'años de domingos', term: 'Cada trimestre: visita a clase', ready: 'Lista', three: 'Ahora mentorea a tres', rel: 'Una relación, no un programa' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#E09A12'];

export default function MentorScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.story);
  const sRoad = between(t, c.story, c.walking);
  const sShare = between(t, c.walking, c.ex);
  const sGrace = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const fall = clamp((t - c.cloak) / 1.2);
  const yrs = Math.round(2 * clamp((t - c.sunday) / 2));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : être mentor' : 'Animation: mentor someone'}>
      <defs>
        <Glow id="s19glow" />
      </defs>

      {/* teaching vs mentoring */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.room} />
          <Chip text={L.info} x={200} y={80} s={pop(t, 0.4)} fill="#8E99A6" size={17} />
          <Chip text={L.life} x={540} y={80} s={pop(t, c.life)} fill="#E09A12" size={17} />
          <Fig href={IMG.tea} w={513} h={453} x={540} H={230} s={pop(t, c.beside)} />
          <g transform={`translate(200,220) scale(${pop(t, 0.8)})`}>
            <rect x="-60" y="-45" width="120" height="90" rx="8" fill="#fff" stroke="#8E99A6" strokeWidth="4" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1="-42" y1={-25 + i * 18} x2="42" y2={-25 + i * 18} stroke="#C8C1B8" strokeWidth="5" strokeLinecap="round" />)}
          </g>
        </g>
      )}

      {/* the old leader and the young farmer — the cloak */}
      {sRoad > 0.01 && (
        <g opacity={sRoad}>
          <Bg href={IMG.road} />
          <Fig href={IMG.walk} w={462} h={453} x={260 + 40 * clamp((t - c.story) / 8)} H={260} o={1 - ramp(t, c.cloak - 0.5, 0.6)} />
          {fall > 0 && (
            <g transform={`translate(${300 + 20 * fall},${120 + 210 * fall * fall}) rotate(${-20 + 20 * fall})`} opacity={1 - ramp(t, c.further - 0.3, 0.5)}>
              <image href={IMG.cloak} x="-70" y="-73" width="140" height="146" />
            </g>
          )}
          <circle cx="400" cy="250" r={120 * ramp(t, c.further - 0.3, 0.6)} fill="url(#s19glow)" />
          <Fig href={IMG.farmer} w={315} h={453} x={400} H={270} o={ramp(t, c.further - 0.3, 0.6)} />
          <Chip text={L.further} x={600} y={80} s={pop(t, c.further + 0.5)} fill="#E09A12" size={16} />
        </g>
      )}

      {/* share your life, skills, lessons, doors */}
      {sShare > 0.01 && (
        <g opacity={sShare}>
          <Bg href={IMG.room} />
          {L.shares.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={230} y={80 + i * 70} s={pop(t, [c.s1, c.s2, c.s3, c.s4][i])} fill={COLORS[i]} size={18} />)}
          <circle cx="540" cy="230" r={130 * ramp(t, c.s4 + 0.4, 0.8)} fill="url(#s19glow)" />
          <Fig href={IMG.door} w={291} h={453} x={540} H={260} y={360} s={pop(t, c.s4)} />
        </g>
      )}

      {/* Grace in Malabo */}
      {sGrace > 0.01 && (
        <g opacity={sGrace}>
          <Bg href={IMG.veranda} />
          <Fig href={IMG.grace} w={240} h={453} x={180} H={260} o={between(t, c.ex, c.sunday)} />
          <Fig href={IMG.retired} w={306} h={453} x={420} H={250} o={between(t, c.ex + 2, c.sunday)} />
          <Fig href={IMG.tea} w={513} h={453} x={240} H={250} o={between(t, c.sunday, c.term)} />
          {t > c.sunday && t < c.ready && (
            <g transform={`translate(560,110) scale(${pop(t, c.sunday + 0.4)})`}>
              <circle r="50" fill="#fff" stroke="#E09A12" strokeWidth="5" />
              <text y="12" textAnchor="middle" fontSize="40" fontWeight="900" fill="#E09A12" fontFamily={FONT}>{yrs}</text>
              
            </g>
          )}
          <Chip text={L.years} x={560} y={185} s={pop(t, c.sunday + 0.8) * (1 - ramp(t, c.ready, 0.4))} fill="#E09A12" size={13} />
          <Fig href={IMG.visit} w={342} h={386} x={240} H={240} o={between(t, c.term, c.ready)} />
          <Chip text={L.term} x={530} y={260} s={pop(t, c.term + 0.4) * (1 - ramp(t, c.ready, 0.4))} fill="#2563EB" size={13} />
          <g opacity={between(t, c.ready, c.three)}>
            <circle cx="200" cy="250" r="120" fill="url(#s19glow)" />
            <Fig href={IMG.grace} w={240} h={453} x={200} H={260} />
          </g>
          <Chip text={`✓ ${L.ready}`} x={530} y={130} s={pop(t, c.ready + 0.6) * (1 - ramp(t, c.three, 0.4))} fill="#1A7F43" size={18} />
          <Fig href={IMG.mentor} w={504} h={453} x={260} H={250} o={ramp(t, c.three - 0.3, 0.6)} />
          <Chip text={L.three} x={560} y={110} s={pop(t, c.three + 0.5)} fill="#E09A12" size={15} />
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.veranda} />
          <Fig href={IMG.tea} w={513} h={453} x={230} H={250} />
          <Chip text={L.rel} x={530} y={100} s={pop(t, c.remember + 0.6)} fill="#E09A12" size={15} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
