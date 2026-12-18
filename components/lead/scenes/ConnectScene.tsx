'use client';

// Day 8 — "Connect before you direct": heart before hand, the young king who kept
// the crown but lost the people, three habits, Mrs. Abena's first three weeks.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, Glow, Shot, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d8';
const IMG = {
  care: `${A}/care.webp`, // nurse holding a patient's hands
  king: `${A}/king.webp`, // young king thinking, crown on
  advisers: `${A}/advisers.webp`,
  friends: `${A}/friends.webp`,
  kingSmile: `${A}/king-smile.webp`, // he listens to his friends
  empty: `${A}/bg-empty.webp`, // the empty courtyard at sunset
  steps: `${A}/king-steps.webp`, // alone with the crown
  phone: `${A}/phone.webp`, // asking about the baby photo
  abena: `${A}/abena.webp`,
  tea: `${A}/abena-tea.webp`,
  shake: `${A}/shake.webp`,
};

const T = {
  en: { heart: 'Heart', hand: 'Hand', bridge: 'Connection is the bridge', lighten: '“Make our load lighter”', serve: '“Serve them”', tough: '“Be tougher”', gone: 'The people walked away', lost: 'Kept the crown, lost the people', habits: ['Names & stories', 'Their lives, not only work', 'The small things'], weeks: 'Weeks 1–2: no changes', night: 'Night shifts, tea, listening', hard: '“What makes your work hard?”', week3: 'Week 3: new schedule', noone: 'No one resisted', care: 'They know you care' },
  fr: { heart: 'Cœur', hand: 'Main', bridge: 'La connexion est le pont', lighten: '« Allège notre fardeau »', serve: '« Sers-les »', tough: '« Sois plus dur »', gone: 'Le peuple est parti', lost: 'Il garda la couronne, perdit le peuple', habits: ['Noms et histoires', 'Leur vie, pas que le travail', 'Les petites choses'], weeks: 'Semaines 1–2 : rien ne change', night: 'Gardes de nuit, thé, écoute', hard: '« Qu’est-ce qui rend votre travail difficile ? »', week3: 'Semaine 3 : nouveau planning', noone: 'Personne n’a résisté', care: 'Ils savent que vous tenez à eux' },
  es: { heart: 'Corazón', hand: 'Mano', bridge: 'La conexión es el puente', lighten: '«Aligera nuestra carga»', serve: '«Sírveles»', tough: '«Sé más duro»', gone: 'El pueblo se fue', lost: 'Conservó la corona, perdió al pueblo', habits: ['Nombres e historias', 'Su vida, no solo el trabajo', 'Las cosas pequeñas'], weeks: 'Semanas 1–2: sin cambios', night: 'Turnos de noche, té, escucha', hard: '«¿Qué hace difícil tu trabajo?»', week3: 'Semana 3: nuevo horario', noone: 'Nadie se resistió', care: 'Saben que te importan' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9'];

export default function ConnectScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.king);
  const sKing = between(t, c.king, c.choice);
  const sHabits = between(t, c.choice, c.ex);
  const sAbena = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const bridge = ramp(t, c.bridge, 1.4);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : se connecter avant de diriger' : 'Animation: connect before you direct'}>
      <defs>
        <Glow id="s8glow" />
      </defs>

      {/* touch a heart before you ask for a hand — connection is the bridge */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.care} t={t} a={0} b={c.king} fx={420} fy={250} />
          <Band at="top" />
          <g transform={`translate(110,60) scale(${pop(t, 0.6) * (1 + 0.06 * Math.sin(t * 6))})`}>
            <path d="M0,-12 C-16,-34 -46,-12 0,24 C46,-12 16,-34 0,-12 Z" fill="#E03131" stroke="#fff" strokeWidth="3" />
          </g>
          <Chip text={L.heart} x={190} y={55} s={pop(t, 0.9)} fill="#E03131" size={16} />
          <Chip text={L.hand} x={590} y={55} s={pop(t, c.hand + 0.6)} fill="#5F6B78" size={16} />
          {bridge > 0 && <path d="M240,60 Q400,10 540,60" fill="none" stroke="#FFD15C" strokeWidth="7" strokeLinecap="round" strokeDasharray="330" strokeDashoffset={330 * (1 - bridge)} />}
          <Band at="bottom" o={ramp(t, c.bridge + 0.8, 0.5)} />
          <Chip text={L.bridge} x={370} y={340} s={pop(t, c.bridge + 1)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* the young king */}
      {sKing > 0.01 && (
        <g opacity={sKing}>
          <Shot href={IMG.king} t={t} a={c.king} b={c.advisers} o={between(t, c.king - 1, c.advisers)} fx={500} fy={160} z1={1.1} />
          <Shot href={IMG.advisers} t={t} a={c.advisers} b={c.friends} o={between(t, c.advisers, c.friends)} />
          <Shot href={IMG.friends} t={t} a={c.friends} b={c.listened} o={between(t, c.friends, c.listened)} />
          <Shot href={IMG.kingSmile} t={t} a={c.listened} b={c.away} o={between(t, c.listened, c.away)} fx={500} fy={160} />
          <Shot href={IMG.empty} t={t} a={c.away} b={c.crown} o={between(t, c.away, c.crown)} z1={1.04} />
          <Shot href={IMG.steps} t={t} a={c.crown} b={c.choice} o={ramp(t, c.crown - 0.35, 0.7)} fx={560} fy={250} />
          {/* dust blowing across the empty courtyard */}
          {t > c.away && t < c.crown + 0.5 &&
            [0, 1, 2, 3, 4].map((i) => {
              const k = (t * 0.35 + i / 5) % 1;
              return <ellipse key={i} cx={-60 + 860 * k} cy={300 + i * 14} rx={40 + i * 8} ry="8" fill="#E8C9A0" opacity={0.35 * Math.sin(Math.PI * k)} />;
            })}
          <Band at="bottom" />
          <Chip text={L.lighten} x={370} y={340} s={pop(t, c.people + 0.6) * (1 - ramp(t, c.advisers - 0.3, 0.3))} fill="#7A4A12" size={17} />
          <Chip text={L.serve} x={370} y={340} s={pop(t, c.advisers + 1.2) * (1 - ramp(t, c.friends - 0.3, 0.3))} fill="#1A7F43" size={18} />
          <Chip text={L.tough} x={370} y={340} s={pop(t, c.friends + 0.8) * (1 - ramp(t, c.listened - 0.3, 0.3))} fill="#B42318" size={18} />
          <Chip text={L.gone} x={370} y={340} s={pop(t, c.away + 0.6) * (1 - ramp(t, c.crown - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={L.lost} x={370} y={340} s={pop(t, c.crown + 0.4)} fill="#3F3A36" size={16} />
        </g>
      )}

      {/* three habits of connection */}
      {sHabits > 0.01 && (
        <g opacity={sHabits}>
          <Shot href={IMG.phone} t={t} a={c.choice} b={c.ex} fx={370} fy={200} />
          <Band at="top" />
          {L.habits.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={[140, 370, 600][i]} y={40} s={pop(t, [c.h1, c.h2, c.h3][i])} fill={COLORS[i]} size={14} />)}
        </g>
      )}

      {/* Mrs. Abena's first three weeks */}
      {sAbena > 0.01 && (
        <g opacity={sAbena}>
          <Shot href={IMG.abena} t={t} a={c.ex} b={c.night} o={between(t, c.ex - 1, c.night)} fx={330} fy={150} />
          <Shot href={IMG.tea} t={t} a={c.night} b={c.names} o={between(t, c.night, c.names)} />
          <Shot href={IMG.shake} t={t} a={c.names} b={c.week3} o={between(t, c.names, c.week3)} fx={460} />
          <Shot href={IMG.abena} t={t} a={c.week3} b={c.remember} o={ramp(t, c.week3 - 0.35, 0.7)} fx={330} fy={150} z0={1.07} z1={1.0} />
          <Band at="bottom" />
          <Chip text={L.weeks} x={370} y={340} s={pop(t, c.nothing) * (1 - ramp(t, c.night - 0.3, 0.3))} fill="#5F6B78" size={16} />
          <Chip text={L.night} x={370} y={340} s={pop(t, c.night + 0.4) * (1 - ramp(t, c.hard - 0.3, 0.3))} fill="#3F4A5A" size={16} />
          <Chip text={L.hard} x={370} y={340} s={pop(t, c.hard) * (1 - ramp(t, c.week3 - 0.3, 0.3))} fill="#F76707" size={15} />
          <Chip text={L.week3} x={260} y={340} s={pop(t, c.week3 + 0.3)} fill="#2563EB" size={16} />
          <Chip text={`✓ ${L.noone}`} x={540} y={340} s={pop(t, c.resist)} fill="#1A7F43" size={16} />
          {t > c.resist && <Confetti t={t} at={c.resist + 0.3} x={540} y={300} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.care} t={t} a={c.remember} b={c.now + 2} fx={420} fy={250} z0={1.05} z1={1.12} />
          <Band at="top" />
          <g transform={`translate(120,60) scale(${pop(t, c.remember + 0.5) * (1 + 0.06 * Math.sin(t * 6))})`}>
            <path d="M0,-16 C-22,-46 -62,-16 0,32 C62,-16 22,-46 0,-16 Z" fill="#E03131" stroke="#fff" strokeWidth="3" />
          </g>
          <Chip text={L.care} x={370} y={50} s={pop(t, c.remember + 2.5)} fill="#E09A12" size={17} />
          <Zuri t={t} at={c.now} x={670} y={300} size={90} />
        </g>
      )}
    </svg>
  );
}
