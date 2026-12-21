'use client';

// Day 15 — "Think like a multiplier": add vs multiply, the mango seed and the orchard,
// the candle, four generations, and Mama Esther's savings groups.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d15';
const IMG = {
  seed: `${A}/seed.webp`,
  sprout: `${A}/sprout.webp`,
  tree: `${A}/tree.webp`,
  mangoes: `${A}/mangoes.webp`, // hundreds of mangoes
  orchard: `${A}/orchard.webp`,
  candle: `${A}/candle.webp`,
  candles: `${A}/candles.webp`, // one candle lights the next
  passing: `${A}/passing.webp`, // four generations passing it on
  lead: `${A}/esther-lead.webp`, // Mama Esther and her first group
  train: `${A}/esther-train.webp`, // training three to keep the books
  newleader: `${A}/newleader.webp`, // one of them leads her own group
  groups: `${A}/groups.webp`, // many groups, Esther leads none
};

const T = {
  en: { add: 'Add', mult: 'Multiply', orchard: 'One seed → an orchard', hundreds: 'Hundreds of mangoes · each with a seed', lights: 'It lights another…', twelve: '12 women · Lusaka', trained: 'Trains 3 to lead', each: 'Each starts a new group', loses: 'Loses nothing', brighter: 'The room is brighter', gens: ['Teacher', 'Student', 'Faithful people', 'Others'], g4: '4 generations', you: 'You reproduce what you are', groups: 'groups', leadsNone: 'She leads none of them', pour: 'Pour into others' },
  fr: { add: 'Additionner', mult: 'Multiplier', orchard: 'Un noyau → un verger', hundreds: 'Des centaines de mangues · chacune a son noyau', lights: 'Elle en allume une autre…', twelve: '12 femmes · Lusaka', trained: 'Elle en forme 3', each: 'Chacune lance un groupe', loses: 'Ne perd rien', brighter: 'La pièce est plus éclairée', gens: ['Le maître', 'L’élève', 'Personnes fidèles', 'Les autres'], g4: '4 générations', you: 'On reproduit ce que l’on est', groups: 'groupes', leadsNone: 'Elle n’en dirige aucun', pour: 'Verser dans les autres' },
  es: { add: 'Sumar', mult: 'Multiplicar', orchard: 'Una semilla → un huerto', hundreds: 'Cientos de mangos · cada uno con semilla', lights: 'Enciende otra…', twelve: '12 mujeres · Lusaka', trained: 'Forma a 3 para dirigir', each: 'Cada una abre un grupo', loses: 'No pierde nada', brighter: 'La habitación brilla más', gens: ['Maestro', 'Alumno', 'Personas fieles', 'Otros'], g4: '4 generaciones', you: 'Reproduces lo que eres', groups: 'grupos', leadsNone: 'No dirige ninguno', pour: 'Verter en otros' },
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
  const groups = Math.round(1 + 39 * clamp((t - c.ten - 0.3) / 2.2));
  const sprout = c.tree - 0.4;
  const grown = c.tree + 1.6;

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : penser en multiplicateur' : 'Animation: think like a multiplier'}>
      <defs>
        <Glow id="s15glow" />
      </defs>

      {/* add vs multiply */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.orchard} t={t} a={0} b={c.seed} fx={370} fy={200} z0={1.0} z1={1.06} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.66" />
          <Chip text={L.add} x={170} y={50} s={pop(t, c.hundred)} fill="#5F6B78" size={18} />
          {Array.from({ length: 100 }, (_, i) => (
            <circle key={i} cx={60 + (i % 10) * 24} cy={95 + Math.floor(i / 10) * 24} r="8" fill="#C7CED6" opacity={clamp((t - c.hundred - i * 0.02) / 0.2)} />
          ))}
          <Chip text={L.mult} x={540} y={50} s={pop(t, c.four)} fill="#F76707" size={18} />
          <circle cx="540" cy="110" r={14 * pop(t, c.four)} fill="#F76707" stroke="#fff" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => {
            const x1 = 420 + i * 80;
            return (
              <g key={i} opacity={lv1}>
                <line x1="540" y1="110" x2={x1} y2="200" stroke="#F76707" strokeWidth="3" />
                <circle cx={x1} cy="200" r="11" fill="#2FB36B" stroke="#fff" strokeWidth="2" />
                {[0, 1, 2, 3].map((j) => {
                  const x2 = x1 - 30 + j * 20;
                  return (
                    <g key={j} opacity={lv2}>
                      <line x1={x1} y1="200" x2={x2} y2="290" stroke="#2FB36B" strokeWidth="2" />
                      <circle cx={x2} cy="290" r="7" fill="#9775FA" />
                    </g>
                  );
                })}
              </g>
            );
          })}
          {lv2 > 0.5 && <text x="540" y="345" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily={FONT}>1 → 4 → 16 → …</text>}
        </g>
      )}

      {/* the mango seed becomes an orchard */}
      {sSeed > 0.01 && (
        <g opacity={sSeed}>
          <Shot href={IMG.seed} t={t} a={c.seed} b={sprout} o={between(t, c.seed - 1, sprout)} fx={420} fy={200} z0={1.0} z1={1.12} />
          <Shot href={IMG.sprout} t={t} a={sprout} b={grown} o={between(t, sprout, grown)} fx={420} fy={200} />
          <Shot href={IMG.tree} t={t} a={grown} b={c.hundreds + 1} o={between(t, grown, c.hundreds + 1)} fx={370} fy={170} z0={1.12} z1={1.0} />
          <Shot href={IMG.mangoes} t={t} a={c.hundreds + 1} b={c.orchard} o={between(t, c.hundreds + 1, c.orchard)} fx={200} fy={170} />
          <Shot href={IMG.orchard} t={t} a={c.orchard} b={c.candle} o={ramp(t, c.orchard - 0.35, 0.7)} fx={370} fy={200} z0={1.1} z1={1.0} />
          <Band at="bottom" />
          <Chip text={`🥭 ${L.hundreds}`} x={370} y={340} s={pop(t, c.hundreds + 1.2) * (1 - ramp(t, c.orchard - 0.3, 0.3))} fill="#E09A12" size={16} />
          <Chip text={L.orchard} x={370} y={340} s={pop(t, c.orchard)} fill="#1A7F43" size={20} />
        </g>
      )}

      {/* the candle */}
      {sCandle > 0.01 && (
        <g opacity={sCandle}>
          <Shot href={IMG.candle} t={t} a={c.candle} b={c.lights} o={between(t, c.candle - 1, c.lights)} fx={420} fy={170} z0={1.0} z1={1.1} />
          <Shot href={IMG.candles} t={t} a={c.lights} b={c.rule} o={ramp(t, c.lights - 0.35, 0.7)} fx={480} fy={200} z0={1.12} z1={1.0} />
          <rect width="740" height="380" fill="#FFB347" opacity={0.16 * ramp(t, c.brighter, 1.2)} style={{ mixBlendMode: 'screen' }} />
          <Band at="bottom" />
          <Chip text={L.lights} x={370} y={340} s={pop(t, c.lights + 0.4) * (1 - ramp(t, c.lights + 2.6, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.loses} x={370} y={340} s={pop(t, c.lights + 3) * (1 - ramp(t, c.brighter - 0.3, 0.3))} fill="#E09A12" size={18} />
          <Chip text={`✨ ${L.brighter}`} x={370} y={340} s={pop(t, c.brighter + 0.3)} fill="#F76707" size={18} />
        </g>
      )}

      {/* four generations — and you reproduce what you are */}
      {sGen > 0.01 && (
        <g opacity={sGen}>
          <Shot href={IMG.passing} t={t} a={c.rule} b={c.ex} fx={370} fy={200} z0={1.0} z1={1.08} />
          <Band at="top" o={ramp(t, c.count - 0.4, 0.4)} />
          {L.gens.map((w, i) => {
            const s = pop(t, c.count + i * 0.9);
            const x = 110 + i * 175;
            return s > 0 ? (
              <g key={i} transform={`translate(${x},44) scale(${s})`}>
                <rect x="-80" y="-22" width="162" height="44" rx="22" fill={COLORS[i]} stroke="#fff" strokeWidth="3" />
                <circle cx="-58" r="14" fill="#fff" />
                <text x="-58" y="6" textAnchor="middle" fontSize="16" fontWeight="900" fill={COLORS[i]} fontFamily={FONT}>{i + 1}</text>
                <text x="14" y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff" fontFamily={FONT}>{w}</text>
              </g>
            ) : null;
          })}
          <Band at="bottom" />
          <Chip text={L.g4} x={370} y={340} s={pop(t, c.g4) * (1 - ramp(t, c.only - 0.3, 0.3))} fill="#E09A12" size={18} />
          <Chip text={L.you} x={370} y={340} s={pop(t, c.only + 0.2)} fill="#3F4A5A" size={18} />
        </g>
      )}

      {/* Mama Esther's savings groups */}
      {sEsther > 0.01 && (
        <g opacity={sEsther}>
          <Shot href={IMG.lead} t={t} a={c.ex} b={c.trained} o={between(t, c.ex - 1, c.trained)} fx={400} fy={170} />
          <Shot href={IMG.train} t={t} a={c.trained} b={c.each} o={between(t, c.trained, c.each)} fx={330} fy={200} />
          <Shot href={IMG.newleader} t={t} a={c.each} b={c.ten} o={between(t, c.each, c.ten)} fx={400} fy={170} />
          <Shot href={IMG.groups} t={t} a={c.ten} b={c.remember} o={ramp(t, c.ten - 0.35, 0.7)} fx={500} fy={180} z0={1.1} z1={1.0} />
          <Band at="bottom" />
          <Chip text={L.twelve} x={370} y={340} s={pop(t, c.ex + 1.5) * (1 - ramp(t, c.trained - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={`× 3 · ${L.trained}`} x={370} y={340} s={pop(t, c.trained + 0.3) * (1 - ramp(t, c.each - 0.3, 0.3))} fill="#F76707" size={17} />
          <Chip text={L.each} x={370} y={340} s={pop(t, c.each + 0.3) * (1 - ramp(t, c.ten - 0.3, 0.3))} fill="#1A7F43" size={17} />
          {t > c.ten && (
            <g transform={`translate(640,95) scale(${pop(t, c.ten)})`}>
              <circle r="54" fill="#fff" stroke="#1A7F43" strokeWidth="6" />
              <text y="10" textAnchor="middle" fontSize="38" fontWeight="900" fill="#1A7F43" fontFamily={FONT}>{groups}+</text>
              <text y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#5F6B78" fontFamily={FONT}>{L.groups}</text>
            </g>
          )}
          <Chip text={L.leadsNone} x={370} y={340} s={pop(t, c.ten + 2.5) * (1 - ramp(t, c.mult - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={`× ${L.mult}`} x={370} y={340} s={pop(t, c.mult)} fill="#F76707" size={22} />
          {t > c.mult && <Confetti t={t} at={c.mult + 0.2} x={370} y={160} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.mangoes} t={t} a={c.remember} b={c.now + 2} fx={250} fy={170} z0={1.03} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.mult} x={370} y={340} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.askc + 0.7, 0.3))} fill="#F76707" size={19} />
          <Chip text={L.pour} x={370} y={340} s={pop(t, c.askc + 1)} fill="#1A7F43" size={19} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
