'use client';

// Day 15 — "Think like a multiplier": add vs multiply, the mango seed and the orchard,
// the candle, four generations, and Mama Esther's savings groups.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d15';
const IMG = {
  orchard: `${A}/bg-orchard.webp`,
  circle: `${A}/bg-circle.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  seed: `${A}/seed.webp`, // 144×312
  sprout: `${A}/sprout.webp`, // card 189×522
  tree: `${A}/tree.webp`, // card 243×522
  candle: `${A}/candle.webp`, // card 159×522
  candle2: `${A}/candle2.webp`, // card 165×522
  candles: `${A}/candles.webp`, // card 192×522
  lead: `${A}/esther-lead.webp`, // card 378×522
  train: `${A}/esther-train.webp`, // card 384×522
  newleaders: `${A}/newleaders.webp`, // card 459×522
  passing: `${A}/passing.webp`, // 840×485
};

const T = {
  en: { add: 'Add', mult: 'Multiply', orchard: 'One seed → an orchard', loses: 'Loses nothing', brighter: 'The room is brighter', gens: ['Teacher', 'Student', 'Faithful people', 'Others'], g4: '4 generations', you: 'You reproduce what you are', groups: 'groups', leadsNone: 'She leads none of them', pour: 'Pour into others' },
  fr: { add: 'Additionner', mult: 'Multiplier', orchard: 'Un noyau → un verger', loses: 'Ne perd rien', brighter: 'La pièce est plus éclairée', gens: ['Le maître', 'L’élève', 'Personnes fidèles', 'Les autres'], g4: '4 générations', you: 'On reproduit ce que l’on est', groups: 'groupes', leadsNone: 'Elle n’en dirige aucun', pour: 'Verser dans les autres' },
  es: { add: 'Sumar', mult: 'Multiplicar', orchard: 'Una semilla → un huerto', loses: 'No pierde nada', brighter: 'La habitación brilla más', gens: ['Maestro', 'Alumno', 'Personas fieles', 'Otros'], g4: '4 generaciones', you: 'Reproduces lo que eres', groups: 'grupos', leadsNone: 'No dirige ninguno', pour: 'Verter en otros' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75'];

export default function MultiplyScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.seed);
  const sSeed = between(t, c.seed, c.candle);
  const sCandle = between(t, c.candle, c.rule);
  const sGen = between(t, c.rule, c.ex);
  const sEsther = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  // multiplication tree: 1 → 4 → 16
  const lv1 = ramp(t, c.four, 0.8);
  const lv2 = ramp(t, c.four + 1.6, 0.8);
  const groups = Math.round(1 + 39 * clamp((t - c.ten) / 2.2));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : penser en multiplicateur' : 'Animation: think like a multiplier'}>
      <defs>
        <Glow id="s15glow" />
      </defs>

      {/* add vs multiply */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.room} />
          <Chip text={L.add} x={170} y={50} s={pop(t, c.hundred)} fill="#8E99A6" size={18} />
          {Array.from({ length: 100 }, (_, i) => (
            <circle key={i} cx={60 + (i % 10) * 24} cy={95 + Math.floor(i / 10) * 24} r="8" fill="#8E99A6" opacity={clamp((t - c.hundred - i * 0.02) / 0.2)} />
          ))}
          <Chip text={L.mult} x={540} y={50} s={pop(t, c.four)} fill="#F76707" size={18} />
          <circle cx="540" cy="110" r={14 * pop(t, c.four)} fill="#F76707" />
          {[0, 1, 2, 3].map((i) => {
            const x1 = 420 + i * 80;
            return (
              <g key={i} opacity={lv1}>
                <line x1="540" y1="110" x2={x1} y2="200" stroke="#F76707" strokeWidth="3" />
                <circle cx={x1} cy="200" r="11" fill="#1A7F43" />
                {[0, 1, 2, 3].map((j) => {
                  const x2 = x1 - 30 + j * 20;
                  return (
                    <g key={j} opacity={lv2}>
                      <line x1={x1} y1="200" x2={x2} y2="290" stroke="#1A7F43" strokeWidth="2" />
                      <circle cx={x2} cy="290" r="7" fill="#6741D9" />
                    </g>
                  );
                })}
              </g>
            );
          })}
          {lv2 > 0.5 && <text x="540" y="345" textAnchor="middle" fontSize="28" fontWeight="900" fill="#6741D9" fontFamily={FONT}>1 → 4 → 16 → …</text>}
        </g>
      )}

      {/* the mango seed becomes an orchard */}
      {sSeed > 0.01 && (
        <g opacity={sSeed}>
          <Bg href={IMG.room} />
          {t > c.orchard - 0.5 &&
            Array.from({ length: 9 }, (_, i) => {
              const row = Math.floor(i / 5);
              const x = 90 + (i % 5) * 140 + row * 70;
              return <Fig key={i} href={IMG.tree} w={243} h={522} x={x} H={row ? 190 : 150} y={row ? 380 : 290} s={pop(t, c.orchard - 0.5 + i * 0.12)} />;
            })}
          <Fig href={IMG.seed} w={144} h={312} x={370} H={150} y={330} o={between(t, c.seed, c.tree - 1)} />
          <Fig href={IMG.sprout} w={189} h={522} x={370} H={230} y={350} o={between(t, c.tree - 1, c.tree + 0.3)} />
          <Fig href={IMG.tree} w={243} h={522} x={370} H={290} y={360} o={between(t, c.tree + 0.3, c.orchard - 0.3)} />
          {t > c.hundreds &&
            Array.from({ length: 10 }, (_, i) => {
              const k = clamp((t - c.hundreds - i * 0.15) / 0.8);
              return k > 0 ? <ellipse key={i} cx={370 + Math.cos(i) * (60 + i * 14)} cy={170 + Math.sin(i * 1.7) * 60 + 30 * k} rx="12" ry="16" fill="#F59F00" opacity={1 - ramp(t, c.orchard, 0.5)} /> : null;
            })}
          <Chip text={L.orchard} x={370} y={50} s={pop(t, c.orchard)} fill="#1A7F43" size={20} />
        </g>
      )}

      {/* the candle */}
      {sCandle > 0.01 && (
        <g opacity={sCandle}>
          <rect width="740" height="380" fill="#1B1410" />
          <circle cx="370" cy="200" r={120 + 220 * ramp(t, c.brighter, 1.2)} fill="url(#s15glow)" opacity={0.5 + 0.4 * ramp(t, c.brighter, 1)} />
          <Fig href={IMG.candle} w={159} h={522} x={370} H={260} y={350} o={between(t, c.candle, c.lights + 0.3)} />
          <Fig href={IMG.candle2} w={165} h={522} x={370} H={260} y={350} o={between(t, c.lights + 0.3, c.brighter)} />
          <Fig href={IMG.candles} w={192} h={522} x={370} H={260} y={350} o={ramp(t, c.brighter, 0.6)} />
          <Chip text={L.loses} x={590} y={120} s={pop(t, c.lights + 1)} fill="#E09A12" size={17} />
          <Chip text={L.brighter} x={590} y={185} s={pop(t, c.brighter + 0.5)} fill="#F76707" size={15} />
        </g>
      )}

      {/* four generations — and you reproduce what you are */}
      {sGen > 0.01 && (
        <g opacity={sGen}>
          <Bg href={IMG.room} />
          {L.gens.map((w, i) => {
            const s = pop(t, c.count + i * 0.9);
            const x = 110 + i * 175;
            return s > 0 ? (
              <g key={i}>
                <g transform={`translate(${x},110) scale(${s})`}>
                  <circle r="40" fill={COLORS[i]} stroke="#fff" strokeWidth="4" />
                  <text y="12" textAnchor="middle" fontSize="32" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
                </g>
                <Chip text={w} x={x} y={175} s={s} fill={COLORS[i]} size={13} />
                {i < 3 && <text x={x + 88} y="118" textAnchor="middle" fontSize="30" fontWeight="900" fill="#8A7B70" opacity={s} fontFamily={FONT}>→</text>}
              </g>
            ) : null;
          })}
          <Chip text={L.g4} x={370} y={215} s={pop(t, c.g4)} fill="#E09A12" size={17} />
          <Fig href={IMG.passing} w={840} h={485} x={370} H={135} y={380} o={ramp(t, c.rule, 0.6) * (1 - ramp(t, c.only - 0.3, 0.4))} />
          <Chip text={L.you} x={370} y={300} s={pop(t, c.only)} fill="#3F4A5A" size={18} />
        </g>
      )}

      {/* Mama Esther's savings groups */}
      {sEsther > 0.01 && (
        <g opacity={sEsther}>
          <Bg href={IMG.circle} />
          <Fig href={IMG.lead} w={378} h={522} x={200} H={270} y={360} o={between(t, c.ex, c.trained)} />
          <Fig href={IMG.train} w={384} h={522} x={200} H={270} y={360} o={between(t, c.trained, c.each)} />
          <Fig href={IMG.newleaders} w={459} h={522} x={210} H={270} y={360} o={ramp(t, c.each - 0.3, 0.6)} />
          <Chip text="12" x={520} y={80} s={pop(t, c.ex + 1.5) * (1 - ramp(t, c.trained, 0.4))} fill="#5F6B78" size={20} />
          <Chip text="× 3" x={520} y={80} s={pop(t, c.trained)} fill="#F76707" size={20} />
          {t > c.ten && (
            <g transform={`translate(560,170) scale(${pop(t, c.ten)})`}>
              <circle r="54" fill="#fff" stroke="#1A7F43" strokeWidth="6" />
              <text y="10" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1A7F43" fontFamily={FONT}>{groups}+</text>
              <text y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5F6B78" fontFamily={FONT}>{L.groups}</text>
            </g>
          )}
          <Chip text={L.leadsNone} x={560} y={275} s={pop(t, c.ten + 2.5)} fill="#E09A12" size={15} />
          <Chip text={L.mult} x={560} y={330} s={pop(t, c.mult)} fill="#F76707" size={20} />
          {t > c.mult && <Confetti t={t} at={c.mult + 0.2} x={560} y={300} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.circle} />
          <Fig href={IMG.passing} w={840} h={485} x={300} H={230} />
          <Chip text={L.pour} x={560} y={90} s={pop(t, c.askc + 1)} fill="#1A7F43" size={17} />
          <Chip text={L.mult} x={560} y={40} s={pop(t, c.remember + 0.6)} fill="#F76707" size={18} />
          <Zuri t={t} at={c.now} x={670} y={300} size={90} />
        </g>
      )}
    </svg>
  );
}
