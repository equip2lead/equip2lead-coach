'use client';

// Day 19 — "Mentor someone": teaching shares information, mentoring shares a life;
// the old leader's cloak; share life, skills, lessons and doors; Grace in Malabo.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, FONT, Glow, Shot, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d19';
const IMG = {
  grace: `${A}/grace.webp`, // Grace with her books
  tea: `${A}/tea.webp`, // Grace and her mentor over tea
  road: `${A}/road.webp`,
  walk: `${A}/walk.webp`, // the old leader and the young farmer walking
  cloak: `${A}/cloak.webp`, // the cloak on the road
  farmer: `${A}/farmer.webp`, // the young man wearing the cloak
  visit: `${A}/visit.webp`, // the mentor visits the classroom
  door: `${A}/door.webp`, // an open door
  retired: `${A}/retired.webp`, // the retired teacher
  veranda: `${A}/veranda.webp`, // the empty veranda
  mentor: `${A}/mentor.webp`, // Grace mentors three teachers
};

const T = {
  en: { malabo: 'Grace begins teaching · Malabo', offer: 'A retired teacher offers to mentor her', walk: 'Years walking together', fell: 'The cloak fell…', info: 'Teaching: information', life: 'Mentoring: a life', further: 'Carried it further', shares: ['Your life', 'Your skills', 'Your lessons', 'Your doors'], years: 'years of Sundays', term: 'Once a term: a classroom visit', ready: 'Ready', three: 'Now she mentors three', rel: 'A relationship, not a programme' },
  fr: { malabo: 'Grace commence à enseigner · Malabo', offer: 'Un enseignant retraité propose de l’accompagner', walk: 'Des années à marcher ensemble', fell: 'Le manteau tomba…', info: 'Enseigner : des informations', life: 'Le mentorat : une vie', further: 'Il porta l’œuvre plus loin', shares: ['Votre vie', 'Vos savoir-faire', 'Vos leçons', 'Vos portes'], years: 'ans de dimanches', term: 'Chaque trimestre : visite de classe', ready: 'Prête', three: 'Elle accompagne trois enseignants', rel: 'Une relation, pas un programme' },
  es: { malabo: 'Grace empieza a enseñar · Malabo', offer: 'Un maestro jubilado se ofrece a guiarla', walk: 'Años caminando juntos', fell: 'El manto cayó…', info: 'Enseñar: información', life: 'Mentorear: una vida', further: 'Lo llevó más lejos', shares: ['Tu vida', 'Tus habilidades', 'Tus lecciones', 'Tus puertas'], years: 'años de domingos', term: 'Cada trimestre: visita a clase', ready: 'Lista', three: 'Ahora mentorea a tres', rel: 'Una relación, no un programa' },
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

  const yrs = Math.round(2 * clamp((t - c.sunday - 0.4) / 2));
  const offer = c.ex + 2.6;
  const sharePics = [IMG.walk, IMG.visit, IMG.tea, IMG.door];
  const shareAt = [c.s1, c.s2, c.s3, c.s4, c.ex];

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : être mentor' : 'Animation: mentor someone'}>
      <defs>
        <Glow id="s19glow" />
      </defs>

      {/* teaching vs mentoring */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.grace} t={t} a={0} b={c.life} o={between(t, -1, c.life)} fx={400} fy={170} />
          <Shot href={IMG.tea} t={t} a={c.life} b={c.story} o={ramp(t, c.life - 0.35, 0.7)} fx={370} fy={190} />
          <Band at="bottom" />
          <Chip text={`📘 ${L.info}`} x={370} y={340} s={pop(t, 0.4) * (1 - ramp(t, c.life - 0.3, 0.3))} fill="#5F6B78" size={18} />
          <Chip text={`🫖 ${L.life}`} x={370} y={340} s={pop(t, c.life)} fill="#E09A12" size={19} />
        </g>
      )}

      {/* the old leader and the young farmer — the cloak */}
      {sRoad > 0.01 && (
        <g opacity={sRoad}>
          <Shot href={IMG.road} t={t} a={c.story} b={c.years} o={between(t, c.story - 1, c.years)} fx={400} fy={220} />
          <Shot href={IMG.walk} t={t} a={c.years} b={c.cloak} o={between(t, c.years, c.cloak)} fx={400} fy={180} />
          <Shot href={IMG.cloak} t={t} a={c.cloak} b={c.further} o={between(t, c.cloak, c.further)} fx={480} fy={220} z0={1.1} z1={1.0} />
          <Shot href={IMG.farmer} t={t} a={c.further} b={c.walking} o={ramp(t, c.further - 0.35, 0.7)} fx={430} fy={170} />
          <Band at="bottom" o={ramp(t, c.years - 0.3, 0.3)} />
          <Chip text={L.walk} x={370} y={340} s={pop(t, c.years + 0.4) * (1 - ramp(t, c.cloak - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={L.fell} x={370} y={340} s={pop(t, c.cloak + 0.2) * (1 - ramp(t, c.further - 0.3, 0.3))} fill="#6741D9" size={17} />
          <Chip text={`✨ ${L.further}`} x={370} y={340} s={pop(t, c.further + 0.4)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* share your life, skills, lessons, doors */}
      {sShare > 0.01 && (
        <g opacity={sShare}>
          <Shot href={IMG.walk} t={t} a={c.walking} b={c.s1} o={between(t, c.walking - 1, c.s1)} fx={400} fy={180} />
          {sharePics.map((href, i) => (
            <Shot key={i} href={href} t={t} a={shareAt[i]} b={shareAt[i + 1]} o={between(t, shareAt[i], shareAt[i + 1] + (i === 3 ? 1 : 0))} fx={[400, 470, 370, 700][i]} fy={180} />
          ))}
          <Band at="top" o={ramp(t, c.s1 - 0.4, 0.4)} />
          {L.shares.map((w, i) => {
            const at = shareAt[i];
            const cur = t > at && t < shareAt[i + 1];
            return (
              <g key={i} transform={`translate(${100 + i * 180},40) scale(${pop(t, at)})`} opacity={cur ? 1 : 0.8}>
                <rect x="-82" y="-20" width="164" height="40" rx="20" fill={cur ? COLORS[i] : '#3F4A5A'} stroke="#fff" strokeWidth={cur ? 3 : 0} />
                <text y="6" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff" fontFamily={FONT}>
                  {i + 1}. {w}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {/* Grace in Malabo */}
      {sGrace > 0.01 && (
        <g opacity={sGrace}>
          <Shot href={IMG.grace} t={t} a={c.ex} b={offer} o={between(t, c.ex - 1, offer)} fx={420} fy={170} />
          <Shot href={IMG.retired} t={t} a={offer} b={c.sunday} o={between(t, offer, c.sunday)} fx={400} fy={170} />
          <Shot href={IMG.tea} t={t} a={c.sunday} b={c.term} o={between(t, c.sunday, c.term)} fx={370} fy={190} />
          <Shot href={IMG.visit} t={t} a={c.term} b={c.ready} o={between(t, c.term, c.ready)} fx={330} fy={180} />
          <Shot href={IMG.veranda} t={t} a={c.ready} b={c.three} o={between(t, c.ready, c.three)} fx={370} fy={220} />
          <Shot href={IMG.mentor} t={t} a={c.three} b={c.remember} o={ramp(t, c.three - 0.35, 0.7)} fx={400} fy={180} />
          <Band at="bottom" />
          <Chip text={L.malabo} x={370} y={340} s={pop(t, c.ex + 0.6) * (1 - ramp(t, offer - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.offer} x={370} y={340} s={pop(t, offer + 0.2) * (1 - ramp(t, c.sunday - 0.3, 0.3))} fill="#6741D9" size={16} />
          <Chip text={`☕ ${yrs || 2} ${L.years}`} x={370} y={340} s={pop(t, c.sunday + 0.6) * (1 - ramp(t, c.term - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.term} x={370} y={340} s={pop(t, c.term + 0.3) * (1 - ramp(t, c.ready - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={`✓ ${L.ready}`} x={370} y={340} s={pop(t, c.ready + 0.4) * (1 - ramp(t, c.three - 0.3, 0.3))} fill="#1A7F43" size={19} />
          <Chip text={L.three} x={370} y={340} s={pop(t, c.three + 0.4)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.tea} t={t} a={c.remember} b={c.now + 2} fx={370} fy={190} z0={1.03} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.rel} x={370} y={340} s={pop(t, c.remember + 0.6)} fill="#E09A12" size={18} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
