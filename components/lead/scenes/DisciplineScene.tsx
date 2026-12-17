'use client';

// Day 6 — "Discipline and excellence": the climber, one kick 10,000 times,
// talent without aim, a crisis reveals discipline, excellence, one thing a little better.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Chip, Confetti, FONT, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p1d6';
const IMG = {
  mountain: `${A}/bg-mountain.webp`, // drawn 740×536
  storm: `${A}/bg-storm.webp`, // 740×531
  yard: `${A}/bg-yard.webp`, // 740×547
  workshop: `${A}/bg-workshop.webp`, // 740×557
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  climb: `${A}/climb.webp`, // 526×696
  climbRain: `${A}/climb-rain.webp`, // 546×657
  kick: `${A}/kick.webp`, // 612×712
  tired: `${A}/tired.webp`, // 830×696
  nadia: `${A}/nadia-sew.webp`, // 658×696
  cleaner: `${A}/cleaner.webp`, // 582×744
  manager: `${A}/manager.webp`, // 600×744
  esther: `${A}/esther-cal.webp`, // 700×744
  miss: `${A}/arrow-miss.webp`, // 580×744
  hit: `${A}/arrow-hit.webp`, // 525×684
};

const T = {
  en: { feel: 'Feel like it or not', feelings: 'Feelings', discipline: 'Discipline', step: 'Step', good: 'Good days', bad: 'Bad days', once: '10,000 kicks × 1', times: '1 kick × 10,000', small: 'Small actions, every day', talent: 'Talent', aim: 'No aim', crisis: 'Crisis', reveals: 'reveals discipline', excellence: 'Excellence', name: 'Your work carries your name', perfection: 'Perfection', best: 'Your best', roles: ['The tailor', 'The cleaner', 'The manager'], better: 'A little better than yesterday', yesterday: 'Yesterday', today: 'Today', same: 'Same time, every day' },
  fr: { feel: 'Envie ou pas', feelings: 'Sentiments', discipline: 'Discipline', step: 'Pas', good: 'Bons jours', bad: 'Mauvais jours', once: '10 000 coups × 1', times: '1 coup × 10 000', small: 'Petites actions, chaque jour', talent: 'Talent', aim: 'Sans cible', crisis: 'Crise', reveals: 'révèle la discipline', excellence: 'Excellence', name: 'Votre travail porte votre nom', perfection: 'Perfection', best: 'Votre meilleur', roles: ['Le tailleur', 'L’agent d’entretien', 'Le responsable'], better: 'Un peu mieux qu’hier', yesterday: 'Hier', today: 'Aujourd’hui', same: 'Même heure, chaque jour' },
  es: { feel: 'Con ganas o sin ganas', feelings: 'Sentimientos', discipline: 'Disciplina', step: 'Paso', good: 'Días buenos', bad: 'Días malos', once: '10 000 patadas × 1', times: '1 patada × 10 000', small: 'Pequeñas acciones, cada día', talent: 'Talento', aim: 'Sin blanco', crisis: 'Crisis', reveals: 'revela la disciplina', excellence: 'Excelencia', name: 'Tu trabajo lleva tu nombre', perfection: 'Perfección', best: 'Tu mejor', roles: ['El sastre', 'La limpiadora', 'El gerente'], better: 'Un poco mejor que ayer', yesterday: 'Ayer', today: 'Hoy', same: 'Misma hora, cada día' },
};

export default function DisciplineScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sClimb = between(t, -1, c.kicks);
  const sKick = between(t, c.kicks, c.talent);
  const sAim = between(t, c.talent, c.crisis);
  const sCrisis = between(t, c.crisis, c.twin);
  const sExc = between(t, c.twin, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  // climbing: the camera pans up the mountain while the steps count
  const climbP = clamp(t / Math.max(1, c.kicks - 0.5));
  const panY = -156 + 156 * climbP;
  const steps = Math.max(1, Math.floor(t / 0.7) + 1);
  const storm = between(t, c.bad - 0.2, c.kicks - 0.6, 0.6);
  const bob = Math.abs(Math.sin(t * 4.5)) * -6;

  // one kick 10,000 times
  const kickCount = Math.round(10000 * clamp((t - c.times) / Math.max(1, c.small - c.times)));
  const kickPulse = (t * 1.6) % 1;

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : discipline et excellence' : 'Animation: discipline and excellence'}>
      <defs>
        <Glow id="s6glow" />
      </defs>

      {/* the climber, step by step, on good days and bad */}
      {sClimb > 0.01 && (
        <g opacity={sClimb}>
          <image href={IMG.mountain} x="0" y={panY} width="740" height="536" />
          <image href={IMG.storm} x="0" y={panY} width="740" height="531" opacity={storm} />
          {storm > 0.01 &&
            Array.from({ length: 40 }, (_, i) => {
              const x = (i * 97 + t * 260) % 800 - 30;
              const y = (i * 53 + t * 700) % 420 - 20;
              return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 22} stroke="#CFE3F5" strokeWidth="2" opacity={0.6 * storm} />;
            })}
          <g transform={`translate(0,${bob})`}>
            <image href={IMG.climb} x="120" y="168" width="159" height="210" opacity={1 - storm} />
            <image href={IMG.climbRain} x="118" y="176" width="166" height="200" opacity={storm} />
          </g>
          <Chip text={`${L.step} ${steps}`} x={200} y={40} s={pop(t, 0.3)} fill="#1A7F43" size={16} />
          <Chip text={L.feel} x={560} y={40} s={pop(t, c.feel) * (1 - ramp(t, c.feelings, 0.4))} fill="#F76707" size={16} />
          {/* feelings go up and down; discipline stays steady */}
          {t > c.feelings && t < c.climber + 1 && (
            <g opacity={ramp(t, c.feelings, 0.5) * (1 - ramp(t, c.climber + 0.4, 0.5))}>
              <rect x="420" y="70" width="290" height="140" rx="16" fill="#fff" opacity="0.92" />
              <path d={`M440,140 ${Array.from({ length: 10 }, (_, i) => `Q${455 + i * 25},${i % 2 ? 90 : 190} ${470 + i * 25},140`).join(' ')}`} fill="none" stroke="#F76707" strokeWidth="4" strokeDasharray="600" strokeDashoffset={600 * (1 - ramp(t, c.feelings, 2))} />
              <line x1="440" y1="140" x2={440 + 250 * ramp(t, c.feelings + 1.5, 2)} y2="140" stroke="#1A7F43" strokeWidth="6" strokeLinecap="round" />
              <text x="440" y="92" fontSize="14" fontWeight="800" fill="#F76707" fontFamily={FONT}>{L.feelings}</text>
              <text x="690" y="200" textAnchor="end" fontSize="14" fontWeight="800" fill="#1A7F43" fontFamily={FONT}>{L.discipline}</text>
            </g>
          )}
          <Chip text={L.good} x={500} y={330} s={pop(t, c.bad - 1.2)} fill="#E09A12" size={16} />
          <Chip text={L.bad} x={640} y={330} s={pop(t, c.bad)} fill="#3F4A5A" size={16} />
        </g>
      )}

      {/* one kick, 10,000 times */}
      {sKick > 0.01 && (
        <g opacity={sKick}>
          <image href={IMG.yard} x="0" y="-150" width="740" height="547" />
          <g opacity={1 - ramp(t, c.small - 0.3, 0.5)}>
            <image href={IMG.kick} x="250" y="135" width="210" height="244" />
            {t > c.times && <circle cx="440" cy="150" r={10 + 40 * kickPulse} fill="none" stroke="#FFD15C" strokeWidth="4" opacity={1 - kickPulse} />}
          </g>
          <g opacity={ramp(t, c.small - 0.3, 0.5)}>
            <image href={IMG.tired} x="180" y="140" width="286" height="240" />
          </g>
          <Chip text={L.once} x={600} y={90} s={pop(t, c.once)} fill="#8E99A6" size={16} />
          <Strike text={L.once} x={600} y={90} size={16} p={ramp(t, c.times, 0.4)} />
          <Chip text={L.times} x={600} y={150} s={pop(t, c.times)} fill="#E09A12" size={18} />
          {t > c.times && (
            <text x="600" y="225" textAnchor="middle" fontSize="44" fontWeight="900" fill="#fff" stroke="#7A4A12" strokeWidth="2" fontFamily={FONT}>
              {kickCount.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}
            </text>
          )}
          <Chip text={L.small} x={370} y={40} s={pop(t, c.small + 0.4)} fill="#1A7F43" size={17} />
        </g>
      )}

      {/* talent without discipline: no aim */}
      {sAim > 0.01 && (
        <g opacity={sAim}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <image href={IMG.miss} x="250" y="50" width="242" height="310" />
          <Chip text={L.talent} x={140} y={120} s={pop(t, c.talent)} fill="#2563EB" size={20} />
          <Chip text={L.aim} x={140} y={190} s={pop(t, c.aim)} fill="#DC2626" size={18} />
          {t > c.aim && <text x="620" y="200" textAnchor="middle" fontSize="70" fontWeight="900" fill="#DC2626" opacity={ramp(t, c.aim + 0.3, 0.4)} fontFamily={FONT}>✕</text>}
        </g>
      )}

      {/* a crisis does not create discipline — it reveals it */}
      {sCrisis > 0.01 && (
        <g opacity={sCrisis}>
          <image href={IMG.storm} x="0" y="-60" width="740" height="531" />
          {/* lightning flash */}
          <rect width="740" height="380" fill="#fff" opacity={0.7 * clamp(1 - Math.abs(t - c.crisis - 0.4) / 0.25)} />
          {Array.from({ length: 40 }, (_, i) => {
            const x = (i * 97 + t * 260) % 800 - 30;
            const y = (i * 53 + t * 700) % 420 - 20;
            return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 22} stroke="#CFE3F5" strokeWidth="2" opacity="0.6" />;
          })}
          <circle cx="250" cy="290" r={110 * ramp(t, c.reveals, 0.6)} fill="url(#s6glow)" />
          <image href={IMG.climbRain} x="165" y="176" width="166" height="200" />
          <Chip text={L.crisis} x={560} y={110} s={pop(t, c.crisis)} fill="#3F4A5A" size={20} />
          <Chip text={`→ ${L.reveals}`} x={560} y={180} s={pop(t, c.reveals)} fill="#1A7F43" size={17} />
          <image href={IMG.hit} x="490" y="225" width="110" height="143" opacity={ramp(t, c.reveals + 0.4, 0.5)} />
        </g>
      )}

      {/* excellence: your best, with what you have, wherever you are */}
      {sExc > 0.01 && (
        <g opacity={sExc}>
          <image href={IMG.workshop} x="0" y="-120" width="740" height="557" />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.35" />
          {/* twins */}
          <g opacity={1 - ramp(t, c.tailor - 0.4, 0.5)}>
            <Chip text={L.discipline} x={250} y={70} s={pop(t, c.twin)} fill="#1A7F43" size={20} />
            <Chip text={L.excellence} x={490} y={70} s={pop(t, c.twin + 0.8)} fill="#E09A12" size={20} />
            {t > c.twin + 1 && <text x="370" y="78" textAnchor="middle" fontSize="26" fill="#C2410C" fontFamily={FONT}>♥</text>}
            {/* a name plate */}
            {t > c.name && (
              <g transform={`translate(370,170) scale(${pop(t, c.name)})`}>
                <rect x="-190" y="-30" width="380" height="60" rx="10" fill="#7A4A12" />
                <rect x="-182" y="-22" width="364" height="44" rx="7" fill="#E09A12" />
                <text y="8" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily={FONT}>{L.name}</text>
              </g>
            )}
            <Chip text={L.perfection} x={250} y={270} s={pop(t, c.notperf)} fill="#8E99A6" size={18} />
            <Strike text={L.perfection} x={250} y={270} size={18} p={ramp(t, c.notperf + 0.6, 0.3)} />
            <Chip text={`${L.best} ✓`} x={490} y={270} s={pop(t, c.notperf + 1.4)} fill="#1A7F43" size={18} />
          </g>
          {/* the tailor, the cleaner, the manager */}
          {[
            { img: IMG.nadia, w: 215, h: 227, at: c.tailor },
            { img: IMG.cleaner, w: 190, h: 243, at: c.cleaner },
            { img: IMG.manager, w: 196, h: 243, at: c.manager },
          ].map((p, i) => {
            const s = pop(t, p.at) * (1 - ramp(t, c.choose - 0.3, 0.5));
            if (s === 0) return null;
            const x = 130 + i * 240;
            return (
              <g key={i}>
                <g transform={`translate(${x},380) scale(${s})`}>
                  <image href={p.img} x={-p.w / 2} y={-p.h} width={p.w} height={p.h} />
                </g>
                <Chip text={L.roles[i]} x={x} y={128} s={s} fill={['#F76707', '#2563EB', '#6741D9'][i]} size={15} />
                {i === 1 &&
                  [0, 1, 2].map((j) => {
                    const k = (t * 1.2 + j / 3) % 1;
                    return <path key={j} transform={`translate(${x - 60 + j * 55},${330 - 30 * k}) scale(${0.6 + k})`} d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3 Z" fill="#FFF6C2" opacity={1 - k} />;
                  })}
              </g>
            );
          })}
          <Chip text={L.excellence} x={370} y={42} s={pop(t, c.exc) * (1 - ramp(t, c.choose - 0.4, 0.4))} fill="#E09A12" size={22} />
          {t > c.exc && <Confetti t={t} at={c.exc + 0.2} x={370} y={160} />}
          {/* a little better than yesterday */}
          {t > c.choose - 0.3 && (
            <g opacity={ramp(t, c.choose - 0.3, 0.5)}>
              <rect x="220" y="130" width="300" height="200" rx="18" fill="#fff" opacity="0.94" />
              <rect x="285" y={300 - 110} width="60" height="110" rx="8" fill="#8E99A6" />
              <rect x="395" y={300 - 110 - 30 * ramp(t, c.choose + 0.8, 0.8)} width="60" height={110 + 30 * ramp(t, c.choose + 0.8, 0.8)} rx="8" fill="#1A7F43" />
              <text x="315" y="320" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5F6B78" fontFamily={FONT}>{L.yesterday}</text>
              <text x="425" y="320" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1A7F43" fontFamily={FONT}>{L.today}</text>
              <Chip text={L.better} x={370} y={100} s={pop(t, c.choose + 0.4)} fill="#F76707" size={17} />
            </g>
          )}
        </g>
      )}

      {/* closing: step by step; same time every day */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <image href={IMG.mountain} x="0" y="0" width="740" height="536" />
          <g opacity={1 - ramp(t, c.askc - 0.3, 0.6)}>
            <image href={IMG.climb} x={140 + 4 * Math.sin(t * 4)} y="168" width="159" height="210" />
          </g>
          <g opacity={ramp(t, c.askc - 0.3, 0.6)}>
            <image href={IMG.esther} x="40" y="140" width="226" height="240" />
          </g>
          <Chip text={L.discipline} x={560} y={110} s={pop(t, c.remember + 1)} fill="#1A7F43" size={20} />
          <Chip text={L.same} x={540} y={180} s={pop(t, c.askc + 2)} fill="#F76707" size={17} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
