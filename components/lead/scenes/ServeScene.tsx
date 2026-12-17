'use client';

// Day 11 — "Serve to lead": the leader is the one who serves, the host who eats last,
// shepherd · teacher · guide, and the coordinator who took off her shoes.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d11';
const IMG = {
  dining: `${A}/bg-dining.webp`,
  messy: `${A}/bg-messy.webp`,
  tidy: `${A}/bg-tidy.webp`,
  host: `${A}/host.webp`, // 375×615
  chief: `${A}/chief.webp`, // 342×602
  coord: `${A}/coord.webp`, // 387×615
  waiting: `${A}/waiting.webp`, // 390×615
  helping: `${A}/helping.webp`, // 399×615
  shepherd: `${A}/shepherd.webp`, // 372×615
  teacher: `${A}/teacher.webp`, // 336×513
  guide: `${A}/guide.webp`, // 348×584
};

const T = {
  en: { served: 'Gets served', serves: 'Serves', strength: 'Strength for others', last: 'Eats last', trust: 'Trust of the village', roles: ['Shepherd', 'Teacher', 'Guide'], roleSub: ['protects', 'grows', 'walks first'], shoes: 'Shoes off', people: 'people working', told: 'No one was told', because: 'You serve because you lead' },
  fr: { served: 'Se fait servir', serves: 'Sert', strength: 'Une force pour les autres', last: 'Mange en dernier', trust: 'La confiance du village', roles: ['Berger', 'Enseignant', 'Guide'], roleSub: ['protège', 'fait grandir', 'marche devant'], shoes: 'Chaussures retirées', people: 'personnes au travail', told: 'Personne n’a été prié', because: 'On sert parce qu’on dirige' },
  es: { served: 'Es servido', serves: 'Sirve', strength: 'Fuerza para los demás', last: 'Come el último', trust: 'La confianza del pueblo', roles: ['Pastor', 'Maestro', 'Guía'], roleSub: ['protege', 'hace crecer', 'va delante'], shoes: 'Sin zapatos', people: 'personas trabajando', told: 'Nadie tuvo que pedirlo', because: 'Sirves porque lideras' },
};
const COLORS = ['#1A7F43', '#2563EB', '#E09A12'];

export default function ServeScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.homes);
  const sHome = between(t, c.homes, c.three);
  const sRoles = between(t, c.three, c.ex);
  const sHall = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const flip = ramp(t, c.upside, 0.8);
  const tidy = ramp(t, c.five + 0.5, 1.8);
  const count = Math.round(30 * clamp((t - c.five) / 2.5));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : servir pour diriger' : 'Animation: serve to lead'}>
      <defs>
        <Glow id="s11glow" />
      </defs>

      {/* the world says the leader gets served — true leadership turns it upside down */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.dining} />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.25" />
          <Chip text={L.served} x={370} y={110} s={pop(t, 0.4) * (1 - flip)} fill="#8E99A6" size={20} />
          <Strike text={L.served} x={370} y={110} size={20} p={ramp(t, c.upside - 0.6, 0.4) * (1 - flip)} />
          <g transform={`translate(370,110) rotate(${180 * (1 - flip)})`} opacity={flip}>
            <Chip text={L.serves} x={0} y={0} s={1} fill="#1A7F43" size={24} />
          </g>
          <Chip text={L.strength} x={370} y={200} s={pop(t, c.weak + 1)} fill="#E09A12" size={18} />
          <Fig href={IMG.host} w={375} h={615} x={600} H={210} o={ramp(t, c.upside + 1, 0.6)} />
        </g>
      )}

      {/* the host serves first and eats last */}
      {sHome > 0.01 && (
        <g opacity={sHome}>
          <Bg href={IMG.dining} />
          <Fig href={IMG.host} w={375} h={615} x={200} H={290} />
          <Fig href={IMG.chief} w={342} h={602} x={540} H={270} o={ramp(t, c.chief - 0.3, 0.6)} />
          <Chip text={L.last} x={200} y={60} s={pop(t, c.last)} fill="#F76707" size={18} />
          {t > c.chief && <circle cx="540" cy="230" r={120 * ramp(t, c.chief, 0.8)} fill="url(#s11glow)" opacity="0.6" />}
          <Chip text={L.trust} x={540} y={70} s={pop(t, c.chief + 1.2)} fill="#1A7F43" size={17} />
        </g>
      )}

      {/* shepherd, teacher, guide */}
      {sRoles > 0.01 && (
        <g opacity={sRoles}>
          <Bg href={IMG.dining} />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.35" />
          {[
            { img: IMG.shepherd, w: 372, h: 615, at: c.shep },
            { img: IMG.teacher, w: 336, h: 513, at: c.teach },
            { img: IMG.guide, w: 348, h: 584, at: c.guide },
          ].map((p, i) => {
            const s = pop(t, p.at);
            const x = 130 + i * 240;
            return (
              <g key={i}>
                <Fig href={p.img} w={p.w} h={p.h} x={x} H={230} s={s} />
                <Chip text={L.roles[i]} x={x} y={70} s={s} fill={COLORS[i]} size={18} />
                <Chip text={L.roleSub[i]} x={x} y={115} s={pop(t, p.at + 0.6)} fill="#5F6B78" size={13} />
              </g>
            );
          })}
        </g>
      )}

      {/* the wedding hall */}
      {sHall > 0.01 && (
        <g opacity={sHall}>
          <Bg href={IMG.messy} o={1 - tidy} />
          <Bg href={IMG.tidy} o={tidy} />
          <Fig href={IMG.waiting} w={390} h={615} x={560} H={260} o={between(t, c.waiting, c.five + 0.2)} />
          <Fig href={IMG.helping} w={399} h={615} x={560} H={260} o={ramp(t, c.five, 0.6)} />
          <Fig href={IMG.coord} w={387} h={615} x={200} H={270} o={ramp(t, c.coord - 0.3, 0.6)} />
          <Chip text={L.shoes} x={200} y={70} s={pop(t, c.shoes)} fill="#C2410C" size={16} />
          {t > c.five && (
            <g transform={`translate(430,70) scale(${pop(t, c.five)})`}>
              <rect x="-110" y="-32" width="220" height="64" rx="16" fill="#1A7F43" />
              <text y="12" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily={FONT}>{count}</text>
              <text y="27" textAnchor="middle" fontSize="11" fontWeight="800" fill="#D9F2DF" fontFamily={FONT}>{L.people}</text>
            </g>
          )}
          <Chip text={`✓ ${L.told}`} x={430} y={140} s={pop(t, c.told)} fill="#E09A12" size={16} />
          {t > c.told && <Confetti t={t} at={c.told + 0.2} x={380} y={150} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.tidy} />
          <circle cx="210" cy="250" r="130" fill="url(#s11glow)" opacity="0.6" />
          <Fig href={IMG.coord} w={387} h={615} x={210} H={280} />
          <Chip text={L.because} x={500} y={110} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={17} />
          <Zuri t={t} at={c.now} x={660} y={310} />
        </g>
      )}
    </svg>
  );
}
