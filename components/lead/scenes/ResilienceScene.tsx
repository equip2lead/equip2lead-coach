'use client';

// Day 7 — "Stand firm under pressure": every leader falls, 27 years, better or bitter,
// four traps, grow your roots, the young woman's three tries, the closing of Path 1.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, Fig, Glow, Rain, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p1d7';
const IMG = {
  storm: `${A}/bg-storm.webp`,
  sunny: `${A}/bg-sunny.webp`,
  cell: `${A}/bg-cell.webp`,
  study: `${A}/bg-study.webp`,
  roots: `${A}/roots.webp`, // full scene 1280×853
  sad: `${A}/sad.webp`, // cut-out 700×640
  partners: `${A}/partners.webp`, // full scene
  cert: `${A}/cert.webp`, // full scene
  teach: `${A}/teach.webp`, // full scene
  hide: `${A}/hide.webp`, // full scene
  room: '/lead/art/scenes/p1d2/bg-room.webp',
};

const T = {
  en: { falls: 'Every leader falls', bounce: 'Bounce back', years: 'years', learn: ['Read', 'Learn', 'Master yourself'], peace: 'Ready to lead', better: 'Better', bitter: 'Bitter', traps: ['Hiding', 'Replaying', 'Comparing', 'Suffering without learning'], roots: ['People who love you', 'Daily habits', 'Your body', 'A new question'], why: 'Why me?', what: 'What is this building in me?', more: 'More than your story', path: 'Path 1 complete', tries: ['Try 1', 'Try 2', 'Try 3'], rooted: 'Rooted', days: 'days' },
  fr: { falls: 'Tout leader tombe', bounce: 'Rebondir', years: 'ans', learn: ['Lire', 'Apprendre', 'Se maîtriser'], peace: 'Prêt à diriger', better: 'Meilleur', bitter: 'Amer', traps: ['S’isoler', 'Rejouer', 'Se comparer', 'Souffrir sans apprendre'], roots: ['Ceux qui vous aiment', 'Vos habitudes', 'Votre corps', 'Une nouvelle question'], why: 'Pourquoi moi ?', what: 'Qu’est-ce que cela construit en moi ?', more: 'Plus que votre histoire', path: 'Parcours 1 terminé', tries: ['Essai 1', 'Essai 2', 'Essai 3'], rooted: 'Enraciné', days: 'jours' },
  es: { falls: 'Todo líder cae', bounce: 'Volver a levantarse', years: 'años', learn: ['Leer', 'Aprender', 'Dominarse'], peace: 'Listo para liderar', better: 'Mejor', bitter: 'Amargo', traps: ['Esconderse', 'Repetirlo', 'Compararse', 'Sufrir sin aprender'], roots: ['Quienes te aman', 'Tus hábitos', 'Tu cuerpo', 'Una nueva pregunta'], why: '¿Por qué a mí?', what: '¿Qué está construyendo esto en mí?', more: 'Más que tu historia', path: 'Camino 1 completo', tries: ['Intento 1', 'Intento 2', 'Intento 3'], rooted: 'Enraizado', days: 'días' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75'];

/** a full-screen picture with a slow camera move (zoom in from `z0` to `z1` between a and b) */
function Shot({ href, t, a, b, o = 1, z0 = 1, z1 = 1.08, fx = 370, fy = 190, panY = 0 }: { href: string; t: number; a: number; b: number; o?: number; z0?: number; z1?: number; fx?: number; fy?: number; panY?: number }) {
  if (o <= 0.01) return null;
  const k = clamp((t - a) / Math.max(1, b - a));
  const z = z0 + (z1 - z0) * k;
  return (
    <g opacity={o} transform={`translate(${fx},${fy}) scale(${z}) translate(${-fx},${-fy - panY * k})`}>
      <image href={href} x="0" y="0" width="740" height="380" preserveAspectRatio="xMidYMid slice" />
    </g>
  );
}

export default function ResilienceScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sFall = between(t, -1, c.mandela);
  const sCell = between(t, c.mandela, c.bitter);
  const sTraps = between(t, c.bitter, c.roots);
  const sRoots = between(t, c.roots, c.ex);
  const sStory = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  // a ball that falls and bounces back
  const bt = t - c.bounce;
  const ballY = bt < 0 ? 120 : 120 + 180 * Math.abs(Math.cos(Math.min(bt, 3) * 2.2)) * Math.exp(-0.35 * Math.min(bt, 3));
  const years = Math.round(27 * clamp((t - c.years) / 2.5));
  const sunny = ramp(t, c.path1 - 0.3, 0.8);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : tenir bon sous la pression' : 'Animation: stand firm under pressure'}>
      <defs>
        <Glow id="s7glow" />
        <linearGradient id="s7shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* every leader falls — resilience is bouncing back */}
      {sFall > 0.01 && (
        <g opacity={sFall}>
          <Bg href={IMG.storm} />
          <Rain t={t} />
          <Chip text={L.falls} x={370} y={60} s={pop(t, 0.2)} fill="#3F4A5A" size={22} />
          {t > c.bounce - 0.5 && <circle cx="370" cy={ballY} r="26" fill="#F76707" stroke="#fff" strokeWidth="4" />}
          <Chip text={`↑ ${L.bounce}`} x={560} y={160} s={pop(t, c.bounce + 0.8)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* 27 years in a cell — reading, learning, ready to lead */}
      {sCell > 0.01 && (
        <g opacity={sCell}>
          <Bg href={IMG.cell} />
          <polygon points="420,0 520,0 640,380 300,380" fill="#FFE8A3" opacity={0.18 + 0.2 * ramp(t, c.read, 1.5)} />
          {t > c.years && (
            <g transform={`translate(370,140) scale(${pop(t, c.years)})`}>
              <circle r="64" fill="#fff" opacity="0.95" />
              <text y="12" textAnchor="middle" fontSize="48" fontWeight="900" fill="#3F4A5A" fontFamily="Nunito, system-ui, sans-serif">{years}</text>
              <text y="38" textAnchor="middle" fontSize="15" fontWeight="800" fill="#8A7B70" fontFamily="Nunito, system-ui, sans-serif">{L.years}</text>
            </g>
          )}
          {L.learn.map((w, i) => <Chip key={i} text={w} x={180 + i * 190} y={290} s={pop(t, c.read + i * 0.7)} fill={COLORS[i]} size={17} />)}
          <Chip text={L.peace} x={370} y={345} s={pop(t, c.peace)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* better or bitter — and the four traps */}
      {sTraps > 0.01 && (
        <g opacity={sTraps}>
          <Bg href={IMG.storm} o={1 - ramp(t, c.traps - 0.3, 0.6)} />
          <Shot href={IMG.hide} t={t} a={c.traps} b={c.roots} o={ramp(t, c.traps - 0.3, 0.6)} fx={560} />
          <rect width="740" height="380" fill="url(#s7shade)" opacity={ramp(t, c.traps - 0.3, 0.6)} />
          <Chip text={L.better} x={200} y={60} s={pop(t, c.bitter) * (1 - ramp(t, c.traps, 0.4))} fill="#1A7F43" size={22} />
          <Chip text={L.bitter} x={540} y={60} s={pop(t, c.bitter + 0.6) * (1 - ramp(t, c.traps, 0.4))} fill="#7C2D12" size={22} />
          {/* acid eats its own container */}
          {t > c.acid && (
            <g opacity={ramp(t, c.acid, 0.5) * (1 - ramp(t, c.traps, 0.5))}>
              <path d="M330,130 h80 l-10,120 a30,30 0 0 1 -60,0 z" fill="#B7F3B0" opacity="0.7" stroke="#fff" strokeWidth="3" />
              {[0, 1, 2].map((i) => <circle key={i} cx={350 + i * 20} cy={270 + ((t * 40 + i * 13) % 60)} r="5" fill="#7BD66F" />)}
            </g>
          )}
          {L.traps.map((w, i) => {
            const at = [c.t1, c.t2, c.t3, c.t4][i];
            const y = 90 + i * 64;
            return (
              <g key={i}>
                <Chip text={w} x={180} y={y} s={pop(t, at)} fill="#2B2F36" size={18} />
                <Strike text={w} x={180} y={y} size={18} p={ramp(t, at + 0.9, 0.3)} />
              </g>
            );
          })}
        </g>
      )}

      {/* grow your roots, like the baobab */}
      {sRoots > 0.01 && (
        <g opacity={sRoots}>
          <g opacity={1 - sunny}>
            <g transform={`translate(0,${-120 * ramp(t, c.roots, 3)})`}>
              <image href={IMG.roots} x="0" y="0" width="740" height="493" />
            </g>
            {/* the roots glow as each one is named */}
            <ellipse cx="370" cy="330" rx={300 * ramp(t, c.r1, 1.2)} ry={60 * ramp(t, c.r1, 1.2)} fill="url(#s7glow)" opacity="0.55" />
          </g>
          <Bg href={IMG.sunny} o={sunny} />
          {L.roots.map((w, i) => <Chip key={i} text={w} x={[150, 590, 150, 590][i]} y={[250, 250, 320, 320][i]} s={pop(t, [c.r1, c.r2, c.r3, c.r4][i]) * (1 - ramp(t, c.whatq - 0.4, 0.4))} fill={COLORS[i]} size={16} />)}
          <Chip text={L.why} x={370} y={60} s={pop(t, c.r4 + 0.8) * (1 - ramp(t, c.path1 - 0.4, 0.4))} fill="#8E99A6" size={16} />
          <Strike text={L.why} x={370} y={60} size={16} p={ramp(t, c.whatq - 0.3, 0.3) * (1 - ramp(t, c.path1 - 0.4, 0.2))} />
          <Chip text={L.what} x={370} y={115} s={pop(t, c.whatq) * (1 - ramp(t, c.path1 - 0.4, 0.4))} fill="#1A7F43" size={16} />
          <Chip text={L.more} x={370} y={300} s={pop(t, c.more) * (1 - ramp(t, c.path1 - 0.4, 0.4))} fill="#E09A12" size={18} />
          <Chip text={`✓ ${L.path}`} x={370} y={330} s={pop(t, c.path1)} fill="#1A7F43" size={20} />
          {t > c.path1 && <Confetti t={t} at={c.path1 + 0.3} x={370} y={300} />}
        </g>
      )}

      {/* the young woman who failed twice */}
      {sStory > 0.01 && (
        <g opacity={sStory}>
          <g opacity={between(t, c.ex, c.partner)}>
            <Bg href={IMG.room} />
            <rect width="740" height="380" fill="#1F2937" opacity={0.25 * ramp(t, c.hid, 1)} />
            <Fig href={IMG.sad} w={700} h={640} x={230} H={300} y={372} />
          </g>
          <Shot href={IMG.partners} t={t} a={c.partner} b={c.five} o={between(t, c.partner, c.five)} />
          <Shot href={IMG.study} t={t} a={c.five} b={c.third} o={between(t, c.five, c.third)} fx={560} z1={1.12} />
          <Shot href={IMG.cert} t={t} a={c.third} b={c.helps} o={between(t, c.third, c.helps)} />
          <Shot href={IMG.teach} t={t} a={c.helps} b={c.remember} o={ramp(t, c.helps - 0.3, 0.6)} />
          {/* her three tries */}
          {L.tries.map((w, i) => {
            const at = [c.hid, c.second, c.third][i];
            const ok = i === 2;
            return <Chip key={i} text={`${w} ${ok ? '✓' : '✕'}`} x={600} y={50 + i * 52} s={pop(t, at) * (1 - ramp(t, c.third + 1.6, 0.4))} fill={ok ? '#1A7F43' : '#B42318'} size={16} />;
          })}
          <Chip text={L.what} x={520} y={330} s={pop(t, c.second + 1) * (1 - ramp(t, c.partner, 0.4))} fill="#1A7F43" size={14} />
          {t > c.third && t < c.helps + 1 && <Confetti t={t} at={c.third + 0.6} x={560} y={170} />}
          <Chip text={L.rooted} x={600} y={330} s={pop(t, c.deeper)} fill="#E09A12" size={20} />
        </g>
      )}

      {/* closing: rooted leaders rise again — seven days walked */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.cert} t={t} a={c.remember} b={c.seven} o={1 - ramp(t, c.seven - 0.5, 0.8)} />
          <Bg href={IMG.sunny} o={ramp(t, c.seven - 0.5, 0.8)} />
          <Chip text={L.rooted} x={600} y={60} s={pop(t, c.remember + 0.6) * (1 - ramp(t, c.seven - 0.5, 0.4))} fill="#1A7F43" size={20} />
          <Chip text={L.what} x={500} y={330} s={pop(t, c.askc + 1) * (1 - ramp(t, c.seven - 0.5, 0.4))} fill="#F76707" size={14} />
          {t > c.seven &&
            Array.from({ length: 7 }, (_, i) => (
              <g key={i} transform={`translate(${232 + i * 46},335) scale(${pop(t, c.seven + i * 0.18)})`}>
                <circle r="18" fill="#1A7F43" stroke="#fff" strokeWidth="3" />
                <text y="6" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" fontFamily="Nunito, system-ui, sans-serif">{i + 1}</text>
              </g>
            ))}
          {t > c.seven + 1.4 && <Confetti t={t} at={c.seven + 1.4} x={370} y={300} />}
          <Zuri t={t} at={c.now} x={670} y={300} size={90} />
        </g>
      )}
    </svg>
  );
}
