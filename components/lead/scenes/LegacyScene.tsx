'use client';

// Day 21 — "Leave a legacy": the grandfather's baobab and fifty years of shade,
// legacy is people, seven trees in 1977, and the Baobab Leader finale.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d21';
const IMG = {
  sapling: `${A}/bg-sapling.webp`,
  shade: `${A}/bg-shade.webp`,
  hillside: `${A}/bg-hillside.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  plant: `${A}/plant.webp`, // 360×435
  children: `${A}/children.webp`, // 453×274
  seedlings: `${A}/seedlings.webp`, // card 363×435
  women: `${A}/women.webp`, // 471×407
  teach: `${A}/teach.webp`, // 303×388
  cast: `${A}/cast.webp`, // 594×435
  badge: `${A}/badge.webp`, // 351×429
};

const T = {
  en: { gone: 'What happens when you are gone?', years: 'years', shade: 'Trees whose shade you’ll never enjoy', not: ['Buildings', 'Money'], people: 'People', carry: 'They carry you further', seven: '7 trees · 1977', trained: 'Trained ordinary women', millions: 'Millions of trees', still: 'Still growing', leave: 'Legacy is what you leave in people', done: '21 days complete', baobab: 'Baobab Leader' },
  fr: { gone: 'Que se passe-t-il quand vous êtes parti ?', years: 'ans', shade: 'Planter des arbres dont on n’aura pas l’ombre', not: ['Bâtiments', 'Argent'], people: 'Des personnes', carry: 'Elles vous portent plus loin', seven: '7 arbres · 1977', trained: 'Des femmes ordinaires formées', millions: 'Des millions d’arbres', still: 'Ils grandissent encore', leave: 'L’héritage, c’est ce que vous laissez dans les gens', done: '21 jours terminés', baobab: 'Leader Baobab' },
  es: { gone: '¿Qué pasa cuando ya no estás?', years: 'años', shade: 'Árboles cuya sombra nunca disfrutarás', not: ['Edificios', 'Dinero'], people: 'Personas', carry: 'Te llevan más lejos', seven: '7 árboles · 1977', trained: 'Formó a mujeres comunes', millions: 'Millones de árboles', still: 'Siguen creciendo', leave: 'El legado es lo que dejas en las personas', done: '21 días completos', baobab: 'Líder Baobab' },
};

export default function LegacyScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.grandfather);
  const sTree = between(t, c.grandfather, c.people);
  const sPeople = between(t, c.people, c.ex);
  const sTrees = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const grown = ramp(t, c.fifty - 0.3, 1.5);
  const yrs = Math.round(50 * clamp((t - c.fifty + 0.3) / 1.5));
  const forest = clamp((t - c.millions) / 3);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : laisser un héritage' : 'Animation: leave a legacy'}>
      <defs>
        <Glow id="s21glow" />
      </defs>

      {/* the ultimate test */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.sapling} />
          <Chip text={L.gone} x={370} y={80} s={pop(t, c.gone)} fill="#7A4A12" size={18} />
        </g>
      )}

      {/* the grandfather plants a baobab — fifty years later */}
      {sTree > 0.01 && (
        <g opacity={sTree}>
          <Bg href={IMG.sapling} o={1 - grown} />
          <Bg href={IMG.shade} o={grown} />
          <Fig href={IMG.plant} w={360} h={435} x={220} H={260} o={1 - grown} />
          <Fig href={IMG.children} w={453} h={274} x={300} H={170} o={grown} />
          {t > c.fifty - 0.3 && t < c.legacy + 0.3 && (
            <g transform={`translate(590,100) scale(${pop(t, c.fifty - 0.3)})`}>
              <circle r="52" fill="#fff" stroke="#1A7F43" strokeWidth="6" />
              <text y="10" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1A7F43" fontFamily={FONT}>{yrs}</text>
              <text y="32" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5F6B78" fontFamily={FONT}>{L.years}</text>
            </g>
          )}
          <Chip text={L.shade} x={420} y={50} s={pop(t, c.legacy)} fill="#E09A12" size={15} />
        </g>
      )}

      {/* legacy is people */}
      {sPeople > 0.01 && (
        <g opacity={sPeople}>
          <Bg href={IMG.room} />
          {L.not.map((w, i) => (
            <g key={i}>
              <Chip text={w} x={150 + i * 190} y={80} s={pop(t, c.people + 0.4 + i * 0.6)} fill="#8E99A6" size={17} />
              <Strike text={w} x={150 + i * 190} y={80} size={17} p={ramp(t, c.people + 2 + i * 0.3, 0.3)} />
            </g>
          ))}
          <Chip text={L.people} x={570} y={80} s={pop(t, c.people + 3)} fill="#E09A12" size={22} />
          <circle cx="370" cy="270" r={150 * ramp(t, c.people + 3, 0.8)} fill="url(#s21glow)" />
          <Fig href={IMG.cast} w={594} h={435} x={370} H={240} s={pop(t, c.people + 3.4)} />
          <Chip text={L.carry} x={370} y={150} s={pop(t, c.carry)} fill="#1A7F43" size={16} />
        </g>
      )}

      {/* seven trees in 1977 */}
      {sTrees > 0.01 && (
        <g opacity={sTrees}>
          <Bg href={IMG.hillside} />
          <Fig href={IMG.seedlings} w={363} h={435} x={200} H={240} y={360} o={between(t, c.ex, c.trained)} />
          <Chip text={L.seven} x={540} y={90} s={pop(t, c.ex + 0.6) * (1 - ramp(t, c.trained, 0.4))} fill="#1A7F43" size={18} />
          <Fig href={IMG.women} w={471} h={407} x={230} H={240} o={between(t, c.trained, c.millions)} />
          <Fig href={IMG.teach} w={303} h={388} x={560} H={210} o={between(t, c.trained + 2, c.millions)} />
          <Chip text={L.trained} x={370} y={60} s={pop(t, c.trained + 0.6) * (1 - ramp(t, c.millions, 0.4))} fill="#6741D9" size={15} />
          {/* the forest grows */}
          {t > c.millions - 0.3 &&
            Array.from({ length: 36 }, (_, i) => {
              const k = clamp(forest * 1.6 - (i % 12) * 0.05);
              const x = 30 + (i % 12) * 62 + (Math.floor(i / 12) % 2) * 30;
              const y = 230 + Math.floor(i / 12) * 55;
              return k > 0 ? (
                <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
                  <rect x="-3" y="0" width="6" height="20" fill="#7A4A12" />
                  <circle cy="-6" r="18" fill={['#2F9E44', '#37B24D', '#1A7F43'][i % 3]} />
                </g>
              ) : null;
            })}
          <Chip text={L.millions} x={370} y={70} s={pop(t, c.millions + 0.5)} fill="#1A7F43" size={20} />
          <Chip text="Nobel 2004" x={370} y={130} s={pop(t, c.nobel)} fill="#E09A12" size={16} />
          <Chip text={L.still} x={370} y={185} s={pop(t, c.still)} fill="#2563EB" size={16} />
        </g>
      )}

      {/* closing: the Baobab Leader */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.shade} />
          <Fig href={IMG.cast} w={594} h={435} x={250} H={230} />
          <Chip text={L.leave} x={500} y={50} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.finished, 0.4))} fill="#E09A12" size={13} />
          <Chip text={`✓ ${L.done}`} x={570} y={50} s={pop(t, c.finished)} fill="#1A7F43" size={16} />
          {t > c.baobab - 0.3 && (
            <g transform={`translate(590,190) scale(${pop(t, c.baobab - 0.3)}) rotate(${Math.sin(t * 2) * 4})`}>
              <circle r="95" fill="url(#s21glow)" />
              <image href={IMG.badge} x="-66" y="-81" width="132" height="162" />
            </g>
          )}
          <Chip text={L.baobab} x={590} y={300} s={pop(t, c.baobab + 0.4)} fill="#7A4A12" size={18} />
          {t > c.baobab && <Confetti t={t} at={c.baobab + 0.2} x={590} y={190} />}
          {t > c.baobab + 1.6 && <Confetti t={t} at={c.baobab + 1.8} x={250} y={160} />}
          <Zuri t={t} at={c.now} x={680} y={330} size={80} />
        </g>
      )}
    </svg>
  );
}
