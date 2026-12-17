'use client';

// Day 18 — "Give feedback that grows people": feedback is a gift, the gardener prunes,
// the three-by-three, praise in public and correct in private, the young cook.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, FONT, Fig, Glow, Strike, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d18';
const IMG = {
  garden: `${A}/bg-garden.webp`,
  kitchen: `${A}/bg-kitchen.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  prune: `${A}/prune.webp`, // 450×504
  before: `${A}/before.webp`, // 222×504
  after: `${A}/after.webp`, // card 222×504
  cook: `${A}/cook.webp`, // 306×471
  chef: `${A}/chef.webp`, // 459×504
  write: `${A}/write.webp`, // 339×477
  later: `${A}/cook-later.webp`, // 423×504
  praise: `${A}/praise.webp`, // 435×504
  private: `${A}/private.webp`, // 405×504
};

const T = {
  en: { gift: 'Feedback is a gift', silent: 'Silent is not kind — it is absent', grow: 'Cut to grow', cols: ['Done well', 'To improve', 'Next time'], specific: '“Your opening was clear”', job: '“Good job”', timely: 'Soon, not months later', publicPrivate: ['Praise in public', 'Correct in private'], well: ['Sauce', 'Timing', 'Clean kitchen'], improve: ['Salty rice', 'Cold plates', 'Ask for help'], next: ['Taste first', 'Warm the plates', 'Call me early'], today: 'Now she runs her own kitchen' },
  fr: { gift: 'Le retour est un cadeau', silent: 'Se taire n’est pas gentil — c’est être absent', grow: 'Couper pour faire grandir', cols: ['Bien fait', 'À améliorer', 'Prochaine fois'], specific: '« Ton introduction était claire »', job: '« Bon travail »', timely: 'Peu après, pas des mois plus tard', publicPrivate: ['Féliciter en public', 'Corriger en privé'], well: ['La sauce', 'Le timing', 'Cuisine propre'], improve: ['Riz trop salé', 'Assiettes froides', 'Demander de l’aide'], next: ['Goûter d’abord', 'Chauffer les assiettes', 'M’appeler tôt'], today: 'Elle dirige sa propre cuisine' },
  es: { gift: 'La retroalimentación es un regalo', silent: 'Callar no es amable: es estar ausente', grow: 'Cortar para crecer', cols: ['Bien hecho', 'A mejorar', 'Próxima vez'], specific: '«Tu inicio fue claro»', job: '«Buen trabajo»', timely: 'Pronto, no meses después', publicPrivate: ['Elogiar en público', 'Corregir en privado'], well: ['La salsa', 'El tiempo', 'Cocina limpia'], improve: ['Arroz salado', 'Platos fríos', 'Pedir ayuda'], next: ['Probar antes', 'Calentar platos', 'Llamarme pronto'], today: 'Hoy dirige su propia cocina' },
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

  const grown = ramp(t, c.cuts - 0.3, 1);
  const tips = ramp(t, c.specific - 0.3, 0.5);
  const list = (items: string[], x: number, at: number, color: string) =>
    items.map((w, i) => <Chip key={w} text={w} x={x} y={150 + i * 50} s={pop(t, at + 0.8 + i * 0.9)} fill={color} size={12} />);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : des retours qui font grandir' : 'Animation: feedback that grows people'}>
      <defs>
        <Glow id="s18glow" />
      </defs>

      {/* feedback is a gift */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.room} />
          <g transform={`translate(370,170) scale(${pop(t, 0.4)}) rotate(${Math.sin(t * 2) * 4})`}>
            <rect x="-70" y="-50" width="140" height="110" rx="10" fill="#F76707" />
            <rect x="-80" y="-70" width="160" height="34" rx="8" fill="#E8590C" />
            <rect x="-10" y="-70" width="20" height="130" fill="#FFD15C" />
            <path d="M0,-70 C-40,-110 -60,-70 0,-70 C60,-70 40,-110 0,-70 Z" fill="#FFD15C" />
          </g>
          <Chip text={L.gift} x={370} y={290} s={pop(t, 0.8)} fill="#1A7F43" size={20} />
          <Chip text={L.silent} x={370} y={345} s={pop(t, c.silent)} fill="#5F6B78" size={14} />
        </g>
      )}

      {/* the gardener prunes for growth */}
      {sGarden > 0.01 && (
        <g opacity={sGarden}>
          <Bg href={IMG.garden} />
          <Fig href={IMG.prune} w={450} h={504} x={200} H={270} />
          <circle cx="540" cy="260" r={110 * grown} fill="url(#s18glow)" />
          <Fig href={IMG.before} w={222} h={504} x={540} H={250} y={370} o={1 - grown} />
          <Fig href={IMG.after} w={222} h={504} x={540} H={250} y={370} o={grown} />
          <Chip text={L.grow} x={540} y={60} s={pop(t, c.cuts)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* three-by-three, then specific, timely, public/private */}
      {sGrid > 0.01 && (
        <g opacity={sGrid}>
          <Bg href={IMG.room} />
          <g opacity={1 - tips}>
            {L.cols.map((w, i) => {
              const at = [c.well, c.improve, c.actions][i];
              const x = 150 + i * 220;
              return (
                <g key={i}>
                  <Chip text={`3 × ${w}`} x={x} y={80} s={pop(t, at)} fill={COLS[i]} size={16} />
                  {[0, 1, 2].map((j) => (
                    <circle key={j} cx={x - 50 + j * 50} cy="170" r={20 * pop(t, at + 0.3 + j * 0.25)} fill={COLS[i]} opacity="0.85" />
                  ))}
                </g>
              );
            })}
          </g>
          {tips > 0 && (
            <g opacity={tips}>
              <Chip text={`✓ ${L.specific}`} x={230} y={70} s={pop(t, c.specific)} fill="#1A7F43" size={14} />
              <Chip text={L.job} x={530} y={70} s={pop(t, c.specific + 1.2)} fill="#8E99A6" size={14} />
              <Strike text={L.job} x={530} y={70} size={14} p={ramp(t, c.specific + 1.8, 0.3)} />
              <Chip text={`⏱ ${L.timely}`} x={370} y={125} s={pop(t, c.timely)} fill="#2563EB" size={14} />
              <Fig href={IMG.praise} w={435} h={504} x={200} H={200} s={pop(t, c.public)} />
              <Fig href={IMG.private} w={405} h={504} x={540} H={200} s={pop(t, c.public + 1.4)} />
              <Chip text={L.publicPrivate[0]} x={200} y={170} s={pop(t, c.public + 0.4)} fill="#E09A12" size={14} />
              <Chip text={L.publicPrivate[1]} x={540} y={170} s={pop(t, c.public + 1.8)} fill="#6741D9" size={14} />
            </g>
          )}
        </g>
      )}

      {/* the young cook */}
      {sCook > 0.01 && (
        <g opacity={sCook}>
          <Bg href={IMG.kitchen} />
          <Fig href={IMG.cook} w={306} h={471} x={150} H={240} o={between(t, c.ex, c.aside)} />
          <Fig href={IMG.chef} w={459} h={504} x={150} H={240} o={between(t, c.aside, c.wrote)} />
          <g opacity={between(t, c.w3 - 0.3, c.wrote + 1.5)}>
            <Chip text={L.cols[0]} x={330} y={95} s={pop(t, c.w3)} fill={COLS[0]} size={14} />
            {list(L.well, 330, c.w3, COLS[0])}
            <Chip text={L.cols[1]} x={490} y={95} s={pop(t, c.i3)} fill={COLS[1]} size={14} />
            {list(L.improve, 490, c.i3, COLS[1])}
            <Chip text={L.cols[2]} x={640} y={95} s={pop(t, c.next)} fill={COLS[2]} size={14} />
            {list(L.next, 640, c.next, COLS[2])}
          </g>
          <Fig href={IMG.write} w={339} h={477} x={150} H={240} o={between(t, c.wrote, c.today)} />
          <Fig href={IMG.later} w={423} h={504} x={250} H={260} o={ramp(t, c.today - 0.3, 0.6)} />
          <Chip text={L.today} x={540} y={110} s={pop(t, c.today + 0.5)} fill="#E09A12" size={15} />
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.room} />
          <Fig href={IMG.praise} w={435} h={504} x={170} H={230} />
          <Fig href={IMG.private} w={405} h={504} x={420} H={230} o={ramp(t, c.remember + 1.5, 0.6)} />
          <Chip text={L.publicPrivate[0]} x={170} y={120} s={pop(t, c.remember + 0.6)} fill="#E09A12" size={14} />
          <Chip text={L.publicPrivate[1]} x={420} y={120} s={pop(t, c.remember + 1.6)} fill="#6741D9" size={14} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
