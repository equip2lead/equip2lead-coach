'use client';

// Day 10 — "Listen first": two ears and one mouth, listen · speak · check,
// the talking drum, and the youth leader who listened to Kofi.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d10';
const IMG = {
  mentor: `${A}/mentor.webp`, // the young man talks, the leader listens
  earmouth: `${A}/earmouth.webp`,
  hall: `${A}/hall.webp`, // the empty youth hall, chairs in a circle
  drumHill: `${A}/drum-hill.webp`,
  drumPlay: `${A}/drum-play.webp`, // eyes closed, feeling the rhythm
  drumListen: `${A}/drum-listen.webp`,
  kofiSad: `${A}/kofi-sad.webp`,
  porchTalk: `${A}/porch-talk.webp`,
  kofiHome: `${A}/kofi-home.webp`,
  group: `${A}/group.webp`,
  leader: `${A}/leader.webp`,
};

const T = {
  en: { reply: 'Listening to reply', understand: 'Listening to understand', ratio: '2 ears · 1 mouth', steps: ['Listen', 'Speak', 'Check'], heard: '“What did you hear me say?”', rhythm: 'First, hear the rhythm', nohear: 'Never hears → no one follows', empty: 'Kofi stopped coming', what: '“What changed?”', min: 'min', why: 'Dad lost his job · Kofi works evenings', sat: 'Meeting moved to Saturday morning', back: 'Kofi came back — with 3 friends', open: 'Open ears, open hearts' },
  fr: { reply: 'Écouter pour répondre', understand: 'Écouter pour comprendre', ratio: '2 oreilles · 1 bouche', steps: ['Écouter', 'Parler', 'Vérifier'], heard: '« Qu’as-tu entendu ? »', rhythm: 'D’abord, entendre le rythme', nohear: 'N’entend jamais → personne ne suit', empty: 'Kofi ne venait plus', what: '« Qu’est-ce qui a changé ? »', min: 'min', why: 'Son père a perdu son emploi · Kofi travaille le soir', sat: 'Réunion déplacée au samedi matin', back: 'Kofi est revenu — avec 3 amis', open: 'Oreilles ouvertes, cœurs ouverts' },
  es: { reply: 'Escuchar para responder', understand: 'Escuchar para entender', ratio: '2 oídos · 1 boca', steps: ['Escuchar', 'Hablar', 'Comprobar'], heard: '«¿Qué me oíste decir?»', rhythm: 'Primero, oír el ritmo', nohear: 'Nunca oye → nadie le sigue', empty: 'Kofi dejó de venir', what: '«¿Qué cambió?»', min: 'min', why: 'Su padre perdió el empleo · Kofi trabaja de noche', sat: 'Reunión al sábado por la mañana', back: 'Kofi volvió — con 3 amigos', open: 'Oídos abiertos, corazones abiertos' },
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

  const mins = Math.round(20 * clamp((t - c.twenty) / 2.5));
  const deaf = ramp(t, c.noone - 0.3, 0.5);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : écouter d’abord' : 'Animation: listen first'}>
      <defs>
        <Glow id="s10glow" />
      </defs>

      {/* most people listen to reply — a leader listens first; two ears, one mouth */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.mentor} t={t} a={0} b={c.ears} o={1 - ramp(t, c.ears - 0.35, 0.7)} fx={560} fy={170} />
          <Shot href={IMG.earmouth} t={t} a={c.ears} b={c.three} o={ramp(t, c.ears - 0.35, 0.7)} fx={300} fy={200} />
          <Band at="bottom" />
          <Chip text={L.reply} x={370} y={340} s={pop(t, 0.6) * (1 - ramp(t, c.first - 0.3, 0.3))} fill="#8E99A6" size={17} />
          <Chip text={`✓ ${L.understand}`} x={370} y={340} s={pop(t, c.first) * (1 - ramp(t, c.ears - 0.3, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={L.ratio} x={370} y={340} s={pop(t, c.ears + 0.6)} fill="#E09A12" size={19} />
        </g>
      )}

      {/* listen · speak · check */}
      {sSteps > 0.01 && (
        <g opacity={sSteps}>
          <Shot href={IMG.hall} t={t} a={c.three} b={c.drum} z1={1.05} />
          <rect width="740" height="380" fill="#2B1A0E" opacity="0.35" />
          {L.steps.map((w, i) => {
            const s = pop(t, [c.s1, c.s2, c.s3][i]);
            const x = 140 + i * 230;
            return (
              <g key={i} transform={`translate(${x},160) scale(${s})`}>
                <circle r="62" fill={COLORS[i]} stroke="#fff" strokeWidth="5" />
                <text y="-6" textAnchor="middle" fontSize="38" fontFamily={FONT}>{['👂', '🗣️', '✔️'][i]}</text>
                <text y="34" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" fontFamily={FONT}>{w}</text>
                {i < 2 && <text x="115" y="10" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fff" fontFamily={FONT}>→</text>}
              </g>
            );
          })}
          <Chip text={L.heard} x={370} y={310} s={pop(t, c.heard)} fill="#2563EB" size={17} />
        </g>
      )}

      {/* the talking drum: the drummer first learns to hear */}
      {sDrum > 0.01 && (
        <g opacity={sDrum}>
          <Shot href={IMG.drumHill} t={t} a={c.drum} b={c.hear} o={between(t, c.drum - 1, c.hear)} fx={300} fy={220} />
          <Shot href={IMG.drumPlay} t={t} a={c.hear} b={c.noone} o={between(t, c.hear, c.noone)} fx={430} fy={180} />
          <Shot href={IMG.drumHill} t={t} a={c.noone} b={c.ex} o={ramp(t, c.noone - 0.35, 0.7)} fx={300} fy={220} z0={1.07} z1={1.0} />
          <rect width="740" height="380" fill="#3A3A3A" opacity={0.35 * deaf} />
          {/* waves from hill to hill — orange when the message carries, grey and broken when no one hears */}
          {(t < c.hear || t > c.noone) &&
            [0, 1, 2].map((i) => {
              const k = (t * 0.8 + i / 3) % 1;
              return <circle key={i} cx="430" cy="240" r={30 + 360 * k} fill="none" stroke={deaf > 0.5 ? '#C9C9C9' : '#FFB347'} strokeWidth="7" opacity={0.95 * (1 - k)} strokeDasharray={deaf > 0.5 ? '10 14' : undefined} />;
            })}
          <Band at="bottom" />
          <Chip text={L.rhythm} x={370} y={340} s={pop(t, c.hear + 0.4) * (1 - ramp(t, c.noone - 0.3, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={L.nohear} x={370} y={340} s={pop(t, c.noone + 0.4)} fill="#5F6B78" size={16} />
        </g>
      )}

      {/* Kofi */}
      {sKofi > 0.01 && (
        <g opacity={sKofi}>
          <Shot href={IMG.hall} t={t} a={c.ex} b={c.visited} o={between(t, c.ex - 1, c.visited)} z0={1.1} z1={1.0} />
          <Shot href={IMG.kofiSad} t={t} a={c.visited} b={c.twenty} o={between(t, c.visited, c.twenty)} fx={470} fy={170} />
          <Shot href={IMG.porchTalk} t={t} a={c.twenty} b={c.saturday} o={between(t, c.twenty, c.saturday)} fx={500} fy={180} />
          <Shot href={IMG.kofiHome} t={t} a={c.saturday} b={c.back} o={between(t, c.saturday, c.back)} fx={300} fy={160} />
          <Shot href={IMG.group} t={t} a={c.back} b={c.remember} o={ramp(t, c.back - 0.35, 0.7)} />
          {/* the empty chair */}
          {t < c.visited && (
            <g transform={`translate(370,250) scale(${pop(t, c.stopped)})`}>
              <circle r="46" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="10 8" />
              <text y="13" textAnchor="middle" fontSize="36" fontWeight="900" fill="#fff" fontFamily={FONT}>?</text>
            </g>
          )}
          {t > c.twenty && t < c.saturday && (
            <g transform={`translate(80,80) scale(${pop(t, c.twenty)})`}>
              <circle r="44" fill="#fff" stroke="#1A7F43" strokeWidth="5" />
              <path d="M0,0 L0,-32" stroke="#1A7F43" strokeWidth="4" strokeLinecap="round" transform={`rotate(${mins * 18})`} />
              <text y="66" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" stroke="#1A7F43" strokeWidth="1" fontFamily={FONT}>{mins} {L.min}</text>
            </g>
          )}
          <Band at="bottom" />
          <Chip text={L.empty} x={370} y={340} s={pop(t, c.stopped) * (1 - ramp(t, c.what - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={L.what} x={370} y={340} s={pop(t, c.what) * (1 - ramp(t, c.father - 0.3, 0.3))} fill="#F76707" size={17} />
          <Chip text={L.why} x={370} y={340} s={pop(t, c.father + 0.3) * (1 - ramp(t, c.saturday - 0.3, 0.3))} fill="#3F4A5A" size={14} />
          <Chip text={`✓ ${L.sat}`} x={370} y={340} s={pop(t, c.saturday + 0.3) * (1 - ramp(t, c.back - 0.3, 0.3))} fill="#2563EB" size={15} />
          <Chip text={L.back} x={370} y={340} s={pop(t, c.back + 0.6)} fill="#1A7F43" size={17} />
          {t > c.back && <Confetti t={t} at={c.back + 0.5} x={370} y={160} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.leader} t={t} a={c.remember} b={c.now + 2} fx={240} fy={180} z0={1.03} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.open} x={370} y={340} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={18} />
          <Zuri t={t} at={c.now} x={670} y={110} size={90} />
        </g>
      )}
    </svg>
  );
}
