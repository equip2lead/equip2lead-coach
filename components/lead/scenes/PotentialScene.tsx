'use client';

// Day 16 — "Spot potential": the carver sees the figure in the log, FAT people,
// not the whole river on day one, and the boy who arranged the chairs.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d16';
const IMG = {
  carver2: `${A}/carver2.webp`, // the carver at work
  log: `${A}/log.webp`, // a rough log
  half: `${A}/half.webp`, // a figure coming out of the log
  figure: `${A}/figure.webp`, // the finished figure (portrait 640×960)
  carver: `${A}/carver.webp`, // the carver looking closely
  people: `${A}/people.webp`, // the characters together
  hall: `${A}/hall.webp`, // the community hall in Abidjan
  chairs: `${A}/chairs.webp`, // the boy arranging chairs
  keys: `${A}/keys.webp`, // the manager hands him the keys
  greeter: `${A}/greeter.webp`, // leading the welcome team
  director: `${A}/director.webp`, // fifteen years later
  school: `${A}/school.webp`, // his school
  cup: `${A}/cup.webp`, // a small cup by the river
};

/** A tall picture shown whole, over a soft blurred copy of itself. */
function Portrait({ href, o = 1, t, a }: { href: string; o?: number; t: number; a: number }) {
  const z = 1 + 0.06 * clamp((t - a) / 6);
  return (
    <g opacity={o}>
      <image href={href} x="-40" y="-40" width="820" height="460" preserveAspectRatio="xMidYMid slice" filter="url(#s16blur)" />
      <rect width="740" height="380" fill="#1B1410" opacity="0.35" />
      <g transform={`translate(370,190) scale(${z}) translate(-370,-190)`}>
        <image href={href} x="243" y="0" width="254" height="380" preserveAspectRatio="xMidYMid meet" />
      </g>
    </g>
  );
}

const T = {
  en: { center: 'A community centre · Abidjan', chairsL: 'Arranges the chairs, unasked', keysL: 'The keys to the hall', welcome: 'Leads the welcome team', same: 'Leaders see people this way', wood: 'Others see wood', become: 'He sees what it can become', talent: 'Talent: common', faith: 'Faithfulness: rare', fat: [['F', 'Faithful'], ['A', 'Available'], ['T', 'Teachable']], river: 'Not the whole river', small: 'A small responsibility first', bigger: 'Faithful in small → trusted with big', never: 'Never late', pupils: 'pupils', chairs: 'It started with chairs', look: 'Look past the rough wood' },
  fr: { center: 'Un centre communautaire · Abidjan', chairsL: 'Il range les chaises sans qu’on le lui demande', keysL: 'Les clés de la salle', welcome: 'Il dirige l’équipe d’accueil', same: 'Les leaders voient les gens ainsi', wood: 'Les autres voient du bois', become: 'Lui voit ce que cela peut devenir', talent: 'Talent : courant', faith: 'Fidélité : rare', fat: [['F', 'Fidèle'], ['D', 'Disponible'], ['E', 'Éducable']], river: 'Pas toute la rivière', small: 'D’abord une petite responsabilité', bigger: 'Fidèle dans le petit → confié le grand', never: 'Jamais en retard', pupils: 'élèves', chairs: 'Tout a commencé avec des chaises', look: 'Voir au-delà du bois brut' },
  es: { center: 'Un centro comunitario · Abiyán', chairsL: 'Ordena las sillas sin que se lo pidan', keysL: 'Las llaves del salón', welcome: 'Dirige el equipo de bienvenida', same: 'Los líderes ven así a las personas', wood: 'Otros ven madera', become: 'Él ve lo que puede llegar a ser', talent: 'Talento: común', faith: 'Fidelidad: rara', fat: [['F', 'Fiel'], ['D', 'Disponible'], ['E', 'Enseñable']], river: 'No todo el río', small: 'Primero una pequeña responsabilidad', bigger: 'Fiel en lo poco → confiado en lo mucho', never: 'Nunca tarde', pupils: 'alumnos', chairs: 'Empezó con las sillas', look: 'Mirar más allá de la madera' },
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

  const logAt = 2.4; // "…and sees a figure inside it"
  const pupils = Math.round(600 * clamp((t - c.fifteen - 0.3) / 2.5));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : repérer le potentiel' : 'Animation: spot potential'}>
      <defs>
        <Glow id="s16glow" />
        <filter id="s16blur">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* the carver sees the figure inside the log */}
      {sCarve > 0.01 && (
        <g opacity={sCarve}>
          <Shot href={IMG.carver2} t={t} a={0} b={logAt} o={between(t, -1, logAt)} fx={480} fy={190} />
          <Shot href={IMG.log} t={t} a={logAt} b={c.sees} o={between(t, logAt, c.sees)} fx={420} fy={220} z0={1.0} z1={1.08} />
          <Shot href={IMG.half} t={t} a={c.sees} b={c.same} o={between(t, c.sees, c.same)} fx={520} fy={200} z0={1.05} z1={1.12} />
          <Shot href={IMG.carver} t={t} a={c.same} b={c.talent} o={ramp(t, c.same - 0.35, 0.7)} fx={330} fy={180} />
          <Band at="bottom" />
          <Chip text={L.wood} x={370} y={340} s={pop(t, logAt + 0.6) * (1 - ramp(t, c.sees - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={`✨ ${L.become}`} x={370} y={340} s={pop(t, c.sees + 0.2) * (1 - ramp(t, c.same - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.same} x={370} y={340} s={pop(t, c.same + 0.3)} fill="#F76707" size={17} />
        </g>
      )}

      {/* talent is common, faithfulness is rare — look for FAT people */}
      {sFat > 0.01 && (
        <g opacity={sFat}>
          <Shot href={IMG.people} t={t} a={c.talent} b={c.river} fx={370} fy={170} z0={1.08} z1={1.0} />
          <rect width="740" height="380" fill="#1B1410" opacity={0.25 + 0.35 * ramp(t, c.fat - 0.4, 0.5)} />
          <Chip text={L.talent} x={210} y={44} s={pop(t, c.talent + 0.6)} fill="#5F6B78" size={17} />
          <Chip text={L.faith} x={530} y={44} s={pop(t, c.rare)} fill="#E09A12" size={17} />
          {t > c.rare && t < c.f && <Strike text={L.talent} x={210} y={44} size={17} p={ramp(t, c.rare + 0.4, 0.4)} />}
          {L.fat.map(([letter, word], i) => {
            const s = pop(t, [c.f, c.a, c.t][i]);
            const x = 160 + i * 210;
            return s > 0 ? (
              <g key={i} transform={`translate(${x},215) scale(${s})`}>
                <rect x="-70" y="-80" width="140" height="160" rx="20" fill={COLORS[i]} stroke="#fff" strokeWidth="4" />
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
          <Shot href={IMG.cup} t={t} a={c.river} b={c.ex} fx={460} fy={200} z0={1.0} z1={1.1} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.15" />
          <Chip text={L.river} x={560} y={60} s={pop(t, c.river + 0.5)} fill="#2563EB" size={17} />
          <Strike text={L.river} x={560} y={60} size={17} p={ramp(t, c.small - 0.3, 0.4)} />
          <Chip text={`✓ ${L.small}`} x={560} y={120} s={pop(t, c.small)} fill="#1A7F43" size={14} />
          <Band at="bottom" o={ramp(t, c.bigger - 0.3, 0.3)} />
          <Chip text={L.bigger} x={370} y={340} s={pop(t, c.bigger)} fill="#E09A12" size={16} />
        </g>
      )}

      {/* the boy who arranged the chairs */}
      {sBoy > 0.01 && (
        <g opacity={sBoy}>
          <Shot href={IMG.hall} t={t} a={c.ex} b={c.chairs} o={between(t, c.ex - 1, c.chairs)} fx={370} fy={220} />
          <Shot href={IMG.chairs} t={t} a={c.chairs} b={c.keys} o={between(t, c.chairs, c.keys)} fx={330} fy={200} />
          <Shot href={IMG.keys} t={t} a={c.keys} b={c.welcome} o={between(t, c.keys, c.welcome)} fx={420} fy={200} />
          <Shot href={IMG.greeter} t={t} a={c.welcome} b={c.fifteen} o={between(t, c.welcome, c.fifteen)} fx={330} fy={180} />
          <Shot href={IMG.director} t={t} a={c.fifteen} b={c.started} o={between(t, c.fifteen, c.started)} fx={300} fy={170} />
          <Shot href={IMG.school} t={t} a={c.started} b={c.remember} o={ramp(t, c.started - 0.35, 0.7)} fx={500} fy={200} z0={1.1} z1={1.0} />
          <Band at="bottom" />
          <Chip text={L.center} x={370} y={340} s={pop(t, c.ex + 0.8) * (1 - ramp(t, c.chairs - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.chairsL} x={370} y={340} s={pop(t, c.chairs + 0.3) * (1 - ramp(t, c.keys - 0.3, 0.3))} fill="#5F6B78" size={16} />
          <Chip text={`🔑 ${L.keysL}`} x={370} y={340} s={pop(t, c.keys + 0.3) * (1 - ramp(t, c.late - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={`✓ ${L.never}`} x={370} y={340} s={pop(t, c.late) * (1 - ramp(t, c.welcome - 0.3, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={L.welcome} x={370} y={340} s={pop(t, c.welcome + 0.3) * (1 - ramp(t, c.fifteen - 0.3, 0.3))} fill="#F76707" size={17} />
          {t > c.fifteen && t < c.remember && (
            <g transform={`translate(640,95) scale(${pop(t, c.fifteen)})`}>
              <circle r="56" fill="#fff" stroke="#F76707" strokeWidth="6" />
              <text y="10" textAnchor="middle" fontSize="34" fontWeight="900" fill="#F76707" fontFamily={FONT}>{pupils}</text>
              <text y="32" textAnchor="middle" fontSize="13" fontWeight="800" fill="#8A7B70" fontFamily={FONT}>{L.pupils}</text>
            </g>
          )}
          <Chip text={L.chairs} x={370} y={340} s={pop(t, c.started + 0.2)} fill="#E09A12" size={18} />
          {t > c.started && <Confetti t={t} at={c.started + 0.4} x={370} y={160} />}
        </g>
      )}

      {/* closing: the finished figure */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Portrait href={IMG.figure} t={t} a={c.remember} />
          <Band at="bottom" />
          <Chip text={L.look} x={370} y={340} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.remember + 3.2, 0.3))} fill="#E09A12" size={18} />
          <Chip text={L.small} x={370} y={340} s={pop(t, c.remember + 3.5)} fill="#1A7F43" size={17} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
