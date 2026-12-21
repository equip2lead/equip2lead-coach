'use client';

// Day 18 — "Give feedback that grows people": feedback is a gift, the gardener prunes,
// the three-by-three, praise in public and correct in private, the young cook.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, FONT, Glow, Shot, Strike, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d18';
const IMG = {
  garden: `${A}/garden.webp`,
  prune: `${A}/prune.webp`, // the elder pruning
  tomato: `${A}/tomato.webp`, // unpruned vs pruned
  praise: `${A}/praise.webp`, // praise in public
  private: `${A}/private.webp`, // correct in private
  kitchen: `${A}/kitchen.webp`, // the restaurant kitchen
  cook: `${A}/cook.webp`, // her first big meal
  chef: `${A}/chef.webp`, // the head chef takes her aside
  write: `${A}/write.webp`, // she writes it down
  later: `${A}/later.webp`, // she now trains others the same way
};

const T = {
  en: { gift: 'Feedback is a gift', silent: 'Silent is not kind — it is absent', grow: 'Cut to grow', cols: ['Done well', 'To improve', 'Next time'], specific: '“Your opening was clear”', job: '“Good job”', timely: 'Soon, not months later', publicPrivate: ['Praise in public', 'Correct in private'], well: ['Sauce', 'Timing', 'Clean kitchen'], improve: ['Salty rice', 'Cold plates', 'Ask for help'], next: ['Taste first', 'Warm the plates', 'Call me early'], today: 'Now she runs her own kitchen', first: 'Her first big meal · Addis Ababa', aside: 'The head chef takes her aside', wrote: 'She wrote it down' },
  fr: { gift: 'Le retour est un cadeau', silent: 'Se taire n’est pas gentil — c’est être absent', grow: 'Couper pour faire grandir', cols: ['Bien fait', 'À améliorer', 'Prochaine fois'], specific: '« Ton introduction était claire »', job: '« Bon travail »', timely: 'Peu après, pas des mois plus tard', publicPrivate: ['Féliciter en public', 'Corriger en privé'], well: ['La sauce', 'Le timing', 'Cuisine propre'], improve: ['Riz trop salé', 'Assiettes froides', 'Demander de l’aide'], next: ['Goûter d’abord', 'Chauffer les assiettes', 'M’appeler tôt'], today: 'Elle dirige sa propre cuisine', first: 'Son premier grand repas · Addis-Abeba', aside: 'Le chef la prend à part', wrote: 'Elle a tout noté' },
  es: { gift: 'La retroalimentación es un regalo', silent: 'Callar no es amable: es estar ausente', grow: 'Cortar para crecer', cols: ['Bien hecho', 'A mejorar', 'Próxima vez'], specific: '«Tu inicio fue claro»', job: '«Buen trabajo»', timely: 'Pronto, no meses después', publicPrivate: ['Elogiar en público', 'Corregir en privado'], well: ['La salsa', 'El tiempo', 'Cocina limpia'], improve: ['Arroz salado', 'Platos fríos', 'Pedir ayuda'], next: ['Probar antes', 'Calentar platos', 'Llamarme pronto'], today: 'Hoy dirige su propia cocina', first: 'Su primera gran comida · Adís Abeba', aside: 'El jefe la llama aparte', wrote: 'Lo anotó todo' },
};
const COLS = ['#1A7F43', '#F76707', '#2563EB'];

export default function FeedbackScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.gardener);
  const sGarden = between(t, c.gardener, c.three);
  const sGrid = between(t, c.three, c.ex);
  const sCook = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const tips = ramp(t, c.specific - 0.3, 0.5);
  const priv = c.public + 1.7;
  const busy = c.ex + 2.4; // "…her first big meal"
  const list = (items: string[], x: number, at: number, color: string) =>
    items.map((w, i) => <Chip key={w} text={w} x={x} y={74 + i * 38} s={pop(t, at + 0.8 + i * 0.9)} fill={color} size={12} />);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : des retours qui font grandir' : 'Animation: feedback that grows people'}>
      <defs>
        <Glow id="s18glow" />
        <linearGradient id="s18top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B1410" stopOpacity="0.8" />
          <stop offset="0.75" stopColor="#1B1410" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1B1410" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* feedback is a gift */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.garden} t={t} a={0} b={c.gardener} fx={370} fy={200} z0={1.0} z1={1.08} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.35" />
          <g transform={`translate(370,160) scale(${pop(t, 0.4)}) rotate(${Math.sin(t * 2) * 4})`}>
            <rect x="-70" y="-50" width="140" height="110" rx="10" fill="#F76707" stroke="#fff" strokeWidth="3" />
            <rect x="-80" y="-70" width="160" height="34" rx="8" fill="#E8590C" stroke="#fff" strokeWidth="3" />
            <rect x="-10" y="-70" width="20" height="130" fill="#FFD15C" />
            <path d="M0,-70 C-40,-110 -60,-70 0,-70 C60,-70 40,-110 0,-70 Z" fill="#FFD15C" />
          </g>
          <Band at="bottom" />
          <Chip text={`🎁 ${L.gift}`} x={370} y={340} s={pop(t, 0.8) * (1 - ramp(t, c.silent - 0.3, 0.3))} fill="#1A7F43" size={20} />
          <Chip text={L.silent} x={370} y={340} s={pop(t, c.silent)} fill="#5F6B78" size={16} />
        </g>
      )}

      {/* the gardener prunes for growth */}
      {sGarden > 0.01 && (
        <g opacity={sGarden}>
          <Shot href={IMG.prune} t={t} a={c.gardener} b={c.cuts} o={between(t, c.gardener - 1, c.cuts)} fx={500} fy={180} />
          <Shot href={IMG.tomato} t={t} a={c.cuts} b={c.three} o={ramp(t, c.cuts - 0.35, 0.7)} fx={370} fy={190} z0={1.0} z1={1.06} />
          <Band at="bottom" />
          <Chip text={`✂️ ${L.grow}`} x={370} y={340} s={pop(t, c.cuts + 0.3)} fill="#1A7F43" size={19} />
        </g>
      )}

      {/* three-by-three, then specific, timely, public/private */}
      {sGrid > 0.01 && (
        <g opacity={sGrid}>
          <Shot href={IMG.garden} t={t} a={c.three} b={c.public} o={1 - ramp(t, c.public - 0.35, 0.7)} fx={370} fy={200} />
          <rect width="740" height="380" fill="#1B1410" opacity={0.55 * (1 - ramp(t, c.public - 0.35, 0.7))} />
          <g opacity={1 - tips}>
            {L.cols.map((w, i) => {
              const at = [c.well, c.improve, c.actions][i];
              const x = 150 + i * 220;
              return (
                <g key={i}>
                  <Chip text={`3 × ${w}`} x={x} y={110} s={pop(t, at)} fill={COLS[i]} size={17} />
                  {[0, 1, 2].map((j) => (
                    <circle key={j} cx={x - 50 + j * 50} cy="200" r={20 * pop(t, at + 0.3 + j * 0.25)} fill={COLS[i]} stroke="#fff" strokeWidth="3" />
                  ))}
                </g>
              );
            })}
          </g>
          {tips > 0 && t < c.public && (
            <g opacity={tips * (1 - ramp(t, c.public - 0.35, 0.4))}>
              <Chip text={`✓ ${L.specific}`} x={370} y={110} s={pop(t, c.specific)} fill="#1A7F43" size={17} />
              <Chip text={L.job} x={370} y={170} s={pop(t, c.specific + 1.2)} fill="#5F6B78" size={16} />
              <Strike text={L.job} x={370} y={170} size={16} p={ramp(t, c.specific + 1.8, 0.3)} />
              <Chip text={`⏱ ${L.timely}`} x={370} y={250} s={pop(t, c.timely)} fill="#2563EB" size={17} />
            </g>
          )}
          <Shot href={IMG.praise} t={t} a={c.public} b={priv} o={between(t, c.public - 0.35, priv)} fx={330} fy={170} />
          <Shot href={IMG.private} t={t} a={priv} b={c.ex} o={between(t, priv, c.ex)} fx={400} fy={170} />
          <Band at="bottom" o={ramp(t, c.public - 0.3, 0.3)} />
          <Chip text={`👏 ${L.publicPrivate[0]}`} x={370} y={340} s={pop(t, c.public + 0.3) * (1 - ramp(t, priv - 0.3, 0.3))} fill="#E09A12" size={18} />
          <Chip text={`🤝 ${L.publicPrivate[1]}`} x={370} y={340} s={pop(t, priv + 0.2)} fill="#6741D9" size={18} />
        </g>
      )}

      {/* the young cook */}
      {sCook > 0.01 && (
        <g opacity={sCook}>
          <Shot href={IMG.kitchen} t={t} a={c.ex} b={busy} o={between(t, c.ex - 1, busy)} fx={500} fy={200} />
          <Shot href={IMG.cook} t={t} a={busy} b={c.aside} o={between(t, busy, c.aside)} fx={330} fy={180} />
          <Shot href={IMG.chef} t={t} a={c.aside} b={c.wrote} o={between(t, c.aside, c.wrote)} fx={420} fy={220} z0={1.0} z1={1.06} />
          <Shot href={IMG.write} t={t} a={c.wrote} b={c.today} o={between(t, c.wrote, c.today)} fx={400} fy={200} />
          <Shot href={IMG.later} t={t} a={c.today} b={c.remember} o={ramp(t, c.today - 0.35, 0.7)} fx={400} fy={180} />
          <g opacity={between(t, c.w3 - 0.3, c.wrote + 0.2)}>
            <rect width="740" height="210" fill="url(#s18top)" />
            <Chip text={L.cols[0]} x={130} y={32} s={pop(t, c.w3)} fill={COLS[0]} size={15} />
            {list(L.well, 130, c.w3, COLS[0])}
            <Chip text={L.cols[1]} x={370} y={32} s={pop(t, c.i3)} fill={COLS[1]} size={15} />
            {list(L.improve, 370, c.i3, COLS[1])}
            <Chip text={L.cols[2]} x={610} y={32} s={pop(t, c.next)} fill={COLS[2]} size={15} />
            {list(L.next, 610, c.next, COLS[2])}
          </g>
          <Band at="bottom" />
          <Chip text={L.first} x={370} y={340} s={pop(t, c.ex + 0.8) * (1 - ramp(t, c.aside - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.aside} x={370} y={340} s={pop(t, c.aside + 0.3) * (1 - ramp(t, c.w3 - 0.3, 0.3))} fill="#6741D9" size={17} />
          <Chip text={`✍️ ${L.wrote}`} x={370} y={340} s={pop(t, c.wrote + 0.2) * (1 - ramp(t, c.today - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={L.today} x={370} y={340} s={pop(t, c.today + 0.5)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.praise} t={t} a={c.remember} b={c.remember + 2.6} o={1 - ramp(t, c.remember + 2.3, 0.6)} fx={330} fy={170} />
          <Shot href={IMG.private} t={t} a={c.remember + 2.6} b={c.now + 2} o={ramp(t, c.remember + 2.3, 0.6)} fx={400} fy={170} z0={1.03} z1={1.1} />
          <Band at="bottom" />
          <Chip text={`👏 ${L.publicPrivate[0]}`} x={370} y={340} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.remember + 2.3, 0.3))} fill="#E09A12" size={18} />
          <Chip text={`🤝 ${L.publicPrivate[1]}`} x={370} y={340} s={pop(t, c.remember + 2.6)} fill="#6741D9" size={18} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
