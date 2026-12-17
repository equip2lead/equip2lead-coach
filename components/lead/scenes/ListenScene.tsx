'use client';

// Day 10 — "Listen first": two ears and one mouth, listen · speak · check,
// the talking drum, and the youth leader who listened to Kofi.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d10';
const IMG = {
  hills: `${A}/bg-hills.webp`,
  hall: `${A}/bg-hall.webp`,
  porch: `${A}/bg-porch.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  listen: `${A}/drum-listen.webp`, // 309×663
  play: `${A}/drum-play.webp`, // 327×663
  leader: `${A}/leader.webp`, // 294×663
  talk: `${A}/porch-talk.webp`, // 417×663
  kofi: `${A}/kofi.webp`, // 276×560
  group: `${A}/group.webp`, // 501×544
  esther: `${A}/esther-ear.webp`, // 324×663
  earmouth: `${A}/earmouth.webp`, // 278×596
};

const T = {
  en: { reply: 'Listening to reply', understand: 'Listening to understand', ratio: '2 ears · 1 mouth', steps: ['Listen', 'Speak', 'Check'], heard: '“What did you hear me say?”', rhythm: 'Hear the rhythm first', what: '“What changed?”', min: 'min', why: 'Dad lost his job · works evenings', sat: 'Saturday morning', back: '+3 came back', open: 'Open ears, open hearts' },
  fr: { reply: 'Écouter pour répondre', understand: 'Écouter pour comprendre', ratio: '2 oreilles · 1 bouche', steps: ['Écouter', 'Parler', 'Vérifier'], heard: '« Qu’as-tu entendu ? »', rhythm: 'D’abord entendre le rythme', what: '« Qu’est-ce qui a changé ? »', min: 'min', why: 'Son père a perdu son emploi · il travaille le soir', sat: 'Samedi matin', back: '+3 sont revenus', open: 'Oreilles ouvertes, cœurs ouverts' },
  es: { reply: 'Escuchar para responder', understand: 'Escuchar para entender', ratio: '2 oídos · 1 boca', steps: ['Escuchar', 'Hablar', 'Comprobar'], heard: '«¿Qué me oíste decir?»', rhythm: 'Primero oír el ritmo', what: '«¿Qué cambió?»', min: 'min', why: 'Su padre perdió el empleo · trabaja de noche', sat: 'Sábado por la mañana', back: '+3 volvieron', open: 'Oídos abiertos, corazones abiertos' },
};
const COLORS = ['#1A7F43', '#F76707', '#2563EB'];

export default function ListenScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.three);
  const sSteps = between(t, c.three, c.drum);
  const sDrum = between(t, c.drum, c.ex);
  const sKofi = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const listenD = between(t, c.hear, c.noone, 0.5);
  const mins = Math.round(20 * clamp((t - c.twenty) / 2.5));
  const back = ramp(t, c.back - 0.3, 0.6);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : écouter d’abord' : 'Animation: listen first'}>
      <defs>
        <Glow id="s10glow" />
      </defs>

      {/* most people listen to reply — a leader listens first */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.room} />
          <Fig href={IMG.esther} w={324} h={663} x={180} H={290} o={ramp(t, 0.2, 0.6)} />
          <Chip text={L.reply} x={520} y={80} s={pop(t, 0.6) * (1 - ramp(t, c.first, 0.4))} fill="#8E99A6" size={16} />
          <Chip text={L.understand} x={520} y={80} s={pop(t, c.first)} fill="#1A7F43" size={16} />
          {/* two ears, one mouth */}
          {t > c.ears && (
            <g transform={`translate(520,240) scale(${pop(t, c.ears)})`}>
              <image href={IMG.earmouth} x="-60" y="-110" width="100" height="214" />
              <text x="70" y="-30" textAnchor="middle" fontSize="40" fontWeight="900" fill="#1A7F43" fontFamily={FONT}>×2</text>
              <text x="70" y="80" textAnchor="middle" fontSize="40" fontWeight="900" fill="#F76707" fontFamily={FONT}>×1</text>
            </g>
          )}
        </g>
      )}

      {/* listen · speak · check */}
      {sSteps > 0.01 && (
        <g opacity={sSteps}>
          <Bg href={IMG.room} />
          {L.steps.map((w, i) => {
            const s = pop(t, [c.s1, c.s2, c.s3][i]);
            const x = 140 + i * 230;
            return (
              <g key={i} transform={`translate(${x},170) scale(${s})`}>
                <circle r="62" fill={COLORS[i]} stroke="#fff" strokeWidth="5" />
                <text y="-6" textAnchor="middle" fontSize="38" fontFamily={FONT}>{['👂', '🗣️', '✔️'][i]}</text>
                <text y="34" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" fontFamily={FONT}>{w}</text>
                {i < 2 && <text x="115" y="10" textAnchor="middle" fontSize="34" fontWeight="900" fill="#8A7B70" fontFamily={FONT}>→</text>}
              </g>
            );
          })}
          <Chip text={L.heard} x={370} y={310} s={pop(t, c.heard)} fill="#2563EB" size={17} />
        </g>
      )}

      {/* the talking drum */}
      {sDrum > 0.01 && (
        <g opacity={sDrum}>
          <Bg href={IMG.hills} />
          {/* waves from hill to hill */}
          {t < c.hear + 0.5 || t > c.noone
            ? [0, 1, 2].map((i) => {
                const k = (t * 0.8 + i / 3) % 1;
                return <circle key={i} cx="180" cy="200" r={30 + 380 * k} fill="none" stroke={t > c.noone ? '#8E99A6' : '#F76707'} strokeWidth="4" opacity={0.7 * (1 - k)} strokeDasharray={t > c.noone ? '8 12' : undefined} />;
              })
            : null}
          <Fig href={IMG.play} w={327} h={663} x={180} H={290} o={1 - listenD} />
          <Fig href={IMG.listen} w={309} h={663} x={180} H={290} o={listenD} />
          <Chip text={L.rhythm} x={520} y={90} s={pop(t, c.hear + 0.4)} fill="#1A7F43" size={17} />
          {t > c.noone && <text x="540" y="230" textAnchor="middle" fontSize="80" fontWeight="900" fill="#8E99A6" opacity={ramp(t, c.noone + 0.6, 0.4)} fontFamily={FONT}>?</text>}
        </g>
      )}

      {/* Kofi */}
      {sKofi > 0.01 && (
        <g opacity={sKofi}>
          <Bg href={IMG.hall} o={1 - between(t, c.visited - 0.3, c.back - 0.3, 0.6)} />
          <Bg href={IMG.porch} o={between(t, c.visited - 0.3, c.back - 0.3, 0.6)} />
          {/* the empty chair */}
          {t < c.visited && (
            <g transform={`translate(560,250) scale(${pop(t, c.stopped)})`}>
              <circle r="50" fill="none" stroke="#F76707" strokeWidth="5" strokeDasharray="10 8" />
              <text y="12" textAnchor="middle" fontSize="34" fontWeight="900" fill="#F76707" fontFamily={FONT}>?</text>
            </g>
          )}
          <Fig href={IMG.leader} w={294} h={663} x={200} H={280} o={between(t, c.ex, c.twenty)} />
          <Fig href={IMG.kofi} w={276} h={560} x={560} H={220} o={between(t, c.visited, c.twenty)} />
          <Fig href={IMG.talk} w={417} h={663} x={230} H={280} o={between(t, c.twenty, c.back)} />
          <Chip text={L.what} x={540} y={70} s={pop(t, c.what) * (1 - ramp(t, c.saturday, 0.4))} fill="#F76707" size={17} />
          {t > c.twenty && t < c.back && (
            <g transform={`translate(560,160) scale(${pop(t, c.twenty)})`}>
              <circle r="46" fill="#fff" stroke="#1A7F43" strokeWidth="5" />
              <path d={`M0,0 L0,-36`} stroke="#1A7F43" strokeWidth="4" strokeLinecap="round" transform={`rotate(${mins * 18})`} />
              <text y="66" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1A7F43" fontFamily={FONT}>{mins} {L.min}</text>
            </g>
          )}
          <Chip text={L.why} x={500} y={280} s={pop(t, c.father) * (1 - ramp(t, c.back, 0.4))} fill="#5F6B78" size={13} />
          <Chip text={`✓ ${L.sat}`} x={540} y={330} s={pop(t, c.saturday) * (1 - ramp(t, c.back, 0.4))} fill="#2563EB" size={16} />
          <Fig href={IMG.group} w={501} h={544} x={300} H={270} o={back} />
          <Chip text={L.back} x={600} y={110} s={pop(t, c.back + 0.8)} fill="#1A7F43" size={18} />
          {t > c.back && <Confetti t={t} at={c.back + 0.5} x={300} y={180} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.room} />
          <circle cx="190" cy="250" r="130" fill="url(#s10glow)" />
          <Fig href={IMG.esther} w={324} h={663} x={190} H={290} />
          <Chip text={L.open} x={520} y={110} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={17} />
          <Zuri t={t} at={c.now} x={660} y={310} />
        </g>
      )}
    </svg>
  );
}
