'use client';

// Day 8 — "Connect before you direct": heart before hand, the young king who kept
// the crown but lost the people, three habits, Mrs. Abena's first three weeks.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d8';
const IMG = {
  court: `${A}/bg-court.webp`,
  empty: `${A}/bg-empty.webp`,
  ward: `${A}/bg-ward.webp`,
  king: `${A}/king.webp`, // 282×699
  kingSad: `${A}/king-sad.webp`, // 330×602
  advisers: `${A}/advisers.webp`, // 432×699
  friends: `${A}/friends.webp`, // 372×590
  abena: `${A}/abena.webp`, // 267×699 (photo card)
  tea: `${A}/abena-tea.webp`, // 420×699 (photo card)
  shake: `${A}/shake.webp`, // 408×579
  phone: `${A}/phone.webp`, // 432×699
};

const T = {
  en: { heart: 'Heart', hand: 'Hand', bridge: 'Connection', lighten: 'Make our load lighter', serve: 'Serve them', tough: 'Be tougher', lost: 'Kept the crown, lost the people', habits: ['Names & stories', 'Their lives, not only work', 'The small things'], weeks: 'Weeks 1–2: no changes', night: 'Night shifts', hard: 'What makes your work hard?', week3: 'Week 3: new schedule', noone: 'No one resisted', care: 'They know you care' },
  fr: { heart: 'Cœur', hand: 'Main', bridge: 'Connexion', lighten: 'Allège notre fardeau', serve: 'Sers-les', tough: 'Sois plus dur', lost: 'Il garda la couronne, perdit le peuple', habits: ['Noms et histoires', 'Leur vie, pas que le travail', 'Les petites choses'], weeks: 'Semaines 1–2 : rien ne change', night: 'Gardes de nuit', hard: 'Qu’est-ce qui rend votre travail difficile ?', week3: 'Semaine 3 : nouveau planning', noone: 'Personne n’a résisté', care: 'Ils savent que vous tenez à eux' },
  es: { heart: 'Corazón', hand: 'Mano', bridge: 'Conexión', lighten: 'Aligera nuestra carga', serve: 'Sírveles', tough: 'Sé más duro', lost: 'Conservó la corona, perdió al pueblo', habits: ['Nombres e historias', 'Su vida, no solo el trabajo', 'Las cosas pequeñas'], weeks: 'Semanas 1–2: sin cambios', night: 'Turnos de noche', hard: '¿Qué hace difícil tu trabajo?', week3: 'Semana 3: nuevo horario', noone: 'Nadie se resistió', care: 'Saben que te importan' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75'];

export default function ConnectScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.king);
  const sKing = between(t, c.king, c.choice);
  const sHabits = between(t, c.choice, c.ex);
  const sAbena = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const bridge = ramp(t, c.bridge, 1.4);
  const gone = ramp(t, c.away, 1.5);
  const chosen = ramp(t, c.listened, 0.6);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : se connecter avant de diriger' : 'Animation: connect before you direct'}>
      <defs>
        <Glow id="s8glow" />
      </defs>

      {/* touch a heart before you ask for a hand — connection is the bridge */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.ward} />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.35" />
          <Fig href={IMG.phone} w={432} h={699} x={370} H={300} o={ramp(t, 0.2, 0.6)} />
          <g transform={`translate(160,140) scale(${pop(t, 0.6)})`}>
            <path d="M0,-12 C-16,-34 -46,-12 0,24 C46,-12 16,-34 0,-12 Z" fill="#E03131" />
          </g>
          <Chip text={L.heart} x={160} y={200} s={pop(t, 0.9)} fill="#E03131" size={16} />
          <Chip text={L.hand} x={580} y={200} s={pop(t, c.hand + 1)} fill="#5F6B78" size={16} />
          {bridge > 0 && (
            <path d="M160,240 Q370,100 580,240" fill="none" stroke="#E09A12" strokeWidth="8" strokeLinecap="round" strokeDasharray="520" strokeDashoffset={520 * (1 - bridge)} />
          )}
          <Chip text={L.bridge} x={370} y={140} s={pop(t, c.bridge + 1.2)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* the young king */}
      {sKing > 0.01 && (
        <g opacity={sKing}>
          <Bg href={IMG.court} o={1 - gone} />
          <Bg href={IMG.empty} o={gone} />
          <Chip text={L.lighten} x={370} y={45} s={pop(t, c.people) * (1 - ramp(t, c.advisers, 0.4))} fill="#7A4A12" size={16} />
          <Fig href={IMG.king} w={282} h={699} x={370} H={280} o={1 - ramp(t, c.crown - 0.3, 0.5)} />
          <Fig href={IMG.kingSad} w={330} h={602} x={370} H={250} o={ramp(t, c.crown - 0.3, 0.5)} />
          {/* the advisers and the friends */}
          <Fig href={IMG.advisers} w={432} h={699} x={130} H={250} o={pop(t, c.advisers) * (1 - 0.6 * chosen) * (1 - gone)} />
          <Chip text={L.serve} x={130} y={110} s={pop(t, c.advisers + 0.8) * (1 - gone)} fill="#1A7F43" size={16} />
          <circle cx="610" cy="270" r={120 * chosen * (1 - gone)} fill="url(#s8glow)" />
          <Fig href={IMG.friends} w={372} h={590} x={610} H={230} o={pop(t, c.friends) * (1 - gone)} />
          <Chip text={L.tough} x={610} y={110} s={pop(t, c.friends + 0.8) * (1 - gone)} fill="#B42318" size={16} />
          <Chip text={L.lost} x={370} y={60} s={pop(t, c.crown + 0.4)} fill="#3F4A5A" size={16} />
        </g>
      )}

      {/* three habits of connection */}
      {sHabits > 0.01 && (
        <g opacity={sHabits}>
          <Bg href={IMG.ward} />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.35" />
          <Fig href={IMG.phone} w={432} h={699} x={200} H={300} />
          {L.habits.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={530} y={120 + i * 70} s={pop(t, [c.h1, c.h2, c.h3][i])} fill={COLORS[i]} size={16} />)}
        </g>
      )}

      {/* Mrs. Abena's first three weeks */}
      {sAbena > 0.01 && (
        <g opacity={sAbena}>
          <Bg href={IMG.ward} />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.3" />
          {/* her photo cards */}
          <g opacity={between(t, c.ex, c.night)}>
            <image href={IMG.abena} x="90" y="60" width="115" height="301" />
          </g>
          <g opacity={between(t, c.night, c.names)}>
            <image href={IMG.tea} x="60" y="70" width="173" height="288" />
          </g>
          <Fig href={IMG.shake} w={408} h={579} x={170} H={260} o={ramp(t, c.names - 0.3, 0.5)} />
          <Chip text={L.weeks} x={520} y={70} s={pop(t, c.nothing)} fill="#5F6B78" size={15} />
          <Chip text={L.night} x={520} y={125} s={pop(t, c.night)} fill="#3F4A5A" size={15} />
          {/* her question */}
          {t > c.hard && (
            <g transform={`translate(500,200) scale(${pop(t, c.hard)})`}>
              <rect x="-200" y="-30" width="400" height="60" rx="18" fill="#fff" stroke="#F76707" strokeWidth="3" />
              <text y="7" textAnchor="middle" fontSize="15" fontWeight="800" fill="#2B211C" fontFamily={FONT}>{L.hard}</text>
            </g>
          )}
          <Chip text={L.week3} x={520} y={275} s={pop(t, c.week3)} fill="#2563EB" size={16} />
          <Chip text={`✓ ${L.noone}`} x={520} y={330} s={pop(t, c.resist)} fill="#1A7F43" size={17} />
          {t > c.resist && <Confetti t={t} at={c.resist + 0.3} x={520} y={300} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.ward} />
          <rect width="740" height="380" fill="#FFF7EC" opacity="0.35" />
          <Fig href={IMG.shake} w={408} h={579} x={200} H={270} />
          <g transform={`translate(520,110) scale(${pop(t, c.remember + 0.5) * (1 + 0.06 * Math.sin(t * 6))})`}>
            <path d="M0,-18 C-24,-50 -70,-18 0,36 C70,-18 24,-50 0,-18 Z" fill="#E03131" />
          </g>
          <Chip text={L.care} x={520} y={200} s={pop(t, c.remember + 2.5)} fill="#E09A12" size={16} />
          <Zuri t={t} at={c.now} x={660} y={310} />
        </g>
      )}
    </svg>
  );
}
