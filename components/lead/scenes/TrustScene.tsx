'use client';

// Day 9 — "Build trust": trust is the currency, the water jar filled drop by drop and
// cracked by one lie, four sources of trust, Pa Ndi's ten years.
// Full-screen pictures with a slow camera move; a small jar fills in the corner.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Bg, Chip, Confetti, FONT, Glow, Shot, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d9';
const IMG = {
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  promise: `${A}/promise.webp`, // two people talking, she listens — a promise
  sorry: `${A}/sorry.webp`, // the seller admits a mistake
  leaf: `${A}/leaf-drop.webp`, // a drop on a leaf
  leak: `${A}/jar-leak.webp`, // the cracked jar spilling
  cracked: `${A}/jar-cracked.webp`, // the cracked jar, empty
  ndi: `${A}/ndi.webp`,
  ride: `${A}/ride.webp`,
  rideRain: `${A}/ride-rain.webp`,
  parents: `${A}/parents.webp`,
  talkKids: `${A}/talk-kids.webp`,
  // small cut-outs for the jar that fills
  jar: `${A}/jar.webp`, // 267×392
  full: `${A}/jar-full.webp`, // 255×398
  drop: `${A}/drop.webp`, // 192×406
};

const T = {
  en: { currency: 'Trust = the currency of leadership', without: 'Without it, everything costs double', drops: ['+ Promise kept', '+ Fair', '+ Admit a mistake'], fills: 'Drop by drop', lie: 'One lie', gone: 'Gone in a moment', four: ['Competence', 'Character', 'Consistency', 'Time'], years: 'years', six: '6:30 every morning', rain: 'Rain or shine', recommend: 'Parents he never met recommend him', never: '“Ndi is never late”', ads: 'He has never advertised', full: 'His jar is full' },
  fr: { currency: 'La confiance = la monnaie du leadership', without: 'Sans elle, tout coûte le double', drops: ['+ Promesse tenue', '+ Juste', '+ Erreur reconnue'], fills: 'Goutte à goutte', lie: 'Un mensonge', gone: 'Disparue en un instant', four: ['Compétence', 'Caractère', 'Constance', 'Temps'], years: 'ans', six: '6 h 30 chaque matin', rain: 'Qu’il pleuve ou qu’il vente', recommend: 'Des parents qu’il ne connaît pas le recommandent', never: '« Ndi n’est jamais en retard »', ads: 'Jamais de publicité', full: 'Sa jarre est pleine' },
  es: { currency: 'Confianza = la moneda del liderazgo', without: 'Sin ella, todo cuesta el doble', drops: ['+ Promesa cumplida', '+ Justo', '+ Admitir un error'], fills: 'Gota a gota', lie: 'Una mentira', gone: 'Se va en un momento', four: ['Competencia', 'Carácter', 'Constancia', 'Tiempo'], years: 'años', six: '6:30 cada mañana', rain: 'Llueva o haga sol', recommend: 'Padres que no conoce lo recomiendan', never: '«Ndi nunca llega tarde»', ads: 'Nunca ha hecho publicidad', full: 'Su cántaro está lleno' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75'];

/** the small jar in the corner, filling drop by drop */
function MiniJar({ t, x, y, H, level, drops }: { t: number; x: number; y: number; H: number; level: number; drops: number[] }) {
  const W = (267 / 392) * H;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cy={-H * 0.45} r={H * 0.75} fill="url(#s9glow)" opacity={0.5 * level} />
      <image href={IMG.jar} x={-W / 2} y={-H} width={W} height={H} opacity={1 - level} />
      <image href={IMG.full} x={-W / 2} y={-H} width={W} height={H} opacity={level} />
      {drops.map((at, i) => {
        const k = clamp((t - at) / 0.7);
        return k > 0 && k < 1 ? <image key={i} href={IMG.drop} x={-12} y={-H - 120 + 110 * k * k} width="24" height="51" /> : null;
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

  const level = clamp(0.3 * ramp(t, c.d1 + 0.6, 0.6) + 0.3 * ramp(t, c.d2 + 0.6, 0.6) + 0.4 * ramp(t, c.d3 + 0.6, 0.6));
  const yrs = Math.round(10 * clamp((t - c.ten) / 3));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : bâtir la confiance' : 'Animation: build trust'}>
      <defs>
        <Glow id="s9glow" />
      </defs>

      {/* trust is the currency of leadership */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.promise} t={t} a={0} b={c.jar} fx={370} fy={170} />
          <Band at="bottom" />
          <g transform={`translate(660,70) scale(${pop(t, 0.4)}) rotate(${Math.sin(t * 2) * 6})`}>
            <circle r="40" fill="#E09A12" stroke="#FFF2C2" strokeWidth="6" />
            <path d="M0,-12 C-8,-23 -24,-11 0,9 C24,-11 8,-23 0,-12 Z" fill="#fff" transform="translate(0,4)" />
          </g>
          <Chip text={L.currency} x={370} y={325} s={pop(t, 0.8) * (1 - ramp(t, c.double - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.without} x={370} y={325} s={pop(t, c.double)} fill="#B42318" size={17} />
        </g>
      )}

      {/* the water jar: filled drop by drop, cracked by one lie */}
      {sJar > 0.01 && (
        <g opacity={sJar}>
          <Shot href={IMG.leaf} t={t} a={c.jar} b={c.d3} o={between(t, c.jar - 1, c.d3)} fx={470} fy={250} z1={1.12} />
          <Shot href={IMG.sorry} t={t} a={c.d3} b={c.fills} o={between(t, c.d3, c.fills)} fx={300} fy={180} />
          <Shot href={IMG.leaf} t={t} a={c.fills} b={c.lie} o={between(t, c.fills, c.lie)} fx={470} fy={250} z0={1.12} z1={1.2} />
          <Shot href={IMG.leak} t={t} a={c.lie} b={c.gone} o={between(t, c.lie, c.gone)} fx={420} fy={230} />
          <Shot href={IMG.cracked} t={t} a={c.gone} b={c.four} o={ramp(t, c.gone - 0.35, 0.7)} z0={1.05} z1={1} />
          <g opacity={1 - ramp(t, c.lie - 0.3, 0.4)}>
            <rect x="590" y="180" width="140" height="190" rx="18" fill="#fff" opacity="0.85" />
            <MiniJar t={t} x={660} y={360} H={160} level={level} drops={[c.d1, c.d2, c.d3]} />
          </g>
          <Band at="top" />
          {L.drops.map((w, i) => <Chip key={i} text={w} x={[130, 300, 465][i]} y={40} s={pop(t, [c.d1, c.d2, c.d3][i]) * (1 - ramp(t, c.lie - 0.3, 0.3))} fill={COLORS[i]} size={15} />)}
          <Chip text={L.fills} x={300} y={95} s={pop(t, c.fills) * (1 - ramp(t, c.lie - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={L.lie} x={370} y={45} s={pop(t, c.lie + 0.3) * (1 - ramp(t, c.gone - 0.3, 0.3))} fill="#B42318" size={20} />
          <Chip text={L.gone} x={370} y={45} s={pop(t, c.gone)} fill="#3F3A36" size={18} />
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
          <Shot href={IMG.ndi} t={t} a={c.ex} b={c.ten} o={between(t, c.ex - 1, c.ten)} fx={430} fy={150} />
          <Shot href={IMG.ride} t={t} a={c.ten} b={c.rain} o={between(t, c.ten, c.rain)} fx={420} fy={170} />
          <Shot href={IMG.rideRain} t={t} a={c.rain} b={c.parents} o={between(t, c.rain, c.parents)} fx={420} fy={170} />
          <Shot href={IMG.parents} t={t} a={c.parents} b={c.never} o={between(t, c.parents, c.never)} />
          <Shot href={IMG.talkKids} t={t} a={c.never} b={c.full} o={between(t, c.never, c.full)} fx={300} fy={170} />
          <Shot href={IMG.ride} t={t} a={c.full} b={c.remember} o={ramp(t, c.full - 0.35, 0.7)} fx={420} fy={170} z0={1.07} z1={1.12} />
          {t > c.ten && t < c.parents && (
            <g transform={`translate(670,70) scale(${pop(t, c.ten)})`}>
              <circle r="44" fill="#fff" stroke="#E09A12" strokeWidth="5" />
              <text y="9" textAnchor="middle" fontSize="32" fontWeight="900" fill="#E09A12" fontFamily={FONT}>{yrs}</text>
              <text y="28" textAnchor="middle" fontSize="12" fontWeight="800" fill="#8A7B70" fontFamily={FONT}>{L.years}</text>
            </g>
          )}
          <Band at="bottom" />
          <Chip text={L.six} x={370} y={340} s={pop(t, c.ten + 1) * (1 - ramp(t, c.rain - 0.3, 0.3))} fill="#2563EB" size={16} />
          <Chip text={L.rain} x={370} y={340} s={pop(t, c.rain + 0.2) * (1 - ramp(t, c.parents - 0.3, 0.3))} fill="#3F4A5A" size={16} />
          <Chip text={L.recommend} x={370} y={340} s={pop(t, c.parents + 0.4) * (1 - ramp(t, c.never - 0.3, 0.3))} fill="#6741D9" size={15} />
          <Chip text={L.never} x={370} y={340} s={pop(t, c.never + 0.2) * (1 - ramp(t, c.adv - 0.3, 0.3))} fill="#1A7F43" size={16} />
          <Chip text={L.ads} x={370} y={340} s={pop(t, c.adv) * (1 - ramp(t, c.full - 0.3, 0.3))} fill="#5F6B78" size={16} />
          {t > c.full - 0.3 && (
            <g opacity={ramp(t, c.full - 0.3, 0.5)}>
              <rect x="590" y="160" width="130" height="180" rx="18" fill="#fff" opacity="0.85" />
              <MiniJar t={t} x={655} y={335} H={150} level={1} drops={[]} />
            </g>
          )}
          <Chip text={`✓ ${L.full}`} x={370} y={340} s={pop(t, c.full + 0.3)} fill="#E09A12" size={17} />
          {t > c.full && <Confetti t={t} at={c.full + 0.5} x={655} y={240} />}
        </g>
      )}

      {/* closing: filled drop by drop */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.leaf} t={t} a={c.remember} b={c.now + 2} fx={470} fy={250} z0={1.05} z1={1.15} />
          <Band at="top" />
          <Chip text={L.fills} x={370} y={45} s={pop(t, c.remember + 0.6)} fill="#2563EB" size={20} />
          <g opacity={ramp(t, c.remember + 1, 0.6)}>
            <rect x="40" y="170" width="140" height="190" rx="18" fill="#fff" opacity="0.85" />
            <MiniJar t={t} x={110} y={350} H={160} level={1} drops={[c.remember + 1.5, c.remember + 3, c.askc + 1]} />
          </g>
          <Zuri t={t} at={c.now} x={670} y={300} size={90} />
        </g>
      )}
    </svg>
  );
}
