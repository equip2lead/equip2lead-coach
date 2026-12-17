'use client';

// Day 9 — "Build trust": trust is the currency, the water jar filled drop by drop and
// cracked by one lie, four sources of trust, Pa Ndi's ten years.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Rain, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d9';
const IMG = {
  road: `${A}/bg-road.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  jar: `${A}/jar.webp`, // 267×392
  full: `${A}/jar-full.webp`, // 255×398
  crack: `${A}/jar-crack.webp`, // 267×422
  drop: `${A}/drop.webp`, // 192×406
  ndi: `${A}/ndi.webp`, // 435×663
  kids: `${A}/ndi-kids.webp`, // 528×644
  rain: `${A}/ndi-rain.webp`, // 576×593
  parents: `${A}/parents.webp`, // 492×663
  nadia: `${A}/nadia-sorry.webp`, // 396×663
};

const T = {
  en: { currency: 'Trust = currency', without: 'Without it: ×2', drops: ['Promise kept', 'Fair', 'Admit a mistake'], lie: 'One lie', four: ['Competence', 'Character', 'Consistency', 'Time'], years: 'years', six: '6:30 every morning', never: '“Never late”', ads: 'No ads', full: 'Jar full', drop: 'Drop by drop' },
  fr: { currency: 'Confiance = monnaie', without: 'Sans elle : ×2', drops: ['Promesse tenue', 'Juste', 'Erreur reconnue'], lie: 'Un mensonge', four: ['Compétence', 'Caractère', 'Constance', 'Temps'], years: 'ans', six: '6 h 30 chaque matin', never: '« Jamais en retard »', ads: 'Aucune publicité', full: 'Jarre pleine', drop: 'Goutte à goutte' },
  es: { currency: 'Confianza = moneda', without: 'Sin ella: ×2', drops: ['Promesa cumplida', 'Justo', 'Admitir un error'], lie: 'Una mentira', four: ['Competencia', 'Carácter', 'Constancia', 'Tiempo'], years: 'años', six: '6:30 cada mañana', never: '«Nunca tarde»', ads: 'Sin anuncios', full: 'Cántaro lleno', drop: 'Gota a gota' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75'];

function Jar({ t, x, y, H, level, cracked }: { t: number; x: number; y: number; H: number; level: number; cracked: number }) {
  const W = (267 / 392) * H;
  return (
    <g transform={`translate(${x},${y})`}>
      <image href={IMG.jar} x={-W / 2} y={-H} width={W} height={H} opacity={(1 - level) * (1 - cracked)} />
      <image href={IMG.full} x={-W / 2} y={-H} width={W} height={H} opacity={level * (1 - cracked)} />
      <image href={IMG.crack} x={-W / 2} y={-H * 1.06} width={W} height={H * 1.06} opacity={cracked} />
      {cracked > 0.3 && [0, 1, 2, 3].map((i) => {
        const k = (t * 1.5 + i / 4) % 1;
        return <circle key={i} cx={W * 0.25 + 10 * k} cy={-H * 0.35 + 120 * k * k} r="6" fill="#7CC7F2" opacity={1 - k} />;
      })}
    </g>
  );
}

export default function TrustScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.jar);
  const sJar = between(t, c.jar, c.four);
  const sFour = between(t, c.four, c.ex);
  const sNdi = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const level = clamp(ramp(t, c.d1 + 0.6, 0.6) * 0.34 + ramp(t, c.d2 + 0.6, 0.6) * 0.33 + ramp(t, c.d3 + 0.6, 0.6) * 0.33 + 0) * 0.6 + 0.4 * ramp(t, c.fills, 1.5);
  const cracked = ramp(t, c.lie + 1.2, 0.5);
  const yrs = Math.round(10 * clamp((t - c.ten) / 3));
  const rainy = between(t, c.rain, c.parents, 0.5);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : bâtir la confiance' : 'Animation: build trust'}>
      <defs>
        <Glow id="s9glow" />
      </defs>

      {/* trust is the currency of leadership */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.road} />
          <g transform={`translate(370,170) scale(${pop(t, 0.4)}) rotate(${Math.sin(t * 2) * 6})`}>
            <circle r="60" fill="#E09A12" stroke="#FFF2C2" strokeWidth="8" />
            <path d="M0,-18 C-12,-34 -36,-16 0,14 C36,-16 12,-34 0,-18 Z" fill="#fff" transform="translate(0,6)" />
          </g>
          <Chip text={L.currency} x={370} y={280} s={pop(t, 1)} fill="#E09A12" size={20} />
          <Chip text={L.without} x={370} y={335} s={pop(t, c.double)} fill="#B42318" size={16} />
        </g>
      )}

      {/* the water jar */}
      {sJar > 0.01 && (
        <g opacity={sJar}>
          <Bg href={IMG.room} />
          <circle cx="370" cy="230" r={130 * level * (1 - cracked)} fill="url(#s9glow)" />
          <Jar t={t} x={370} y={360} H={230} level={level} cracked={cracked} />
          {[c.d1, c.d2, c.d3].map((at, i) => {
            const k = clamp((t - at) / 0.7);
            return k > 0 && k < 1 ? <image key={i} href={IMG.drop} x={355} y={-40 + 170 * k * k} width="30" height="63" /> : null;
          })}
          {L.drops.map((w, i) => <Chip key={i} text={`+ ${w}`} x={i === 1 ? 600 : 150} y={[90, 150, 210][i]} s={pop(t, [c.d1, c.d2, c.d3][i]) * (1 - ramp(t, c.lie, 0.4))} fill={COLORS[i]} size={16} />)}
          <Chip text={L.lie} x={600} y={110} s={pop(t, c.lie)} fill="#B42318" size={20} />
          <Fig href={IMG.nadia} w={396} h={663} x={615} H={185} o={between(t, c.d3, c.lie)} />
        </g>
      )}

      {/* four sources of trust */}
      {sFour > 0.01 && (
        <g opacity={sFour}>
          <Bg href={IMG.room} />
          {L.four.map((w, i) => {
            const p = ramp(t, [c.p1, c.p2, c.p3, c.p4][i], 0.8);
            const x = 140 + i * 153;
            return (
              <g key={i}>
                <rect x={x - 50} y={360 - 220 * p} width="100" height={220 * p} rx="10" fill={COLORS[i]} />
                <Chip text={w} x={x} y={360 - 220 * p - 24} s={p} fill={COLORS[i]} size={15} />
              </g>
            );
          })}
        </g>
      )}

      {/* Pa Ndi */}
      {sNdi > 0.01 && (
        <g opacity={sNdi}>
          <Bg href={IMG.road} />
          <rect width="740" height="380" fill="#30415A" opacity={0.45 * rainy} />
          <Rain t={t} o={rainy} />
          <Fig href={IMG.ndi} w={435} h={663} x={200} H={270} o={between(t, c.ex, c.ten + 1.5)} />
          <Fig href={IMG.kids} w={528} h={644} x={220} H={270} o={between(t, c.ten + 1.5, c.rain)} />
          <Fig href={IMG.rain} w={576} h={593} x={230} H={250} o={rainy} />
          <Fig href={IMG.parents} w={492} h={663} x={210} H={270} o={between(t, c.parents, c.full)} />
          <Fig href={IMG.kids} w={528} h={644} x={220} H={270} o={ramp(t, c.full - 0.3, 0.5)} />
          {t > c.ten && (
            <g transform={`translate(560,80) scale(${pop(t, c.ten)})`}>
              <circle r="48" fill="#fff" stroke="#E09A12" strokeWidth="5" />
              <text y="10" textAnchor="middle" fontSize="34" fontWeight="900" fill="#E09A12" fontFamily={FONT}>{yrs}</text>
              <text y="30" textAnchor="middle" fontSize="13" fontWeight="800" fill="#8A7B70" fontFamily={FONT}>{L.years}</text>
            </g>
          )}
          <Chip text={L.six} x={560} y={160} s={pop(t, c.ten + 1)} fill="#2563EB" size={15} />
          <Chip text={L.never} x={560} y={215} s={pop(t, c.never)} fill="#1A7F43" size={16} />
          <Chip text={L.ads} x={560} y={265} s={pop(t, c.adv)} fill="#5F6B78" size={15} />
          <g opacity={ramp(t, c.full, 0.5)}>
            <circle cx="620" cy="300" r="60" fill="url(#s9glow)" />
            <Jar t={t} x={620} y={370} H={110} level={1} cracked={0} />
          </g>
        </g>
      )}

      {/* closing: filled drop by drop, lost by the bucket */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.room} />
          <circle cx="300" cy="240" r="130" fill="url(#s9glow)" />
          <Jar t={t} x={300} y={360} H={220} level={1} cracked={0} />
          {[0, 1, 2].map((i) => {
            const k = ((t - c.remember) * 0.8 + i / 3) % 1;
            return t > c.remember ? <image key={i} href={IMG.drop} x={287} y={-40 + 170 * k * k} width="26" height="55" opacity={1 - k * 0.3} /> : null;
          })}
          <Chip text={L.drop} x={560} y={110} s={pop(t, c.remember + 0.6)} fill="#2563EB" size={20} />
          {t > c.askc + 2 && <Confetti t={t} at={c.askc + 2} x={300} y={200} />}
          <Zuri t={t} at={c.now} x={660} y={310} />
        </g>
      )}
    </svg>
  );
}
