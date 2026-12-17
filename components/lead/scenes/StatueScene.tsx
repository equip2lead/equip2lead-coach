'use client';

// Day 2 — "Know who you are": the plaster statue that was gold inside.
// Built from Denis's 3D pictures (public/lead/art/scenes/p1d2). Everything is
// drawn from `t` (seconds into the recording), so pausing, scrubbing and
// replaying always show the right picture.

import { useEffect } from 'react';
import type { SceneProps } from './types';

const A = '/lead/art/scenes/p1d2';
const IMG = {
  temple: `${A}/bg-temple.webp`,
  room: `${A}/bg-room.webp`,
  gold: `${A}/statue-gold.webp`,
  plaster: `${A}/statue-plaster.webp`,
  worker: `${A}/worker.webp`,
  zuri: `${A}/zuri.webp`,
  amara: `${A}/amara.webp`,
  proud: `${A}/amara-proud.webp`,
  worried: `${A}/amara-worried.webp`,
  mirror: `${A}/mirror.webp`,
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, at: number, dur = 0.6) => ease(clamp((t - at) / dur));
const pop = (t: number, at: number) => {
  const x = clamp((t - at) / 0.45);
  return x === 0 ? 0 : x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - 0.15 * ((x - 0.6) / 0.4);
};

const LABELS = {
  en: ['Labels', 'Fear', 'Failures', "Others' opinions"],
  fr: ['Étiquettes', 'Peur', 'Échecs', "L'avis des autres"],
  es: ['Etiquetas', 'Miedo', 'Fracasos', 'Opiniones'],
};

// Statue drawn in its own coordinates: 185 wide, 230 tall, base centre at (0,0).
const SW = 185;
const SH = 230;
const statueImg = (href: string) => <image href={href} x={-SW / 2} y={-SH} width={SW} height={SH} />;

// The plaster breaks into these pieces (they tile the statue's box).
const PIECES: [string, number, number][] = [
  ['-93,-230 -20,-230 -28,-170 -93,-160', -1, -40],
  ['-20,-230 93,-230 93,-175 30,-165 -28,-170', 1, 30],
  ['-93,-160 -28,-170 -36,-105 -93,-95', -1, 25],
  ['-28,-170 30,-165 24,-100 -36,-105', 1, -35],
  ['30,-165 93,-175 93,-95 24,-100', 1, 45],
  ['-93,-95 -36,-105 -45,-45 -93,-40', -1, -20],
  ['-36,-105 24,-100 30,-50 -45,-45', -1, 35],
  ['24,-100 93,-95 93,-48 30,-50', 1, -30],
  ['-93,-40 -45,-45 -10,-42 -12,0 -93,0', -1, 15],
  ['-10,-42 30,-50 93,-48 93,0 -12,0', 1, -15],
];

const CRACKS = [
  'M-12,-205 L-4,-188 L-12,-172 L-2,-156',
  'M28,-150 L20,-132 L30,-116 L22,-98 L32,-80',
  'M-46,-120 L-34,-104 L-44,-88 L-30,-70 L-38,-52',
  'M8,-70 L18,-56 L10,-42 L22,-28 L14,-12',
  'M52,-60 L62,-44 L54,-30 L68,-12',
];

const ICONS = [
  <g key="eye"><ellipse cx="0" cy="0" rx="20" ry="12" fill="#fff" stroke="#2B211C" strokeWidth="4" /><circle cx="0" cy="0" r="6" fill="#2B211C" /></g>,
  <g key="two"><circle cx="-10" cy="-6" r="8" fill="#7A4E2D" /><circle cx="10" cy="-6" r="8" fill="#7A4E2D" /><path d="M-22,16 Q-10,2 0,12 Q10,2 22,16" fill="#F76707" /></g>,
  <g key="cloud"><path d="M-20,6 Q-24,-10 -8,-10 Q-4,-22 10,-14 Q24,-14 20,4 Z" fill="#9AA5B1" /><path d="M2,6 L-4,16 L4,16 L-2,26" stroke="#F2C14E" strokeWidth="4" fill="none" strokeLinecap="round" /></g>,
  <g key="loop"><path d="M-16,4 A16,16 0 1 1 10,14" stroke="#1A9E4B" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M4,8 L12,16 L18,6" stroke="#1A9E4B" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>,
];

// Amara pictures share one 256×384 frame; shown 300 tall with her feet on y=360.
const AH = 300;
const AW = (256 / 384) * AH;
const amara = (href: string, x: number, opacity: number, key: string) =>
  opacity > 0.01 ? <image key={key} href={href} x={x - AW / 2} y={360 - AH} width={AW} height={AH} opacity={opacity} /> : null;

export default function StatueScene({ t, cues, lang }: SceneProps) {
  const c = cues;
  const labels = LABELS[lang] ?? LABELS.en;

  // load every picture up front so nothing pops in late
  useEffect(() => {
    Object.values(IMG).forEach((src) => {
      const i = new Image();
      i.src = src;
    });
  }, []);

  // ---- part 1: the statue (0 → "Many of us") ----
  const part1 = 1 - ramp(t, c.us - 0.2, 0.9);
  const sway = t < c.slip ? Math.sin(t * 2.2) * 1 : 0;
  const tilt = ramp(t, c.slip, 0.3) * 7 - ramp(t, c.slip + 0.6, 0.6) * 4;
  const lift = t < c.slip ? -8 - Math.sin(t * 2.2) * 2 : -8 + ramp(t, c.slip, 0.3) * 8;
  const crackGlow = ramp(t, c.slip + 1.2, 1.4) * (1 - ramp(t, c.gold, 0.4));
  const fall = Math.max(0, t - c.gold);
  const goldRays = ramp(t, c.gold, 0.8);
  const recover = ramp(t, c.cover + 1.2, 6);
  const sepia = ramp(t, c.cover, 0.8) * (1 - ramp(t, c.us - 0.6, 0.6));
  const workers = 1 - ramp(t, c.gold + 0.8, 0.8);
  const pull = Math.sin(t * 3) * 2;
  const zuriIn = 1 - ramp(t, c.slip - 0.4, 0.8);

  // ---- part 2: Amara ----
  const part2 = ramp(t, c.us - 0.2, 0.9) * (1 - ramp(t, c.remember - 0.2, 0.9));
  // ---- part 3: the closing ("So remember…") ----
  const part3 = ramp(t, c.remember - 0.2, 0.9);
  const askLabel = pop(t, c.ask);
  const labelFall = Math.max(0, t - c.now + 0.3);
  const zuriBye = pop(t, c.now);
  const labelOff = (i: number) => Math.max(0, t - (c.chip + i * 0.35));
  const labelShake = t > c.never && t < c.chip ? Math.sin(t * 40) * 2 : 0;
  const heart = 0.9 - 0.75 * ramp(t, c.l1, 2.5) + 0.85 * ramp(t, c.chip, 1);
  const q = pop(t, c.who) * (1 - ramp(t, c.y1 - 0.3, 0.4));
  const iconsOut = 1 - ramp(t, c.mirror - 0.3, 0.5);
  const mirror = ramp(t, c.mirror, 0.7);
  const insecure = ramp(t, c.insecure, 0.6) * (1 - ramp(t, c.secure, 0.8));
  const secure = ramp(t, c.secure, 0.9);
  const px = 290 - 70 * mirror;
  const sparkle = ramp(t, c.chip, 0.4);
  const zuriEnd = pop(t, c.chip + 0.6);

  return (
    <svg
      viewBox="0 0 740 380"
      className="h-full w-full"
      role="img"
      aria-label={lang === 'fr' ? 'Animation : la statue en or cachée sous le plâtre' : 'Animation: the gold statue hidden under plaster'}
    >
      <defs>
        <radialGradient id="s2glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE58F" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFE58F" stopOpacity="0" />
        </radialGradient>
        {PIECES.map(([pts], i) => (
          <clipPath key={i} id={`s2p${i}`}>
            <polygon points={pts} />
          </clipPath>
        ))}
        <clipPath id="s2recover">
          <rect x={-SW / 2 - 2} y={-recover * SH} width={SW + 4} height={recover * SH + 2} />
        </clipPath>
        <clipPath id="s2glass">
          <ellipse cx="560" cy="199" rx="56" ry="110" />
        </clipPath>
        <filter id="s2grey">
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>

      {/* ===== PART 1: the temple courtyard ===== */}
      {part1 > 0.01 && (
        <g opacity={part1}>
          <image href={IMG.temple} x="0" y="0" width="740" height="380" preserveAspectRatio="xMidYMid slice" />

          {/* workers pulling the statue with ropes */}
          <g opacity={workers}>
            <path d={`M258,${240 + pull} Q300,${262} 290,${322 + lift}`} stroke="#C9A46A" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d={`M482,${240 - pull} Q440,${262} 450,${322 + lift}`} stroke="#C9A46A" strokeWidth="5" fill="none" strokeLinecap="round" />
            <g transform={`translate(${108 + pull},196) rotate(${-ramp(t, c.slip, 0.3) * 6},75,150)`}>
              <image href={IMG.worker} x="0" y="0" width="153" height="150" />
            </g>
            <g transform={`translate(${632 - pull},196) scale(-1,1) rotate(${-ramp(t, c.slip, 0.3) * 6},75,150)`}>
              <image href={IMG.worker} x="0" y="0" width="153" height="150" />
            </g>
          </g>

          <g transform={`translate(370,${346 + lift}) rotate(${sway + tilt})`}>
            {goldRays > 0 && (
              <g opacity={goldRays * (1 - recover)}>
                <circle cx="0" cy="-120" r="170" fill="url(#s2glow)" />
                <g transform={`rotate(${t * 12},0,-120)`} stroke="#FFD15C" strokeWidth="8" strokeLinecap="round" opacity="0.75">
                  {Array.from({ length: 12 }, (_, i) => {
                    const a = (i / 12) * Math.PI * 2;
                    return <line key={i} x1={Math.cos(a) * 140} y1={-120 + Math.sin(a) * 140} x2={Math.cos(a) * 170} y2={-120 + Math.sin(a) * 170} />;
                  })}
                </g>
              </g>
            )}

            {statueImg(IMG.gold)}

            {/* plaster: whole until "gold", then it breaks into pieces that fall */}
            {t < c.gold && statueImg(IMG.plaster)}
            {t >= c.gold &&
              PIECES.map(([, dir, spin], i) => {
                const ft = Math.max(0, fall - i * 0.06);
                const o = 1 - clamp((ft - 0.45) / 0.6);
                if (o <= 0) return null;
                const y = 260 * ft * ft + 20 * ft;
                const x = dir * 50 * ft;
                return (
                  <g key={i} transform={`translate(${x},${y}) rotate(${spin * ft},0,-110)`} opacity={o}>
                    <g clipPath={`url(#s2p${i})`}>{statueImg(IMG.plaster)}</g>
                  </g>
                );
              })}

            {/* cracks grow after the slip; gold light leaks through */}
            {t < c.gold + 0.2 &&
              CRACKS.map((d, i) => {
                const g = ramp(t, c.slip + 0.25 + i * 0.22, 0.5);
                return (
                  <g key={i}>
                    <path d={d} stroke="#FFD15C" strokeWidth="7" fill="none" strokeLinecap="round" opacity={crackGlow} />
                    <path d={d} stroke="#4E463C" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={120 - 120 * g} />
                  </g>
                );
              })}

            {/* long ago: people covered the gold again to protect it */}
            {recover > 0 && <g clipPath="url(#s2recover)">{statueImg(IMG.plaster)}</g>}
          </g>

          {/* Zuri points at the statue at the start, then flies off */}
          {zuriIn > 0.01 && (
            <g transform={`translate(${-6 - (1 - zuriIn) * 60},${236 - (1 - zuriIn) * 80 + Math.sin(t * 3) * 4})`} opacity={zuriIn}>
              <image href={IMG.zuri} x="0" y="0" width="126" height="120" />
            </g>
          )}

          {/* flashback tint + hourglass */}
          <rect width="740" height="380" fill="#8A6A44" opacity={sepia * 0.3} />
          {sepia > 0 && (
            <g transform={`translate(660,90) rotate(${(t - c.cover) * 30})`} opacity={sepia}>
              <path d="M-18,-26 L18,-26 L18,-21 L4,0 L18,21 L18,26 L-18,26 L-18,21 L-4,0 L-18,-21 Z" fill="#FFF3E4" stroke="#6B4A2B" strokeWidth="4" strokeLinejoin="round" />
              <path d="M-10,21 L10,21 L0,9 Z" fill="#E9B23C" />
              <path d="M-9,-21 L9,-21 L0,-8 Z" fill="#E9B23C" opacity={1 - clamp((t - c.cover) / 8)} />
            </g>
          )}
        </g>
      )}

      {/* ===== PART 2: Amara ===== */}
      {part2 > 0.01 && (
        <g opacity={part2}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" preserveAspectRatio="xMidYMid slice" />

          {/* the mirror and Amara's reflection */}
          {mirror > 0.01 && (
            <g opacity={mirror} transform={`translate(560,362) scale(${0.7 + 0.3 * mirror}) translate(-560,-362)`}>
              <image href={IMG.mirror} x="474" y="72" width="172" height="290" />
              <g clipPath="url(#s2glass)">
                <circle cx="560" cy="190" r="110" fill="url(#s2glow)" opacity={secure} />
                {/* others she copies, behind the insecure reflection */}
                <g opacity={insecure * 0.55} filter="url(#s2grey)">
                  <image href={IMG.amara} x="498" y="150" width="73" height="110" />
                  <image href={IMG.amara} x="550" y="150" width="73" height="110" />
                </g>
                <g transform="translate(1120,0) scale(-1,1)">
                  {amara(IMG.amara, 560, 1 - Math.max(insecure, secure), 'r0')}
                  <g filter={insecure > 0.01 ? 'url(#s2grey)' : undefined}>{amara(IMG.worried, 560, insecure, 'r1')}</g>
                  {amara(IMG.proud, 560, secure, 'r2')}
                </g>
              </g>
            </g>
          )}

          {/* Amara, with gold inside */}
          <circle cx={px} cy="188" r={80 + sparkle * 40} fill="url(#s2glow)" opacity={heart} />
          {amara(IMG.amara, px, 1 - Math.max(insecure, secure), 'a0')}
          {amara(IMG.worried, px, insecure, 'a1')}
          {amara(IMG.proud, px, secure, 'a2')}
          <path transform={`translate(${px},192) scale(1.2)`} d="M0,-8 C-10,-20 -22,-8 0,8 C22,-8 10,-20 0,-8 Z" fill="#FFD15C" opacity={0.25 + 0.6 * heart} />

          {/* labels slap on, then crack and fall off */}
          {labels.map((txt, i) => {
            const at = [c.l1, c.l2, c.l3, c.l4][i];
            const s = pop(t, at);
            if (s === 0) return null;
            const off = labelOff(i);
            const pos = [
              [-46, 132, -10],
              [40, 170, 9],
              [-34, 204, 7],
              [30, 254, -8],
            ][i];
            const y = off > 0 ? 260 * off * off : 0;
            const o = off > 0 ? 1 - clamp(off / 0.8) : 1;
            if (o <= 0) return null;
            const w = Math.max(64, txt.length * 9.5 + 22);
            return (
              <g
                key={i}
                transform={`translate(${px + pos[0] + (off > 0 ? (i % 2 ? 30 : -30) * off : labelShake)},${pos[1] + y}) rotate(${pos[2] + off * (i % 2 ? 90 : -90)}) scale(${s})`}
                opacity={o}
              >
                <rect x={-w / 2 + 2} y="-12" width={w} height="28" rx="6" fill="#000" opacity="0.18" />
                <rect x={-w / 2} y="-14" width={w} height="28" rx="6" fill={['#8E99A6', '#5F6B78', '#8C6E5A', '#9C968E'][i]} />
                <text x="0" y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Nunito, system-ui, sans-serif">
                  {txt}
                </text>
              </g>
            );
          })}

          {/* "Who am I?" */}
          {q > 0 && (
            <g transform={`translate(${px + 88},96) scale(${q})`}>
              <circle r="30" fill="#fff" stroke="#F76707" strokeWidth="4" />
              <text y="17" textAnchor="middle" fontSize="46" fontWeight="900" fill="#F76707" fontFamily="Nunito, system-ui, sans-serif">?</text>
            </g>
          )}

          {/* the four "yourself" moments */}
          <g opacity={iconsOut}>
            {[c.y1, c.y2, c.y3, c.y4].map((at, i) => {
              const s = pop(t, at);
              if (s === 0) return null;
              const x = px - 150 + (i % 2) * 300;
              const y = 130 + Math.floor(i / 2) * 120;
              return (
                <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
                  <circle r="34" fill="#fff" stroke="#F76707" strokeWidth="4" />
                  {ICONS[i]}
                  <circle cx="24" cy="-24" r="12" fill="#F76707" />
                  <text x="24" y="-19" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff" fontFamily="Nunito, system-ui, sans-serif">
                    {i + 1}
                  </text>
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
                <path
                  key={i}
                  transform={`translate(${px + Math.cos(a) * r},${200 + Math.sin(a) * r * 0.8}) rotate(${t * 90})`}
                  d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z"
                  fill={i % 2 ? '#FFD15C' : '#F76707'}
                  opacity={o}
                />
              );
            })}

          {/* Zuri celebrates at the end */}
          {zuriEnd > 0 && (
            <g transform={`translate(70,${70 + Math.sin(t * 4) * 4}) scale(${zuriEnd})`}>
              <image href={IMG.zuri} x="-55" y="-52" width="110" height="105" />
            </g>
          )}
        </g>
      )}
      {/* ===== PART 3: the closing ===== */}
      {part3 > 0.01 && (
        <g opacity={part3}>
          <image href={IMG.temple} x="0" y="0" width="740" height="380" preserveAspectRatio="xMidYMid slice" />
          <g transform="translate(450,346)">
            <circle cx="0" cy="-120" r="170" fill="url(#s2glow)" />
            <g transform={`rotate(${t * 12},0,-120)`} stroke="#FFD15C" strokeWidth="8" strokeLinecap="round" opacity="0.75">
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <line key={i} x1={Math.cos(a) * 140} y1={-120 + Math.sin(a) * 140} x2={Math.cos(a) * 170} y2={-120 + Math.sin(a) * 170} />;
              })}
            </g>
            {statueImg(IMG.gold)}
          </g>
          <image href="/lead/art/scenes/people/elder.webp" x="80" y="117" width="240" height="263" />
          {/* "what is one label I have believed?" — it sticks, then falls off */}
          {askLabel > 0 && labelFall < 1.2 && (
            <g transform={`translate(${200 + labelFall * 40},${262 + 160 * labelFall * labelFall}) rotate(${-8 + labelFall * 90}) scale(${askLabel})`} opacity={1 - clamp((labelFall - 0.6) / 0.6)}>
              <rect x="-62" y="-14" width="124" height="28" rx="6" fill="#5F6B78" />
              <text x="0" y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Nunito, system-ui, sans-serif">
                {lang === 'fr' ? 'Étiquette ?' : 'A label?'}
              </text>
            </g>
          )}
          {zuriBye > 0 && (
            <g transform={`translate(640,${90 + Math.sin(t * 4) * 4}) scale(${zuriBye})`}>
              <image href={IMG.zuri} x="-55" y="-52" width="110" height="105" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
