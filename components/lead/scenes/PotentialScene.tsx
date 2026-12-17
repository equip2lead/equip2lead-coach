'use client';

// Day 16 — "Spot potential": the carver sees the figure in the log, FAT people,
// not the whole river on day one, and the boy who arranged the chairs.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d16';
const IMG = {
  workshop: `${A}/bg-workshop.webp`,
  hall: `${A}/bg-hall.webp`,
  school: `${A}/bg-school.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  log: `${A}/log.webp`, // 198×516
  half: `${A}/half.webp`, // 195×452
  figure: `${A}/figure.webp`, // 189×516
  carver: `${A}/carver.webp`, // 423×500
  chairs: `${A}/chairs.webp`, // card 372×516
  keys: `${A}/keys.webp`, // 435×516
  greeter: `${A}/greeter.webp`, // 348×516
  director: `${A}/director.webp`, // 357×497
  river: `${A}/river.webp`, // card 387×516
};

const T = {
  en: { wood: 'Others see wood', become: 'He sees what it can become', talent: 'Talent: common', faith: 'Faithfulness: rare', fat: [['F', 'Faithful'], ['A', 'Available'], ['T', 'Teachable']], river: 'Not the whole river', small: 'A small responsibility first', bigger: 'Faithful in small → trusted with big', never: 'Never late', pupils: 'pupils', chairs: 'It started with chairs', look: 'Look past the rough wood' },
  fr: { wood: 'Les autres voient du bois', become: 'Lui voit ce que cela peut devenir', talent: 'Talent : courant', faith: 'Fidélité : rare', fat: [['F', 'Fidèle'], ['D', 'Disponible'], ['E', 'Éducable']], river: 'Pas toute la rivière', small: 'D’abord une petite responsabilité', bigger: 'Fidèle dans le petit → confié le grand', never: 'Jamais en retard', pupils: 'élèves', chairs: 'Tout a commencé avec des chaises', look: 'Voir au-delà du bois brut' },
  es: { wood: 'Otros ven madera', become: 'Él ve lo que puede llegar a ser', talent: 'Talento: común', faith: 'Fidelidad: rara', fat: [['F', 'Fiel'], ['D', 'Disponible'], ['E', 'Enseñable']], river: 'No todo el río', small: 'Primero una pequeña responsabilidad', bigger: 'Fiel en lo poco → confiado en lo mucho', never: 'Nunca tarde', pupils: 'alumnos', chairs: 'Empezó con las sillas', look: 'Mirar más allá de la madera' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9'];

export default function PotentialScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sCarve = between(t, -1, c.talent);
  const sFat = between(t, c.talent, c.river);
  const sRiver = between(t, c.river, c.ex);
  const sBoy = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const k1 = ramp(t, c.sees - 0.5, 1);
  const k2 = ramp(t, c.same - 0.5, 1);
  const school = ramp(t, c.fifteen - 0.3, 0.8);
  const pupils = Math.round(600 * clamp((t - c.fifteen) / 2.5));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : repérer le potentiel' : 'Animation: spot potential'}>
      <defs>
        <Glow id="s16glow" />
      </defs>

      {/* the carver sees the figure inside the log */}
      {sCarve > 0.01 && (
        <g opacity={sCarve}>
          <Bg href={IMG.workshop} />
          <Fig href={IMG.carver} w={423} h={500} x={190} H={280} />
          <circle cx="530" cy="250" r={110 * k2} fill="url(#s16glow)" />
          <Fig href={IMG.log} w={198} h={516} x={530} H={250} y={370} o={1 - k1} />
          <Fig href={IMG.half} w={195} h={452} x={530} H={220} y={370} o={k1 * (1 - k2)} />
          <Fig href={IMG.figure} w={189} h={516} x={530} H={250} y={370} o={k2} />
          <Chip text={L.wood} x={530} y={60} s={pop(t, c.sees - 1.5) * (1 - ramp(t, c.sees, 0.4))} fill="#8E99A6" size={16} />
          <Chip text={L.become} x={480} y={60} s={pop(t, c.sees + 0.2)} fill="#E09A12" size={15} />
        </g>
      )}

      {/* talent is common, faithfulness is rare — look for FAT people */}
      {sFat > 0.01 && (
        <g opacity={sFat}>
          <Bg href={IMG.room} />
          <Chip text={L.talent} x={210} y={60} s={pop(t, c.talent + 0.6)} fill="#8E99A6" size={17} />
          <Chip text={L.faith} x={530} y={60} s={pop(t, c.rare)} fill="#E09A12" size={17} />
          {L.fat.map(([letter, word], i) => {
            const s = pop(t, [c.f, c.a, c.t][i]);
            const x = 160 + i * 210;
            return s > 0 ? (
              <g key={i} transform={`translate(${x},210) scale(${s})`}>
                <rect x="-70" y="-80" width="140" height="160" rx="20" fill={COLORS[i]} />
                <text y="20" textAnchor="middle" fontSize="80" fontWeight="900" fill="#fff" fontFamily={FONT}>{letter}</text>
                <text y="62" textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff" fontFamily={FONT}>{word}</text>
              </g>
            ) : null;
          })}
        </g>
      )}

      {/* not the whole river on day one */}
      {sRiver > 0.01 && (
        <g opacity={sRiver}>
          <Bg href={IMG.room} />
          <Fig href={IMG.river} w={387} h={516} x={250} H={300} y={355} />
          <Chip text={L.river} x={530} y={80} s={pop(t, c.river + 0.5)} fill="#2563EB" size={17} />
          <Strike text={L.river} x={530} y={80} size={17} p={0} />
          <Chip text={L.small} x={530} y={150} s={pop(t, c.small)} fill="#1A7F43" size={14} />
          <Chip text={L.bigger} x={500} y={330} s={pop(t, c.bigger)} fill="#E09A12" size={13} />
        </g>
      )}

      {/* the boy who arranged the chairs */}
      {sBoy > 0.01 && (
        <g opacity={sBoy}>
          <Bg href={IMG.hall} o={1 - school} />
          <Bg href={IMG.school} o={school} />
          <Fig href={IMG.chairs} w={372} h={516} x={200} H={260} y={360} o={between(t, c.chairs, c.keys)} />
          <Fig href={IMG.keys} w={435} h={516} x={210} H={270} o={between(t, c.keys, c.welcome)} />
          <Chip text={`✓ ${L.never}`} x={540} y={90} s={pop(t, c.late) * (1 - school)} fill="#1A7F43" size={16} />
          <Fig href={IMG.greeter} w={348} h={516} x={210} H={270} o={between(t, c.welcome, c.fifteen)} />
          <Fig href={IMG.director} w={357} h={497} x={210} H={280} o={school} />
          {t > c.fifteen && (
            <g transform={`translate(540,150) scale(${pop(t, c.fifteen)})`}>
              <circle r="60" fill="#fff" stroke="#F76707" strokeWidth="6" />
              <text y="10" textAnchor="middle" fontSize="36" fontWeight="900" fill="#F76707" fontFamily={FONT}>{pupils}</text>
              <text y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#8A7B70" fontFamily={FONT}>{L.pupils}</text>
            </g>
          )}
          <Chip text={L.chairs} x={520} y={280} s={pop(t, c.started)} fill="#E09A12" size={15} />
          {t > c.started && <Confetti t={t} at={c.started + 0.2} x={520} y={260} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.workshop} />
          <circle cx="250" cy="250" r="120" fill="url(#s16glow)" />
          <Fig href={IMG.figure} w={189} h={516} x={250} H={260} y={370} />
          <Chip text={L.look} x={520} y={100} s={pop(t, c.remember + 0.6)} fill="#E09A12" size={17} />
          <Chip text={L.small} x={520} y={160} s={pop(t, c.remember + 3)} fill="#1A7F43" size={14} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
