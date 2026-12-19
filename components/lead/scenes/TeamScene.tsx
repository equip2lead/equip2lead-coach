'use client';

// Day 14 — "Build a team that wins together": the bundle of sticks, purpose · place ·
// celebrate, and the village coach who gave the credit away and took the blame.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d14';
const IMG = {
  match: `${A}/match.webp`, // the village school match
  father: `${A}/father.webp`, // the father with the sticks
  snap: `${A}/snap.webp`, // one stick snaps easily
  bundle: `${A}/bundle.webp`, // the sticks tied together
  trying: `${A}/trying.webp`, // no one can break the bundle
  team: `${A}/team.webp`, // the brothers together, celebrating
  trophy: `${A}/trophy.webp`,
  coach: `${A}/coach.webp`, // pointing at everyone who helped
  supporters: `${A}/supporters.webp`, // the mothers and the driver
  mic: `${A}/coach-mic.webp`, // "That one is on me"
  family: `${A}/family.webp`, // go far, together
};

const T = {
  en: { def: ['Share a purpose', 'Play their part', 'Celebrate together'], snap: 'Snap!', nobreak: 'No one can break the bundle', strong: 'Together, strong', three: ['Purpose', 'Place', 'Celebrate'], sub: ['everyone knows why', 'everyone matters', 'credit away, blame on me'], final: 'Regional final', all: '“It was all of them”', onme: '“That one is on me”', next: 'Next year: the whole village', far: 'Go far: go together', path: 'Path 2 complete · Bridge Builder' },
  fr: { def: ['Partager un but', 'Jouer son rôle', 'Célébrer ensemble'], snap: 'Crac !', nobreak: 'Personne ne peut casser le fagot', strong: 'Ensemble, forts', three: ['But', 'Place', 'Célébrer'], sub: ['chacun sait pourquoi', 'chacun compte', 'le mérite aux autres, le blâme sur soi'], final: 'Finale régionale', all: '« Ce sont eux tous »', onme: '« Celle-là, c’est ma responsabilité »', next: 'L’année suivante : tout le village', far: 'Ensemble, on va plus loin', path: 'Parcours 2 terminé · Bâtisseur de ponts' },
  es: { def: ['Compartir un propósito', 'Hacer su parte', 'Celebrar juntos'], snap: '¡Crac!', nobreak: 'Nadie puede romper el haz', strong: 'Juntos, fuertes', three: ['Propósito', 'Lugar', 'Celebrar'], sub: ['todos saben por qué', 'todos cuentan', 'el mérito a otros, la culpa para mí'], final: 'Final regional', all: '«Fueron todos ellos»', onme: '«Esa es mía»', next: 'Al año siguiente: todo el pueblo', far: 'Juntos llegamos lejos', path: 'Camino 2 completo · Constructor de puentes' },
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
          <Shot href={IMG.match} t={t} a={0} b={c.story} fx={300} fy={250} z0={1.0} z1={1.1} />
          <Band at="bottom" />
          {L.def.map((w, i) => (
            <Chip key={i} text={w} x={130 + i * 240} y={340} s={pop(t, c.share + i * 1.4)} fill={COLORS[i]} size={15} />
          ))}
        </g>
      )}

      {/* one stick breaks; the bundle doesn't */}
      {sSticks > 0.01 && (
        <g opacity={sSticks}>
          <Shot href={IMG.father} t={t} a={c.story} b={c.easy} o={between(t, c.story - 1, c.easy)} fx={560} fy={200} />
          <Shot href={IMG.snap} t={t} a={c.easy} b={c.bundle} o={between(t, c.easy, c.bundle)} fx={370} fy={200} z0={1.05} z1={1.15} />
          <Shot href={IMG.bundle} t={t} a={c.bundle} b={c.noone} o={between(t, c.bundle, c.noone)} fx={420} fy={220} />
          <g transform={`translate(${Math.sin(t * 11) * 2 * between(t, c.noone, c.together)},0)`}>
            <Shot href={IMG.trying} t={t} a={c.noone} b={c.together} o={between(t, c.noone, c.together)} fx={400} fy={230} />
          </g>
          <Shot href={IMG.team} t={t} a={c.together} b={c.three} o={ramp(t, c.together - 0.35, 0.7)} fx={370} fy={170} />
          <Band at="bottom" />
          <Chip text={`💥 ${L.snap}`} x={370} y={340} s={pop(t, c.easy + 0.2) * (1 - ramp(t, c.bundle - 0.3, 0.3))} fill="#B42318" size={20} />
          <Chip text={`✕ ${L.nobreak}`} x={370} y={340} s={pop(t, c.noone + 0.5) * (1 - ramp(t, c.together - 0.3, 0.3))} fill="#3F4A5A" size={17} />
          <Chip text={L.strong} x={370} y={340} s={pop(t, c.together + 0.2)} fill="#1A7F43" size={20} />
        </g>
      )}

      {/* purpose, place, celebrate */}
      {sThree > 0.01 && (
        <g opacity={sThree}>
          <Shot href={IMG.team} t={t} a={c.three} b={c.ex} fx={370} fy={170} z0={1.07} z1={1.0} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.55" />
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
                <Chip text={L.sub[i]} x={x} y={275} s={pop(t, [c.purpose, c.place, c.credit][i] + 0.6)} fill="#3F4A5A" size={12} />
              </g>
            ) : null;
          })}
        </g>
      )}

      {/* the village coach */}
      {sMatch > 0.01 && (
        <g opacity={sMatch}>
          <Shot href={IMG.match} t={t} a={c.ex} b={c.final} o={between(t, c.ex - 1, c.final)} fx={400} fy={250} />
          <Shot href={IMG.trophy} t={t} a={c.final} b={c.pointed} o={between(t, c.final, c.pointed)} fx={370} fy={170} z0={1.0} z1={1.1} />
          <Shot href={IMG.coach} t={t} a={c.pointed} b={c.all} o={between(t, c.pointed, c.all)} fx={500} fy={170} />
          <Shot href={IMG.supporters} t={t} a={c.all} b={c.lost} o={between(t, c.all, c.lost)} fx={500} fy={200} />
          <Shot href={IMG.mic} t={t} a={c.lost} b={c.next} o={lost} fx={380} fy={170} z0={1.0} z1={1.1} />
          <rect width="740" height="380" fill="#1F2937" opacity={0.3 * lost} />
          <Shot href={IMG.team} t={t} a={c.next} b={c.remember} o={ramp(t, c.next - 0.35, 0.7)} fx={370} fy={170} />
          <Band at="bottom" />
          <Chip text={`🏆 ${L.final}`} x={370} y={340} s={pop(t, c.final + 0.3) * (1 - ramp(t, c.pointed - 0.3, 0.3))} fill="#E09A12" size={18} />
          <Chip text={L.all} x={370} y={340} s={pop(t, c.all) * (1 - ramp(t, c.lost - 0.3, 0.3))} fill="#1A7F43" size={18} />
          <Chip text={L.onme} x={370} y={340} s={pop(t, c.onme) * (1 - ramp(t, c.next - 0.3, 0.3))} fill="#3F4A5A" size={16} />
          <Chip text={L.next} x={370} y={340} s={pop(t, c.next + 0.8)} fill="#1A7F43" size={17} />
          {t > c.next + 1 && <Confetti t={t} at={c.next + 1.2} x={370} y={140} />}
        </g>
      )}

      {/* closing: go far together — Path 2 complete */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.family} t={t} a={c.remember} b={c.path2} o={1 - ramp(t, c.path2 - 0.35, 0.7)} fx={400} fy={200} />
          <Shot href={IMG.trophy} t={t} a={c.path2} b={c.now + 2} o={ramp(t, c.path2 - 0.35, 0.7)} fx={370} fy={170} z0={1.04} z1={1.12} />
          <Band at="bottom" />
          <Chip text={L.far} x={370} y={340} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.path2 - 0.3, 0.3))} fill="#1A7F43" size={18} />
          <Chip text={`✓ ${L.path}`} x={370} y={340} s={pop(t, c.path2 + 0.3)} fill="#E09A12" size={17} />
          {t > c.path2 && <Confetti t={t} at={c.path2 + 0.5} x={370} y={140} />}
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
