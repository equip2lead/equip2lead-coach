'use client';

// Day 14 — "Build a team that wins together": the bundle of sticks, purpose · place ·
// celebrate, and the village coach who gave the credit away and took the blame.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d14';
const IMG = {
  yard: `${A}/bg-yard.webp`,
  pitch: `${A}/bg-pitch.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  father: `${A}/father.webp`, // 375×498
  sons: `${A}/sons.webp`, // 444×498
  bundle: `${A}/bundle.webp`, // 231×498
  trying: `${A}/trying.webp`, // 369×432
  team: `${A}/team.webp`, // 525×498
  supporters: `${A}/supporters.webp`, // card 483×498
  coach: `${A}/coach.webp`, // 324×498
  mic: `${A}/coach-mic.webp`, // 312×498
  trophy: `${A}/trophy.webp`, // card 270×498
};

const T = {
  en: { def: ['Share a purpose', 'Play their part', 'Celebrate together'], snap: 'Snap!', strong: 'Together, strong', three: ['Purpose', 'Place', 'Celebrate'], sub: ['everyone knows why', 'everyone matters', 'credit away, blame on me'], final: 'Regional final', all: '“It was all of them”', onme: '“That one is on me”', next: 'Next year: the whole village', far: 'Go far: go together', path: 'Path 2 complete · Bridge Builder' },
  fr: { def: ['Partager un but', 'Jouer son rôle', 'Célébrer ensemble'], snap: 'Crac !', strong: 'Ensemble, forts', three: ['But', 'Place', 'Célébrer'], sub: ['chacun sait pourquoi', 'chacun compte', 'le mérite aux autres, le blâme sur soi'], final: 'Finale régionale', all: '« Ce sont eux tous »', onme: '« Celle-là, c’est ma responsabilité »', next: 'L’année suivante : tout le village', far: 'Ensemble, on va plus loin', path: 'Parcours 2 terminé · Bâtisseur de ponts' },
  es: { def: ['Compartir un propósito', 'Hacer su parte', 'Celebrar juntos'], snap: '¡Crac!', strong: 'Juntos, fuertes', three: ['Propósito', 'Lugar', 'Celebrar'], sub: ['todos saben por qué', 'todos cuentan', 'el mérito a otros, la culpa para mí'], final: 'Final regional', all: '«Fueron todos ellos»', onme: '«Esa es mía»', next: 'Al año siguiente: todo el pueblo', far: 'Juntos llegamos lejos', path: 'Camino 2 completo · Constructor de puentes' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9'];

export default function TeamScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.story);
  const sSticks = between(t, c.story, c.three);
  const sThree = between(t, c.three, c.ex);
  const sMatch = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const lost = between(t, c.lost, c.next, 0.6);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : une équipe qui gagne ensemble' : 'Animation: a team that wins together'}>
      <defs>
        <Glow id="s14glow" />
      </defs>

      {/* what a team is */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.pitch} />
          <Fig href={IMG.team} w={525} h={498} x={250} H={280} o={ramp(t, 0.2, 0.6)} />
          {L.def.map((w, i) => <Chip key={i} text={w} x={590} y={110 + i * 65} s={pop(t, c.share + i * 1.4)} fill={COLORS[i]} size={16} />)}
        </g>
      )}

      {/* one stick breaks; the bundle doesn't */}
      {sSticks > 0.01 && (
        <g opacity={sSticks}>
          <Bg href={IMG.yard} />
          <Fig href={IMG.father} w={375} h={498} x={170} H={270} o={between(t, c.story, c.bundle + 1)} />
          <Fig href={IMG.sons} w={444} h={498} x={540} H={260} o={between(t, c.story + 2, c.noone)} />
          <Chip text={L.snap} x={540} y={90} s={pop(t, c.easy) * (1 - ramp(t, c.bundle, 0.4))} fill="#B42318" size={20} />
          <Fig href={IMG.bundle} w={231} h={498} x={170} H={230} o={ramp(t, c.bundle + 0.6, 0.6)} y={360} />
          <Fig href={IMG.trying} w={369} h={432} x={540} H={250} o={ramp(t, c.noone - 0.3, 0.6)} />
          <Chip text={L.strong} x={370} y={60} s={pop(t, c.together)} fill="#1A7F43" size={20} />
        </g>
      )}

      {/* purpose, place, celebrate */}
      {sThree > 0.01 && (
        <g opacity={sThree}>
          <Bg href={IMG.room} />
          {L.three.map((w, i) => {
            const s = pop(t, [c.purpose, c.place, c.celebrate][i]);
            const x = 140 + i * 230;
            return s > 0 ? (
              <g key={i}>
                <g transform={`translate(${x},170) scale(${s})`}>
                  <circle r="62" fill={COLORS[i]} stroke="#fff" strokeWidth="5" />
                  <text y="-2" textAnchor="middle" fontSize="36" fontFamily={FONT}>{['🎯', '🧩', '🎉'][i]}</text>
                  <text y="38" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" fontFamily={FONT}>{w}</text>
                </g>
                <Chip text={L.sub[i]} x={x} y={275} s={pop(t, [c.purpose, c.place, c.credit][i] + 0.6)} fill="#5F6B78" size={12} />
              </g>
            ) : null;
          })}
        </g>
      )}

      {/* the village coach */}
      {sMatch > 0.01 && (
        <g opacity={sMatch}>
          <Bg href={IMG.pitch} />
          <rect width="740" height="380" fill="#1F2937" opacity={0.4 * lost} />
          <Fig href={IMG.team} w={525} h={498} x={260} H={270} o={between(t, c.ex, c.pointed)} />
          <Chip text={L.final} x={590} y={80} s={pop(t, c.final) * (1 - ramp(t, c.pointed, 0.4))} fill="#E09A12" size={17} />
          <Fig href={IMG.coach} w={324} h={498} x={170} H={270} o={between(t, c.pointed, c.lost)} />
          <Fig href={IMG.supporters} w={483} h={498} x={500} H={230} y={360} o={between(t, c.pointed + 0.8, c.lost)} />
          <Chip text={L.all} x={500} y={80} s={pop(t, c.all) * (1 - ramp(t, c.lost, 0.4))} fill="#1A7F43" size={16} />
          <Fig href={IMG.mic} w={312} h={498} x={370} H={280} o={lost} />
          <Chip text={L.onme} x={370} y={60} s={pop(t, c.onme) * (1 - ramp(t, c.next, 0.4))} fill="#3F4A5A" size={14} />
          <Fig href={IMG.team} w={525} h={498} x={220} H={260} o={ramp(t, c.next, 0.6)} />
          <Fig href={IMG.supporters} w={483} h={498} x={560} H={200} y={360} o={ramp(t, c.next + 0.4, 0.6)} />
          <Chip text={L.next} x={370} y={50} s={pop(t, c.next + 1)} fill="#1A7F43" size={15} />
          {t > c.next + 1 && <Confetti t={t} at={c.next + 1.2} x={370} y={140} />}
        </g>
      )}

      {/* closing: go far together — Path 2 complete */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.pitch} />
          <circle cx="200" cy="230" r="120" fill="url(#s14glow)" />
          <Fig href={IMG.trophy} w={270} h={498} x={200} H={240} y={350} />
          <Chip text={L.far} x={520} y={90} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={17} />
          <Chip text={`✓ ${L.path}`} x={500} y={160} s={pop(t, c.path2)} fill="#E09A12" size={14} />
          {t > c.path2 && <Confetti t={t} at={c.path2 + 0.3} x={500} y={160} />}
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
