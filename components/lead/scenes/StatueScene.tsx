'use client';

// Day 2 — "Know who you are": the plaster statue that was gold inside.
// Everything is drawn from `t` (seconds into the recording), so pausing,
// scrubbing and replaying always show the right picture.

import type { SceneProps } from './types';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, at: number, dur = 0.6) => ease(clamp((t - at) / dur));
const pop = (t: number, at: number) => {
  // overshoot 0 → 1.15 → 1
  const x = clamp((t - at) / 0.45);
  return x === 0 ? 0 : x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - 0.15 * ((x - 0.6) / 0.4);
};

const LABELS = {
  en: ['Labels', 'Fear', 'Failures', "Others' opinions"],
  fr: ['Étiquettes', 'Peur', 'Échecs', "L'avis des autres"],
  es: ['Etiquetas', 'Miedo', 'Fracasos', 'Opiniones'],
};

// Plaster pieces that cover the statue (drawn in statue coordinates, statue centred at 0,0)
const CHUNKS: [string, number, number][] = [
  ['M-38,-118 L-6,-128 L10,-104 L-22,-92 Z', -1, -60],
  ['M10,-104 L36,-120 L42,-90 L16,-82 Z', 1, -40],
  ['M-46,-80 L-10,-86 L-14,-48 L-52,-44 Z', -1, -20],
  ['M-10,-86 L28,-80 L30,-44 L-14,-48 Z', 1, 10],
  ['M28,-80 L58,-70 L62,-36 L30,-44 Z', 1, 30],
  ['M-70,-40 L-14,-48 L-18,0 L-80,6 Z', -1, -30],
  ['M-14,-48 L30,-44 L34,4 L-18,0 Z', -1, 20],
  ['M30,-44 L74,-36 L82,8 L34,4 Z', 1, -10],
  ['M-80,6 L-18,0 L-22,46 L-96,46 Z', -1, 40],
  ['M-18,0 L34,4 L36,46 L-22,46 Z', 1, -30],
  ['M34,4 L82,8 L96,46 L36,46 Z', 1, 50],
];

const CRACKS = [
  'M-20,-110 L-12,-96 L-18,-84 L-8,-70',
  'M24,-96 L18,-80 L26,-64 L20,-50 L28,-34',
  'M-40,-30 L-28,-18 L-36,-4 L-24,10 L-30,26',
  'M10,-20 L20,-6 L12,8 L22,22 L16,40',
  'M50,-20 L58,-4 L52,10 L64,30',
];

function Statue({ gold }: { gold: boolean }) {
  // a seated figure on a plinth, centred at (0,0); plinth bottom at y=46
  const body = gold ? '#E9B23C' : '#B9B2A6';
  const shade = gold ? '#C98E1E' : '#9C958A';
  const hi = gold ? '#FFE08A' : '#CFC9BF';
  return (
    <g>
      <ellipse cx="0" cy="-104" rx="22" ry="24" fill={body} />
      <ellipse cx="-7" cy="-112" rx="7" ry="5" fill={hi} opacity="0.7" />
      <path d="M-30,-84 Q0,-94 30,-84 L54,-20 Q60,0 40,6 L-40,6 Q-60,0 -54,-20 Z" fill={body} />
      <path d="M-30,-84 Q-8,-90 0,-88 L-6,0 L-40,6 Q-60,0 -54,-20 Z" fill={hi} opacity="0.25" />
      <path d="M-84,6 Q-60,-10 0,-12 Q60,-10 84,6 L90,30 L-90,30 Z" fill={shade} />
      <ellipse cx="0" cy="-30" rx="20" ry="9" fill={shade} opacity="0.8" />
      <rect x="-100" y="30" width="200" height="16" rx="4" fill={shade} />
    </g>
  );
}

function Person({ fill = '#7A4E2D', shirt = '#F76707' }: { fill?: string; shirt?: string }) {
  // standing person, feet at y=0, ~170 tall
  return (
    <g>
      <rect x="-30" y="-110" width="60" height="78" rx="26" fill={shirt} />
      <rect x="-26" y="-40" width="22" height="40" rx="10" fill="#3A2A20" />
      <rect x="4" y="-40" width="22" height="40" rx="10" fill="#3A2A20" />
      <circle cx="0" cy="-138" r="26" fill={fill} />
      <path d="M-26,-146 Q-22,-172 0,-170 Q24,-172 26,-146 Q14,-160 0,-158 Q-14,-160 -26,-146 Z" fill="#1F1410" />
      <circle cx="-9" cy="-138" r="3" fill="#1F1410" />
      <circle cx="9" cy="-138" r="3" fill="#1F1410" />
      <path d="M-8,-125 Q0,-119 8,-125" stroke="#1F1410" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Worker({ x, flip, t, slip }: { x: number; flip?: boolean; t: number; slip: number }) {
  const lean = Math.sin(t * 3 + (flip ? 1 : 0)) * 3 - ramp(t, slip, 0.3) * 8;
  return (
    <g transform={`translate(${x},300) scale(${flip ? -0.62 : 0.62},0.62) rotate(${lean})`}>
      <rect x="-22" y="-96" width="44" height="62" rx="18" fill="#2F6E8F" />
      <rect x="-20" y="-40" width="16" height="40" rx="7" fill="#3A2A20" />
      <rect x="4" y="-40" width="16" height="40" rx="7" fill="#3A2A20" />
      <circle cx="0" cy="-118" r="20" fill="#8A5A36" />
      <rect x="-24" y="-142" width="48" height="10" rx="5" fill="#F2C14E" />
      <path d="M18,-80 L70,-96" stroke="#8A5A36" strokeWidth="10" strokeLinecap="round" />
    </g>
  );
}

const ICONS = [
  // know (eye), get along (two hands), problems (cloud + bolt), change (loop arrows)
  <g key="eye"><ellipse cx="0" cy="0" rx="20" ry="12" fill="#fff" stroke="#2B211C" strokeWidth="4" /><circle cx="0" cy="0" r="6" fill="#2B211C" /></g>,
  <g key="two"><circle cx="-10" cy="-6" r="8" fill="#7A4E2D" /><circle cx="10" cy="-6" r="8" fill="#7A4E2D" /><path d="M-22,16 Q-10,2 0,12 Q10,2 22,16" fill="#F76707" /></g>,
  <g key="cloud"><path d="M-20,6 Q-24,-10 -8,-10 Q-4,-22 10,-14 Q24,-14 20,4 Z" fill="#9AA5B1" /><path d="M2,6 L-4,16 L4,16 L-2,26" stroke="#F2C14E" strokeWidth="4" fill="none" strokeLinecap="round" /></g>,
  <g key="loop"><path d="M-16,4 A16,16 0 1 1 10,14" stroke="#1A9E4B" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M4,8 L12,16 L18,6" stroke="#1A9E4B" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>,
];

export default function StatueScene({ t, cues, lang }: SceneProps) {
  const c = cues;
  const labels = LABELS[lang] ?? LABELS.en;

  // ---- part 1: the statue (0 → "Many of us") ----
  const part1 = 1 - ramp(t, c.us - 0.2, 0.9);
  const sway = t < c.slip ? Math.sin(t * 2.2) * 1.2 : 0;
  const tilt = ramp(t, c.slip, 0.3) * 8 - ramp(t, c.slip + 0.6, 0.6) * 5;
  const lift = t < c.slip ? -10 - Math.sin(t * 2.2) * 2 : -10 + ramp(t, c.slip, 0.3) * 10;
  const crackGlow = ramp(t, c.slip + 1.2, 1.4) * (1 - ramp(t, c.gold, 0.4));
  const fall = Math.max(0, t - c.gold);
  const goldRays = ramp(t, c.gold, 0.8);
  const recover = ramp(t, c.cover + 1.2, 6); // plaster put back on, long ago
  const sepia = ramp(t, c.cover, 0.8) * (1 - ramp(t, c.us - 0.6, 0.6));
  const workers = 1 - ramp(t, c.gold + 0.8, 0.8);

  // ---- part 2: the person ----
  const part2 = ramp(t, c.us - 0.2, 0.9);
  const labelOff = (i: number) => Math.max(0, t - (c.chip + i * 0.35));
  const labelShake = t > c.never && t < c.chip ? Math.sin(t * 40) * 2 : 0;
  const heart = 0.9 - 0.75 * ramp(t, c.l1, 2.5) + 0.85 * ramp(t, c.chip, 1);
  const q = pop(t, c.who) * (1 - ramp(t, c.y1 - 0.3, 0.4));
  const iconsOut = 1 - ramp(t, c.mirror - 0.3, 0.5);
  const mirror = ramp(t, c.mirror, 0.7);
  const insecure = ramp(t, c.insecure, 0.6) * (1 - ramp(t, c.secure, 0.8));
  const secure = ramp(t, c.secure, 0.9);
  const personX = 250 - 40 * mirror;
  const tall = 1 + 0.05 * secure;
  const sparkle = ramp(t, c.chip, 0.4);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : la statue en or cachée sous le plâtre' : 'Animation: the gold statue hidden under plaster'}>
      <defs>
        <radialGradient id="s2glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE58F" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFE58F" stopOpacity="0" />
        </radialGradient>
        <clipPath id="s2recover">
          <rect x="-110" y={46 - recover * 190} width="220" height={recover * 190 + 2} />
        </clipPath>
        <clipPath id="s2mirror">
          <ellipse cx="0" cy="0" rx="78" ry="118" />
        </clipPath>
      </defs>

      {/* sky and ground */}
      <rect width="740" height="380" fill="#FFF3E4" />
      <circle cx="610" cy="80" r="44" fill="#FFD38A" opacity="0.8" />
      <rect y="300" width="740" height="80" fill="#F2D3AE" />

      {/* ===== PART 1 ===== */}
      <g opacity={part1}>
        {/* temple roofs far behind */}
        <g fill="#E9C9A4">
          <path d="M40,300 L40,220 L90,170 L140,220 L140,300 Z" />
          <path d="M70,170 L90,120 L110,170 Z" />
          <path d="M600,300 L600,210 L655,160 L710,210 L710,300 Z" />
          <path d="M635,160 L655,110 L675,160 Z" />
        </g>

        <g opacity={workers}>
          <path d={`M253,${242 + Math.sin(t * 3) * 2} Q300,${262} ${370 - 96},${294 + lift}`} stroke="#8C6A45" strokeWidth="4" fill="none" />
          <path d={`M487,${242 + Math.sin(t * 3 + 1) * 2} Q440,${262} ${370 + 96},${294 + lift}`} stroke="#8C6A45" strokeWidth="4" fill="none" />
          <Worker x={210} t={t} slip={c.slip} />
          <Worker x={530} flip t={t} slip={c.slip} />
        </g>

        <g transform={`translate(370,${254 + lift}) rotate(${sway + tilt})`}>
          {goldRays > 0 && (
            <g opacity={goldRays * (1 - recover)}>
              <circle cx="0" cy="-50" r="150" fill="url(#s2glow)" />
              <g transform={`rotate(${t * 12},0,-50)`} stroke="#FFD15C" strokeWidth="8" strokeLinecap="round" opacity="0.7">
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2;
                  return <line key={i} x1={Math.cos(a) * 120} y1={-50 + Math.sin(a) * 120} x2={Math.cos(a) * 150} y2={-50 + Math.sin(a) * 150} />;
                })}
              </g>
            </g>
          )}

          <Statue gold />

          {/* the plaster: whole until "gold", then it breaks into pieces that fall */}
          {t < c.gold && <Statue gold={false} />}
          {t >= c.gold && CHUNKS.map(([d, dir, spin], i) => {
            const ft = Math.max(0, fall - i * 0.07);
            const y = ft > 0 ? 220 * ft * ft + 30 * ft : 0;
            const x = dir * 40 * ft;
            const o = ft > 0 ? 1 - clamp((ft - 0.5) / 0.6) : 1;
            if (o <= 0) return null;
            return (
              <path key={i} d={d} fill="#B9B2A6" stroke="#A39C90" strokeWidth="1.5"
                transform={`translate(${x},${y}) rotate(${spin * ft},0,-40)`} opacity={o} />
            );
          })}

          {/* cracks grow after the slip, gold light leaks through */}
          {t < c.gold + 0.2 &&
            CRACKS.map((d, i) => {
              const g = ramp(t, c.slip + 0.25 + i * 0.22, 0.5);
              return (
                <g key={i}>
                  <path d={d} stroke="#FFD15C" strokeWidth="7" fill="none" strokeLinecap="round" opacity={crackGlow} />
                  <path d={d} stroke="#5E574D" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={120 - 120 * g} />
                </g>
              );
            })}

          {/* long ago: people cover the gold again to protect it */}
          {recover > 0 && (
            <g clipPath="url(#s2recover)">
              <Statue gold={false} />
            </g>
          )}
        </g>

        {/* flashback tint + hourglass */}
        <rect width="740" height="380" fill="#B08A5E" opacity={sepia * 0.28} />
        {sepia > 0 && (
          <g transform={`translate(640,240) rotate(${(t - c.cover) * 30})`} opacity={sepia}>
            <path d="M-18,-26 L18,-26 L18,-21 L4,0 L18,21 L18,26 L-18,26 L-18,21 L-4,0 L-18,-21 Z" fill="#FFF3E4" stroke="#6B4A2B" strokeWidth="4" strokeLinejoin="round" />
            <path d="M-10,21 L10,21 L0,9 Z" fill="#E9B23C" /><path d="M-9,-21 L9,-21 L0,-8 Z" fill="#E9B23C" opacity={1 - clamp((t - c.cover) / 8)} />
          </g>
        )}
      </g>

      {/* ===== PART 2 ===== */}
      {part2 > 0 && (
        <g opacity={part2}>
          {/* the mirror */}
          {mirror > 0 && (
            <g transform={`translate(520,190) scale(${0.6 + 0.4 * mirror})`} opacity={mirror}>
              <ellipse cx="0" cy="0" rx="90" ry="130" fill="#8A5A36" />
              <ellipse cx="0" cy="0" rx="78" ry="118" fill="#EAF4F7" />
              <g clipPath="url(#s2mirror)">
                {/* copies of others behind the insecure reflection */}
                <g opacity={insecure}>
                  <g transform="translate(-44,112) scale(0.55)"><Person fill="#B7B0A6" shirt="#C9C2B8" /></g>
                  <g transform="translate(46,112) scale(0.55)"><Person fill="#B7B0A6" shirt="#C9C2B8" /></g>
                </g>
                <circle cx="0" cy="-20" r="90" fill="url(#s2glow)" opacity={secure} />
                <g transform={`translate(0,112) scale(-0.78,0.78)`} opacity={0.9}>
                  <Person fill={insecure > 0.5 ? '#9C958A' : '#7A4E2D'} shirt={secure > 0.5 ? '#E9B23C' : insecure > 0.5 ? '#B9B2A6' : '#F76707'} />
                </g>
              </g>
              <ellipse cx="-30" cy="-60" rx="10" ry="34" fill="#fff" opacity="0.5" transform="rotate(20,-30,-60)" />
            </g>
          )}

          {/* the person, with gold inside */}
          <g transform={`translate(${personX},300) scale(${tall})`}>
            <circle cx="0" cy="-74" r={60 + sparkle * 30} fill="url(#s2glow)" opacity={heart} />
            <Person />
            <path d="M0,-62 C-12,-76 -24,-62 0,-46 C24,-62 12,-76 0,-62 Z" fill="#FFD15C" opacity={0.5 + 0.5 * heart} />

            {/* labels slap on, then crack and fall off */}
            {labels.map((txt, i) => {
              const at = [c.l1, c.l2, c.l3, c.l4][i];
              const s = pop(t, at);
              if (s === 0) return null;
              const off = labelOff(i);
              const pos = [
                [-36, -150, -12],
                [30, -120, 10],
                [-30, -92, 8],
                [28, -64, -9],
              ][i];
              const y = off > 0 ? 260 * off * off : 0;
              const o = off > 0 ? 1 - clamp(off / 0.8) : 1;
              if (o <= 0) return null;
              const w = Math.max(64, txt.length * 9.5 + 22);
              return (
                <g key={i} transform={`translate(${pos[0] + (off > 0 ? (i % 2 ? 30 : -30) * off : labelShake)},${pos[1] + y}) rotate(${pos[2] + off * (i % 2 ? 90 : -90)}) scale(${s})`} opacity={o}>
                  <rect x={-w / 2} y="-14" width={w} height="28" rx="6" fill={['#9AA5B1', '#6B7785', '#8C6E5A', '#A8A29A'][i]} />
                  <text x="0" y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Nunito, system-ui, sans-serif">{txt}</text>
                </g>
              );
            })}

            {/* "Who am I?" */}
            {q > 0 && (
              <text x="0" y="-186" textAnchor="middle" fontSize={64 * q} fontWeight="900" fill="#F76707" fontFamily="Nunito, system-ui, sans-serif">?</text>
            )}
          </g>

          {/* the four "yourself" moments */}
          <g opacity={iconsOut}>
            {[c.y1, c.y2, c.y3, c.y4].map((at, i) => {
              const s = pop(t, at);
              if (s === 0) return null;
              const x = personX - 150 + (i % 2) * 300;
              const y = 120 + Math.floor(i / 2) * 110;
              return (
                <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
                  <circle r="34" fill="#fff" stroke="#F76707" strokeWidth="4" />
                  {ICONS[i]}
                  <circle cx="24" cy="-24" r="12" fill="#F76707" />
                  <text x="24" y="-19" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff" fontFamily="Nunito, system-ui, sans-serif">{i + 1}</text>
                </g>
              );
            })}
          </g>

          {/* sparkles when the plaster comes off */}
          {sparkle > 0 &&
            Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              const r = 40 + 120 * clamp((t - c.chip) / 1.6);
              const o = 1 - clamp((t - c.chip - 1) / 1.2);
              return (
                <path key={i} transform={`translate(${personX + Math.cos(a) * r},${226 + Math.sin(a) * r * 0.8}) rotate(${t * 90})`}
                  d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z" fill={i % 2 ? '#FFD15C' : '#F76707'} opacity={o} />
              );
            })}
        </g>
      )}
    </svg>
  );
}
