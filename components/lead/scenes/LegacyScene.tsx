'use client';

// Day 21 — "Leave a legacy": the grandfather's baobab and fifty years of shade,
// legacy is people, seven trees in 1977, and the Baobab Leader finale.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d21';
const IMG = {
  sapling: `${A}/sapling.webp`, // a young baobab by the village
  plant: `${A}/plant.webp`, // the grandfather planting
  children: `${A}/children.webp`, // children reading under the baobab
  story: `${A}/story.webp`, // the elder teaching under the old baobab
  cast: `${A}/cast.webp`, // the people we lead
  seven: `${A}/seven.webp`, // seven trees in a row
  teach: `${A}/teach.webp`, // teaching women to care for trees
  women: `${A}/women.webp`, // planting together
  hillside: `${A}/hillside.webp`, // a hillside of young trees
  badge: `${A}/badge.webp`, // the Baobab Leader medal (blank ribbon)
};

const T = {
  en: { plants: 'He plants a baobab', slow: 'It grows so slowly…', lessons: 'Fifty years later: lessons in its shade', care: 'Plant · care · teach others', gone: 'What happens when you are gone?', years: 'years', shade: 'Trees whose shade you’ll never enjoy', not: ['Buildings', 'Money'], people: 'People', carry: 'They carry you further', seven: '7 trees · 1977', trained: 'Trained ordinary women', millions: 'Millions of trees', still: 'Still growing', leave: 'Legacy is what you leave in people', done: '21 days complete', baobab: 'Baobab Leader' },
  fr: { plants: 'Il plante un baobab', slow: 'Il pousse si lentement…', lessons: 'Cinquante ans plus tard : l’école à son ombre', care: 'Planter · entretenir · enseigner', gone: 'Que se passe-t-il quand vous êtes parti ?', years: 'ans', shade: 'Planter des arbres dont on n’aura pas l’ombre', not: ['Bâtiments', 'Argent'], people: 'Des personnes', carry: 'Elles vous portent plus loin', seven: '7 arbres · 1977', trained: 'Des femmes ordinaires formées', millions: 'Des millions d’arbres', still: 'Ils grandissent encore', leave: 'L’héritage, c’est ce que vous laissez dans les gens', done: '21 jours terminés', baobab: 'Leader Baobab' },
  es: { plants: 'Planta un baobab', slow: 'Crece tan despacio…', lessons: 'Cincuenta años después: lecciones a su sombra', care: 'Plantar · cuidar · enseñar', gone: '¿Qué pasa cuando ya no estás?', years: 'años', shade: 'Árboles cuya sombra nunca disfrutarás', not: ['Edificios', 'Dinero'], people: 'Personas', carry: 'Te llevan más lejos', seven: '7 árboles · 1977', trained: 'Formó a mujeres comunes', millions: 'Millones de árboles', still: 'Siguen creciendo', leave: 'El legado es lo que dejas en las personas', done: '21 días completos', baobab: 'Líder Baobab' },
};

export default function LegacyScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.grandfather);
  const sTree = between(t, c.grandfather, c.people);
  const sPeople = between(t, c.people, c.ex);
  const sTrees = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const yrs = Math.round(50 * clamp((t - c.fifty) / 1.5));
  const care = c.trained + 3.6;
  const medal = ramp(t, c.finished - 0.35, 0.7);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : laisser un héritage' : 'Animation: leave a legacy'}>
      <defs>
        <Glow id="s21glow" />
        <filter id="s21blur">
          <feGaussianBlur stdDeviation="16" />
        </filter>
      </defs>

      {/* the ultimate test */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.sapling} t={t} a={0} b={c.grandfather} fx={480} fy={200} z0={1.0} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.gone} x={370} y={340} s={pop(t, c.gone)} fill="#7A4A12" size={18} />
        </g>
      )}

      {/* the grandfather plants a baobab — fifty years later */}
      {sTree > 0.01 && (
        <g opacity={sTree}>
          <Shot href={IMG.plant} t={t} a={c.grandfather} b={c.slowly} o={between(t, c.grandfather - 1, c.slowly)} fx={420} fy={200} />
          <Shot href={IMG.sapling} t={t} a={c.slowly} b={c.fifty} o={between(t, c.slowly, c.fifty)} fx={480} fy={220} z0={1.1} z1={1.0} />
          <Shot href={IMG.children} t={t} a={c.fifty} b={c.legacy} o={between(t, c.fifty, c.legacy)} fx={400} fy={200} />
          <Shot href={IMG.story} t={t} a={c.legacy} b={c.people} o={ramp(t, c.legacy - 0.35, 0.7)} fx={500} fy={220} z0={1.08} z1={1.0} />
          {t > c.fifty && t < c.legacy + 0.3 && (
            <g transform={`translate(650,90) scale(${pop(t, c.fifty)})`}>
              <circle r="50" fill="#fff" stroke="#1A7F43" strokeWidth="6" />
              <text y="10" textAnchor="middle" fontSize="36" fontWeight="900" fill="#1A7F43" fontFamily={FONT}>{yrs}</text>
              <text y="31" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5F6B78" fontFamily={FONT}>{L.years}</text>
            </g>
          )}
          <Band at="bottom" />
          <Chip text={`🌱 ${L.plants}`} x={370} y={340} s={pop(t, c.grandfather + 0.8) * (1 - ramp(t, c.slowly - 0.3, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={L.slow} x={370} y={340} s={pop(t, c.slowly + 0.2) * (1 - ramp(t, c.fifty - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={L.lessons} x={370} y={340} s={pop(t, c.fifty + 0.4) * (1 - ramp(t, c.legacy - 0.3, 0.3))} fill="#2563EB" size={16} />
          <Chip text={L.shade} x={370} y={340} s={pop(t, c.legacy + 0.2)} fill="#E09A12" size={17} />
        </g>
      )}

      {/* legacy is people */}
      {sPeople > 0.01 && (
        <g opacity={sPeople}>
          <Shot href={IMG.cast} t={t} a={c.people} b={c.ex} fx={370} fy={170} z0={1.08} z1={1.0} />
          <rect width="740" height="380" fill="#1B1410" opacity={0.55 * (1 - ramp(t, c.people + 3, 0.6))} />
          <g opacity={1 - ramp(t, c.people + 3.4, 0.4)}>
            {L.not.map((w, i) => (
              <g key={i}>
                <Chip text={w} x={270 + i * 200} y={150} s={pop(t, c.people + 0.4 + i * 0.6)} fill="#5F6B78" size={19} />
                <Strike text={w} x={270 + i * 200} y={150} size={19} p={ramp(t, c.people + 2 + i * 0.3, 0.3)} />
              </g>
            ))}
          </g>
          <Band at="bottom" o={ramp(t, c.people + 3, 0.4)} />
          <Chip text={`❤️ ${L.people}`} x={370} y={340} s={pop(t, c.people + 3.2) * (1 - ramp(t, c.carry - 0.3, 0.3))} fill="#E09A12" size={20} />
          <Chip text={L.carry} x={370} y={340} s={pop(t, c.carry)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* seven trees in 1977 */}
      {sTrees > 0.01 && (
        <g opacity={sTrees}>
          <Shot href={IMG.seven} t={t} a={c.ex} b={c.trained} o={between(t, c.ex - 1, c.trained)} fx={420} fy={230} z0={1.0} z1={1.1} />
          <Shot href={IMG.teach} t={t} a={c.trained} b={care} o={between(t, c.trained, care)} fx={500} fy={180} />
          <Shot href={IMG.women} t={t} a={care} b={c.millions} o={between(t, care, c.millions)} fx={370} fy={190} />
          <Shot href={IMG.hillside} t={t} a={c.millions} b={c.still} o={between(t, c.millions, c.still)} fx={370} fy={200} z0={1.1} z1={1.0} />
          <Shot href={IMG.women} t={t} a={c.still} b={c.remember} o={ramp(t, c.still - 0.35, 0.7)} fx={400} fy={180} />
          <Band at="bottom" />
          <Chip text={`🌳 ${L.seven}`} x={370} y={340} s={pop(t, c.ex + 0.6) * (1 - ramp(t, c.trained - 0.3, 0.3))} fill="#1A7F43" size={18} />
          <Chip text={L.trained} x={370} y={340} s={pop(t, c.trained + 0.4) * (1 - ramp(t, care - 0.3, 0.3))} fill="#6741D9" size={17} />
          <Chip text={L.care} x={370} y={340} s={pop(t, care + 0.2) * (1 - ramp(t, c.millions - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.millions} x={370} y={340} s={pop(t, c.millions + 0.3) * (1 - ramp(t, c.nobel - 0.3, 0.3))} fill="#1A7F43" size={19} />
          <Chip text="🏅 Nobel 2004" x={370} y={340} s={pop(t, c.nobel + 0.2) * (1 - ramp(t, c.still - 0.3, 0.3))} fill="#E09A12" size={18} />
          <Chip text={`✓ ${L.still}`} x={370} y={340} s={pop(t, c.still + 0.2)} fill="#2563EB" size={18} />
        </g>
      )}

      {/* closing: the Baobab Leader */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.children} t={t} a={c.remember} b={c.finished} o={1 - medal} fx={400} fy={200} z0={1.03} z1={1.1} />
          {medal > 0 && (
            <g opacity={medal}>
              <image href={IMG.badge} x="-40" y="-40" width="820" height="460" preserveAspectRatio="xMidYMid slice" filter="url(#s21blur)" />
              <rect width="740" height="380" fill="#1B1410" opacity="0.25" />
              <g transform={`translate(370,190) scale(${0.85 + 0.15 * pop(t, c.finished)}) translate(-370,-190)`}>
                <image href={IMG.badge} x="85" y="0" width="570" height="380" preserveAspectRatio="xMidYMid meet" />
                <text x="370" y="276" textAnchor="middle" fontSize="27" fontWeight="900" fill="#5A3608" letterSpacing="2" fontFamily={FONT} opacity={ramp(t, c.baobab, 0.5)}>
                  {L.baobab.toUpperCase()}
                </text>
              </g>
            </g>
          )}
          <Band at="bottom" o={1 - medal} />
          <Chip text={L.leave} x={370} y={340} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.finished - 0.3, 0.3))} fill="#E09A12" size={16} />
          <Chip text={`✓ ${L.done}`} x={370} y={36} s={pop(t, c.finished + 0.2)} fill="#1A7F43" size={17} />
          {t > c.baobab && <Confetti t={t} at={c.baobab + 0.2} x={250} y={150} />}
          {t > c.baobab + 0.8 && <Confetti t={t} at={c.baobab + 1} x={500} y={150} />}
          <Zuri t={t} at={c.now} x={680} y={320} size={80} />
        </g>
      )}
    </svg>
  );
}
