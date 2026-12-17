'use client';

// Day 3 — "Lead yourself first": the balloon and its sandbags, the balloon
// seller, and the four pillars. Built from Denis's 3D pictures
// (public/lead/art/scenes/p1d3). Drawn from `t`, so pause/seek always match.

import { useEffect } from 'react';
import type { SceneProps } from './types';

const A = '/lead/art/scenes/p1d3';
const IMG = {
  sky: `${A}/bg-sky.webp`, // 740×951, tall: we pan it as the balloon rises
  market: `${A}/bg-market.webp`,
  balloon: `${A}/balloon.webp`, // 287×468
  bag: `${A}/sandbag.webp`, // 273×345
  seller: `${A}/seller.webp`, // 274×522
  dark: `${A}/dark-balloon.webp`, // 212×472
  child: `${A}/child.webp`, // 225×497
  jump: `${A}/amara-jump.webp`, // 307×504
  amara: '/lead/art/scenes/p1d2/amara.webp', // 256×384 frame
  zuri: '/lead/art/scenes/p1d2/zuri.webp',
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const ramp = (t: number, at: number, dur = 0.6) => ease(clamp((t - at) / dur));
const pop = (t: number, at: number) => {
  const x = clamp((t - at) / 0.45);
  return x === 0 ? 0 : x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - 0.15 * ((x - 0.6) / 0.4);
};

const T = {
  en: {
    q: ['Vision', 'Character', 'Discipline', 'Excellence'],
    bags: ['Procrastination', 'Excuses', 'Fear', 'Laziness', 'Blaming others'],
    not: ['Background', 'Age', 'Looks', 'Title'],
    attitude: 'Attitude',
    pillars: [['Know', 'yourself'], ['Discipline', 'yourself'], ['Manage', 'emotions'], ['Own your', 'results']],
  },
  fr: {
    q: ['Vision', 'Caractère', 'Discipline', 'Excellence'],
    bags: ['Procrastination', 'Excuses', 'Peur', 'Paresse', 'Accuser les autres'],
    not: ['Origine', 'Âge', 'Apparence', 'Titre'],
    attitude: 'Attitude',
    pillars: [['Se', 'connaître'], ['Se', 'discipliner'], ['Maîtriser', 'ses émotions'], ['Assumer', 'ses résultats']],
  },
  es: {
    q: ['Visión', 'Carácter', 'Disciplina', 'Excelencia'],
    bags: ['Postergar', 'Excusas', 'Miedo', 'Pereza', 'Culpar a otros'],
    not: ['Origen', 'Edad', 'Apariencia', 'Título'],
    attitude: 'Actitud',
    pillars: [['Conocerse', ''], ['Disciplinarse', ''], ['Manejar', 'emociones'], ['Asumir', 'resultados']],
  },
};

const FONT = 'Nunito, system-ui, sans-serif';

function Chip({ text, x, y, s = 1, fill = '#F76707', size = 15, o = 1, rot = 0 }: { text: string; x: number; y: number; s?: number; fill?: string; size?: number; o?: number; rot?: number }) {
  if (s <= 0 || o <= 0) return null;
  const w = Math.max(54, text.length * size * 0.6 + 22);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-w / 2 + 2} y={-size + 2} width={w} height={size * 2} rx={size * 0.5} fill="#000" opacity="0.18" />
      <rect x={-w / 2} y={-size} width={w} height={size * 2} rx={size * 0.5} fill={fill} />
      <text y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight="800" fill="#fff" fontFamily={FONT}>{text}</text>
    </g>
  );
}

// balloon shown 200 tall; its picture is 287×468
const BH = 200;
const BW = (287 / 468) * BH;
// five sandbags under the basket: x offset, rope length (staggered so labels don't touch)
const BAGS: [number, number][] = [[-84, 26], [-42, 60], [0, 22], [42, 60], [84, 26]];
const BAG_W = 46;
const BAG_H = (345 / 273) * BAG_W;

export default function BalloonScene({ t, cues, lang }: SceneProps) {
  const c = cues;
  const L = T[lang] ?? T.en;

  useEffect(() => {
    Object.values(IMG).forEach((src) => {
      const i = new Image();
      i.src = src;
    });
  }, []);

  // which part is showing
  const pA = 1 - ramp(t, c.balloon - 0.3, 0.8);
  const pB = ramp(t, c.balloon - 0.3, 0.8) * (1 - ramp(t, c.seller - 0.3, 0.8));
  const pC = ramp(t, c.seller - 0.3, 0.8) * (1 - ramp(t, c.pillars - 0.3, 0.8));
  const pD = ramp(t, c.pillars - 0.3, 0.8) * (1 - ramp(t, c.remember - 0.3, 0.8));
  const pF = ramp(t, c.remember - 0.3, 0.8);

  // ---- part A: the qualities grow inside Amara ----
  const merge = ramp(t, c.q4 + 1.5, 1.2);
  const glowA = 0.25 + 0.75 * merge;
  const far = ramp(t, c.far, 3);
  const qPos = [[-150, 120], [150, 120], [-150, 240], [150, 240]];

  // ---- part B: the balloon ----
  const dropAt = (i: number) => c.every + 0.3 + i * 0.75;
  const dropped = [0, 1, 2, 3, 4].reduce((n, i) => n + ramp(t, dropAt(i), 0.5), 0);
  const heavy = 12 * (1 - dropped / 5) * ramp(t, c.drop, 0.8);
  const rise = dropped * 10; // the balloon climbs a little…
  const shake = t > c.drop && t < c.every ? Math.sin(t * 9) * 1.5 : 0;
  const bob = Math.sin(t * 1.6) * 4;
  const bx = 370;
  const by = 250 + heavy - rise + bob; // basket bottom
  const skyY = -571 + Math.min(571, dropped * 105 + ramp(t, c.balloon, 1) * 20); // …and the sky scrolls past

  // ---- part C: the balloon seller ----
  const release = c.smile + 1.2;
  const darkIn = pop(t, c.ask);
  const up = Math.max(0, t - release);
  const darkY = -Math.pow(up, 1.35) * 34;
  const darkX = Math.sin(up * 1.8) * 10 + up * 4;
  const insideGlow = ramp(t, c.inside, 0.6);
  const dim = ramp(t, c.same, 0.6);
  const attitude = ramp(t, c.attitude, 0.6);
  const rise2 = Math.max(0, t - c.attitude - 0.4);

  // ---- part D: the four pillars ----
  const pil = [c.p1, c.p2, c.p3, c.p4].map((a) => ramp(t, a, 0.7));
  const jump = pop(t, c.p4 + 0.8);
  const hop = t > c.p4 + 1.2 ? Math.abs(Math.sin((t - c.p4) * 3)) * 8 : 0;
  const lastBag = Math.max(0, t - c.today - 0.4);
  // the teacher's story: each pillar lights up as she lives it, then others come to her
  const lit = [c.e1, c.e2, c.e3, c.e4].map((a) => pop(t, a));
  const kids = ramp(t, c.e5, 1.6);
  const party = Math.max(0, t - c.e6);

  // ---- closing: "it is not the colour of the balloon…", name one sandbag and drop it ----
  const fBag = pop(t, c.askc);
  const fDrop = Math.max(0, t - c.name - 1.2);
  const fRise = ramp(t, c.name + 1.2, 1.2) * 40;
  const sunset = ramp(t, c.name, 2.5);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : la montgolfière et ses sacs de sable' : 'Animation: the hot-air balloon and its sandbags'}>
      <defs>
        <radialGradient id="s3glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE58F" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFE58F" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ===== A: qualities ===== */}
      {pA > 0.01 && (
        <g opacity={pA}>
          <image href={IMG.sky} x="0" y="-571" width="740" height="951" />
          {/* "as far as you have led yourself": a ring of influence grows from her */}
          {far > 0 && <circle cx="370" cy="250" r={60 + far * 260} fill="none" stroke="#F76707" strokeWidth="4" strokeDasharray="10 10" opacity={0.8 * (1 - far * 0.6)} />}
          <circle cx="370" cy="200" r={70 + 30 * merge} fill="url(#s3glow)" opacity={glowA} />
          <image href="/lead/art/scenes/people/man-blue.webp" x={370 - 110} y={139} width="220" height="241" />
          {L.q.map((q, i) => {
            const s = pop(t, [c.q1, c.q2, c.q3, c.q4][i]);
            const [dx, dy] = qPos[i];
            return <Chip key={i} text={q} x={370 + dx * (1 - merge)} y={dy + (200 - dy) * merge} s={s * (1 - 0.7 * merge)} o={1 - merge * 0.9} fill={['#F76707', '#1A7F43', '#6741D9', '#0B7A75'][i]} />;
          })}
        </g>
      )}

      {/* ===== B: the balloon and the sandbags ===== */}
      {pB > 0.01 && (
        <g opacity={pB}>
          <image href={IMG.sky} x="0" y={skyY} width="740" height="951" />
          <g transform={`translate(${bx + shake},${by})`}>
            {/* sandbags on ropes, each drops when it's let go */}
            {BAGS.map(([dx, len], i) => {
              const ft = Math.max(0, t - dropAt(i));
              const fallY = ft > 0 ? 300 * ft * ft : 0;
              const o = 1 - clamp((ft - 0.6) / 0.5);
              if (o <= 0) return null;
              const bagTop = len + fallY;
              const lbl = pop(t, [c.n1, c.n2, c.n3, c.n4, c.n5][i]);
              const sway = Math.sin(t * 2 + i) * 2;
              return (
                <g key={i} opacity={o}>
                  {ft === 0 && <line x1={dx * 0.35} y1="-6" x2={dx + sway} y2={bagTop + 4} stroke="#8C6A45" strokeWidth="2" />}
                  <g transform={`translate(${dx + sway},${bagTop}) rotate(${ft * (i % 2 ? 60 : -60)})`}>
                    <image href={IMG.bag} x={-BAG_W / 2} y="0" width={BAG_W} height={BAG_H} />
                    <Chip text={L.bags[i]} x={0} y={BAG_H * 0.62} s={lbl} size={11} fill="#6B4A2B" />
                  </g>
                </g>
              );
            })}
            <image href={IMG.balloon} x={-BW / 2} y={-BH} width={BW} height={BH} />
          </g>
          {/* names first: the sandbags all wobble when "they have names" */}
          {t > c.n0 && t < c.n0 + 1.2 && <rect x="0" y="0" width="740" height="380" fill="#fff" opacity={0.12 * (1 - (t - c.n0) / 1.2)} />}
        </g>
      )}

      {/* ===== C: the balloon seller ===== */}
      {pC > 0.01 && (
        <g opacity={pC}>
          <image href={IMG.market} x="0" y="0" width="740" height="380" />
          <g opacity={1 - 0.55 * dim}>
            <image href={IMG.seller} x="80" y="100" width="137" height="260" />
            {/* the child faces the seller and points at the balloons */}
            <g transform="translate(1210,0) scale(-1,1)">
              <image href={IMG.child} x="560" y="152" width="94" height="210" />
            </g>
          </g>
          {/* the dark balloon: appears with the question, then flies like the others */}
          {darkIn > 0 && (
            <g transform={`translate(${190 + darkX},${206 + darkY}) scale(${darkIn})`}>
              <image href={IMG.dark} x={-25} y={-112} width="50" height="112" />
              <circle cx="0" cy="-84" r={30 * insideGlow} fill="url(#s3glow)" opacity={insideGlow} />
              <path transform="translate(0,-84) scale(0.9)" d="M0,-8 C-10,-20 -22,-8 0,8 C22,-8 10,-20 0,-8 Z" fill="#FFD15C" opacity={insideGlow} />
            </g>
          )}
          {/* not what makes you rise: background, age, looks, title */}
          {L.not.map((w, i) => {
            const at = [c.not1, c.not2, c.not3, c.not4][i];
            const s = pop(t, at);
            if (s === 0) return null;
            const strike = ramp(t, at + 0.5, 0.3);
            const x = 470;
            const y = 90 + i * 52;
            const half = Math.max(54, w.length * 16 * 0.6 + 22) / 2;
            return (
              <g key={i} opacity={1 - attitude}>
                <Chip text={w} x={x} y={y} s={s} fill="#5F6B78" size={16} />
                {strike > 0 && <line x1={x - half} y1={y} x2={x - half + 2 * half * strike} y2={y} stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />}
              </g>
            );
          })}
          {/* your attitude — what is inside — lifts you */}
          {attitude > 0 && (
            <g>
              <circle cx="470" cy={260 - rise2 * 40} r="70" fill="url(#s3glow)" opacity={attitude} />
              <g transform={`translate(470,${300 - Math.pow(rise2, 1.2) * 40})`}>
                <image href={IMG.dark} x={-30} y={-134} width="60" height="134" opacity={attitude} />
                <path transform="translate(0,-100)" d="M0,-8 C-10,-20 -22,-8 0,8 C22,-8 10,-20 0,-8 Z" fill="#FFD15C" opacity={attitude} />
              </g>
              <Chip text={L.attitude} x={470} y={130} s={pop(t, c.attitude)} fill="#E09A12" size={22} />
            </g>
          )}
        </g>
      )}

      {/* ===== D: four pillars ===== */}
      {pD > 0.01 && (
        <g opacity={pD}>
          <image href={IMG.sky} x="0" y="-250" width="740" height="951" />
          {pil.map((p, i) => {
            const x = 197 + i * 115;
            const h = 150 * p;
            const [l1, l2] = L.pillars[i];
            return (
              <g key={i}>
                {lit[i] > 0 && <rect x={x - 63} y={364 - h} width="126" height={h + 16} rx="12" fill="#FFD15C" opacity={0.55 * Math.min(1, lit[i])} />}
                <rect x={x - 55} y={372 - h} width="110" height={h} rx="8" fill={['#F76707', '#1A7F43', '#6741D9', '#0B7A75'][i]} />
                <rect x={x - 57} y={364 - h} width="114" height="14" rx="5" fill="#FFE08A" opacity={p > 0 ? 1 : 0} />
                {p > 0.6 && (
                  <text textAnchor="middle" fontFamily={FONT} fontWeight="900" fill="#fff" opacity={(p - 0.6) / 0.4}>
                    <tspan x={x} y={372 - h + 44} fontSize="14">{l1}</tspan>
                    <tspan x={x} y={372 - h + 63} fontSize="14">{l2}</tspan>
                  </text>
                )}
              </g>
            );
          })}
          {/* Amara jumps for joy on top of the pillars */}
          {jump > 0 && (
            <g transform={`translate(370,${222 - hop}) scale(${jump})`}>
              <image href={IMG.jump} x="-62" y="-200" width="124" height="204" />
            </g>
          )}
          {/* "drop one sandbag today" */}
          {t > c.today && (
            <g transform={`translate(560,${Math.min(300, -40 + 520 * lastBag * lastBag)})`} opacity={1 - clamp((lastBag - 1.2) / 0.5)}>
              <image href={IMG.bag} x="-26" y="-40" width="52" height="66" />
            </g>
          )}
          {t > c.today + 0.5 && t < c.ex + 0.5 && (
            <g transform={`translate(80,${80 + Math.sin(t * 4) * 4}) scale(${pop(t, c.today + 0.5)})`}>
              <image href={IMG.zuri} x="-52" y="-50" width="104" height="99" />
            </g>
          )}
          {/* "other teachers come to her for advice" */}
          {kids > 0 && (
            <g>
              <image href={IMG.child} x={760 - 140 * kids} y="250" width="58" height="128" />
              <g transform="translate(1440,0) scale(-1,1)">
                <image href={IMG.child} x={720 + 120 * (1 - kids)} y="262" width="52" height="115" opacity="0.9" />
              </g>
            </g>
          )}
          {party > 0 &&
            Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2;
              const r = 30 + 150 * clamp(party / 1.8);
              return (
                <rect key={i} x={370 + Math.cos(a) * r} y={150 + Math.sin(a) * r * 0.7 + party * 20} width="8" height="12" rx="2"
                  fill={['#F76707', '#FFD15C', '#1A7F43', '#6741D9'][i % 4]} opacity={1 - clamp((party - 1.4) / 0.8)}
                  transform={`rotate(${t * 120 + i * 20},${370 + Math.cos(a) * r},${150 + Math.sin(a) * r * 0.7})`} />
              );
            })}
        </g>
      )}

      {/* ===== F: closing — what is inside lifts you; drop one sandbag before sunset ===== */}
      {pF > 0.01 && (
        <g opacity={pF}>
          <image href={IMG.sky} x="0" y={-571 + fRise * 2} width="740" height="951" />
          <rect width="740" height="380" fill="#E8590C" opacity={0.28 * sunset} />
          {/* the dark balloon, glowing inside, beside her balloon */}
          <g transform={`translate(230,${200 - fRise * 0.6 + Math.sin(t * 1.6 + 1) * 4})`}>
            <circle cx="0" cy="-60" r="46" fill="url(#s3glow)" />
            <image href={IMG.dark} x="-30" y="-120" width="60" height="134" />
            <path transform="translate(0,-86)" d="M0,-8 C-10,-20 -22,-8 0,8 C22,-8 10,-20 0,-8 Z" fill="#FFD15C" />
          </g>
          <g transform={`translate(430,${250 - fRise + Math.sin(t * 1.6) * 4})`}>
            {fBag > 0 && fDrop < 1.2 && (
              <g opacity={1 - clamp((fDrop - 0.6) / 0.5)}>
                {fDrop === 0 && <line x1="0" y1="-6" x2="0" y2="34" stroke="#8C6A45" strokeWidth="2" />}
                <g transform={`translate(0,${30 + 300 * fDrop * fDrop}) scale(${fBag})`}>
                  <image href={IMG.bag} x={-BAG_W / 2} y="0" width={BAG_W} height={BAG_H} />
                  <Chip text="?" x={0} y={BAG_H * 0.6} size={13} fill="#6B4A2B" />
                </g>
              </g>
            )}
            <image href={IMG.balloon} x={-BW / 2} y={-BH} width={BW} height={BH} />
          </g>
          {t > c.now && (
            <g transform={`translate(640,${90 + Math.sin(t * 4) * 4}) scale(${pop(t, c.now)})`}>
              <image href={IMG.zuri} x="-52" y="-50" width="104" height="99" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
