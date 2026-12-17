'use client';

// Day 20 — "Build leaders, not followers": the mother eagle stirs the nest,
// four habits, four steps, and the bank manager who let his deputy present.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d20';
const IMG = {
  cliff: `${A}/bg-cliff.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  nest: `${A}/nest.webp`, // 400×432
  step: `${A}/step.webp`, // 417×393
  catch: `${A}/catch.webp`, // card 369×432
  soar: `${A}/soar.webp`, // 372×274
  manager: `${A}/manager.webp`, // 366×432
  present: `${A}/present.webp`, // 288×427
  help: `${A}/help.webp`, // 426×432
  promo: `${A}/promo.webp`, // 411×432
  proud: `${A}/proud.webp`, // 381×432
};

const T = {
  en: { followers: 'Followers who need you', leaders: 'Leaders who no longer do', auth: 'Real authority, not only tasks', habits: ['Give authority', 'Let them decide', 'Protect them when they fail', 'Celebrate their success'], steps: ['I do, you watch', 'We do it together', 'You do, I watch', 'You do it alone'], mistake: 'Small mistake → helped in private', promoted: 'Promoted', proudest: 'His proudest day', measure: 'How many no longer need you?' },
  fr: { followers: 'Des suiveurs qui ont besoin de vous', leaders: 'Des leaders qui n’en ont plus besoin', auth: 'Une vraie autorité, pas que des tâches', habits: ['Donner l’autorité', 'Les laisser décider', 'Les protéger quand ils échouent', 'Célébrer leurs succès'], steps: ['Je fais, tu regardes', 'Nous faisons ensemble', 'Tu fais, je regarde', 'Tu fais seul'], mistake: 'Petite erreur → aidée en privé', promoted: 'Promue', proudest: 'Son plus beau jour', measure: 'Combien n’ont plus besoin de vous ?' },
  es: { followers: 'Seguidores que te necesitan', leaders: 'Líderes que ya no', auth: 'Autoridad real, no solo tareas', habits: ['Dar autoridad', 'Dejarles decidir', 'Protegerlos cuando fallan', 'Celebrar su éxito'], steps: ['Yo hago, tú miras', 'Lo hacemos juntos', 'Tú haces, yo miro', 'Tú lo haces solo'], mistake: 'Pequeño error → ayuda en privado', promoted: 'Ascendida', proudest: 'Su día más feliz', measure: '¿Cuántos ya no te necesitan?' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#E09A12'];

export default function EmpowerScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.eagle);
  const sEagle = between(t, c.eagle, c.four);
  const sHabits = between(t, c.four, c.ex);
  const sBank = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const fly = clamp((t - c.below - 2) / 3);
  const steps = ramp(t, c.how - 0.3, 0.5);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : former des leaders' : 'Animation: build leaders, not followers'}>
      <defs>
        <Glow id="s20glow" />
      </defs>

      {/* followers who need you vs leaders who don't */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.room} />
          <Chip text={L.followers} x={370} y={90} s={pop(t, 0.4)} fill="#8E99A6" size={18} />
          <Strike text={L.followers} x={370} y={90} size={18} p={ramp(t, c.great, 0.3)} />
          <Chip text={L.leaders} x={370} y={160} s={pop(t, c.great + 0.4)} fill="#1A7F43" size={18} />
          <Chip text={L.auth} x={370} y={240} s={pop(t, c.empower)} fill="#E09A12" size={16} />
        </g>
      )}

      {/* the mother eagle */}
      {sEagle > 0.01 && (
        <g opacity={sEagle}>
          <Bg href={IMG.cliff} />
          <Fig href={IMG.nest} w={400} h={432} x={260} H={260} o={between(t, c.eagle, c.stirs)} />
          <g transform={`translate(${Math.sin(t * 14) * 3},0)`}>
            <Fig href={IMG.step} w={417} h={393} x={260} H={240} o={between(t, c.stirs, c.below)} />
          </g>
          <Fig href={IMG.catch} w={369} h={432} x={260} H={260} y={360} o={between(t, c.below, c.below + 2.2)} />
          {t > c.below + 1.8 && (
            <g transform={`translate(${120 + 560 * fly},${230 - 150 * fly + Math.sin(t * 3) * 10}) scale(${0.7 + 0.3 * fly})`} opacity={ramp(t, c.below + 1.8, 0.5)}>
              <image href={IMG.soar} x="-110" y="-81" width="220" height="162" />
            </g>
          )}
        </g>
      )}

      {/* four habits, then four steps */}
      {sHabits > 0.01 && (
        <g opacity={sHabits}>
          <Bg href={IMG.room} />
          <g opacity={1 - steps}>
            {L.habits.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={370} y={80 + i * 70} s={pop(t, [c.h1, c.h2, c.h3, c.h4][i])} fill={COLORS[i]} size={17} />)}
          </g>
          {steps > 0 &&
            L.steps.map((w, i) => {
              const s = pop(t, [c.st1, c.st2, c.st3, c.st4][i]);
              const x = 115 + i * 170;
              const h = 70 + i * 55;
              return s > 0 ? (
                <g key={i} opacity={steps}>
                  <rect x={x - 70} y={360 - h * s} width="140" height={h * s} rx="10" fill={COLORS[i]} />
                  <text x={x} y={360 - h * s + 40} textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
                  <Chip text={w} x={x} y={360 - h - 30} s={s} fill={COLORS[i]} size={13} />
                </g>
              ) : null;
            })}
        </g>
      )}

      {/* the bank manager and his deputy */}
      {sBank > 0.01 && (
        <g opacity={sBank}>
          <Bg href={IMG.room} />
          <Fig href={IMG.manager} w={366} h={432} x={200} H={260} o={between(t, c.ex, c.present)} />
          <Fig href={IMG.present} w={288} h={427} x={200} H={260} o={between(t, c.present, c.mistake + 1.5)} />
          <Fig href={IMG.help} w={426} h={432} x={220} H={250} o={between(t, c.mistake + 1.5, c.promoted)} />
          <Chip text={L.mistake} x={540} y={110} s={pop(t, c.mistake + 1.5) * (1 - ramp(t, c.promoted, 0.4))} fill="#6741D9" size={14} />
          <Fig href={IMG.promo} w={411} h={432} x={220} H={260} o={between(t, c.promoted, c.proudest)} />
          <Chip text={`✓ ${L.promoted}`} x={540} y={170} s={pop(t, c.promoted + 0.6)} fill="#1A7F43" size={18} />
          {t > c.promoted && <Confetti t={t} at={c.promoted + 0.8} x={540} y={170} />}
          <Fig href={IMG.proud} w={381} h={432} x={220} H={260} o={ramp(t, c.proudest - 0.3, 0.5)} />
          <Chip text={L.proudest} x={540} y={240} s={pop(t, c.proudest + 0.5)} fill="#E09A12" size={16} />
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.cliff} />
          <g transform={`translate(${250 + Math.sin(t * 0.8) * 60},${170 + Math.sin(t * 2) * 12})`}>
            <image href={IMG.soar} x="-120" y="-88" width="240" height="177" />
          </g>
          <Chip text={L.measure} x={500} y={300} s={pop(t, c.remember + 1)} fill="#1A7F43" size={16} />
          <Zuri t={t} at={c.now} x={660} y={110} />
        </g>
      )}
    </svg>
  );
}
