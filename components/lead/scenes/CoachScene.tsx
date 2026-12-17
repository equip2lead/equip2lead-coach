'use client';

// Day 17 — "Coach with questions": hold the lamp so they walk, five questions,
// and the young shop manager who found the answer himself.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d17';
const IMG = {
  night: `${A}/bg-night.webp`,
  shop: `${A}/bg-shop.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  lamp: `${A}/lamp.webp`, // 489×477
  walker: `${A}/walker.webp`, // 314×466
  upset: `${A}/upset.webp`, // 399×477
  super: `${A}/super.webp`, // 432×424
  idea: `${A}/idea.webp`, // 477×477
  phone: `${A}/phone.webp`, // 642×477
  q: `${A}/qmark.webp`, // 312×477
};

const T = {
  en: { answer: 'Give the answer', need: '…they always need you', ask: 'Ask questions', lamp: 'Hold the lamp — they walk', qs: ['What happened?', 'What caused it?', 'What have you learned?', 'What could you do differently?', 'What will you do next?'], gone: 'A big customer left', never: '“I never called him back”', plan: 'Call every customer after a problem', won: 'Customer won back', grow: 'Asking grows tomorrow’s leader' },
  fr: { answer: 'Donner la réponse', need: '…il aura toujours besoin de vous', ask: 'Poser des questions', lamp: 'Tenir la lampe — il marche', qs: ['Que s’est-il passé ?', 'Qu’est-ce qui l’a causé ?', 'Qu’as-tu appris ?', 'Que pourrais-tu faire autrement ?', 'Que vas-tu faire maintenant ?'], gone: 'Un gros client est parti', never: '« Je ne l’ai jamais rappelé »', plan: 'Rappeler chaque client après un problème', won: 'Client reconquis', grow: 'Questionner forme le leader de demain' },
  es: { answer: 'Dar la respuesta', need: '…siempre te necesitarán', ask: 'Hacer preguntas', lamp: 'Sostener la lámpara — ellos caminan', qs: ['¿Qué pasó?', '¿Qué lo causó?', '¿Qué aprendiste?', '¿Qué harías distinto?', '¿Qué harás ahora?'], gone: 'Se fue un gran cliente', never: '«Nunca le devolví la llamada»', plan: 'Llamar a cada cliente tras un problema', won: 'Cliente recuperado', grow: 'Preguntar forma al líder de mañana' },
};
const COLORS = ['#F76707', '#E09A12', '#1A7F43', '#2563EB', '#6741D9'];

export default function CoachScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.path);
  const sPath = between(t, c.path, c.five);
  const sQs = between(t, c.five, c.ex);
  const sShop = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const walk = clamp((t - c.lamp) / Math.max(2, c.five - c.lamp));
  // the supervisor's five questions, counted one by one
  const qn = Math.min(5, Math.max(0, Math.floor(((t - c.asked) / Math.max(1, c.fifth - c.asked)) * 4) + 1));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : accompagner par les questions' : 'Animation: coach with questions'}>
      <defs>
        <Glow id="s17glow" />
      </defs>

      {/* giving the answer vs asking questions */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.shop} />
          <Fig href={IMG.upset} w={399} h={477} x={200} H={250} o={ramp(t, 0.2, 0.6)} />
          <Chip text={L.answer} x={530} y={80} s={pop(t, 0.8)} fill="#8E99A6" size={17} />
          <Chip text={L.need} x={530} y={130} s={pop(t, c.always + 1)} fill="#B42318" size={14} />
          <Strike text={L.answer} x={530} y={80} size={17} p={ramp(t, c.coach, 0.3)} />
          <Fig href={IMG.q} w={312} h={477} x={530} H={150} y={350} s={pop(t, c.coach + 0.3)} />
          <Chip text={L.ask} x={530} y={190} s={pop(t, c.coach + 0.6)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* the lamp on the night path */}
      {sPath > 0.01 && (
        <g opacity={sPath}>
          <Bg href={IMG.night} />
          <rect width="740" height="380" fill="#0B1530" opacity="0.35" />
          <circle cx={180 + 300 * walk} cy="250" r="190" fill="url(#s17glow)" opacity="0.6" />
          <Fig href={IMG.lamp} w={489} h={477} x={180} H={250} />
          <Fig href={IMG.walker} w={314} h={466} x={380 + 220 * walk} H={230} y={375 + Math.abs(Math.sin(t * 6)) * -4} o={ramp(t, c.lamp - 0.3, 0.5)} />
          <Chip text={L.lamp} x={500} y={60} s={pop(t, c.lamp + 0.5)} fill="#E09A12" size={17} />
        </g>
      )}

      {/* five questions */}
      {sQs > 0.01 && (
        <g opacity={sQs}>
          <Bg href={IMG.room} />
          <Fig href={IMG.q} w={312} h={477} x={130} H={240} y={340} s={pop(t, c.five)} />
          {L.qs.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={470} y={60 + i * 62} s={pop(t, [c.q1, c.q2, c.q3, c.q4, c.q5][i])} fill={COLORS[i]} size={15} />)}
        </g>
      )}

      {/* the young shop manager */}
      {sShop > 0.01 && (
        <g opacity={sShop}>
          <Bg href={IMG.shop} />
          <Fig href={IMG.upset} w={399} h={477} x={200} H={250} o={between(t, c.ex, c.asked)} />
          <Chip text={L.gone} x={530} y={80} s={pop(t, c.left) * (1 - ramp(t, c.asked, 0.4))} fill="#B42318" size={16} />
          <Fig href={IMG.super} w={432} h={424} x={200} H={230} o={between(t, c.asked, c.third)} />
          {t > c.asked && t < c.won &&
            [0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${420 + i * 60},70) scale(${pop(t, c.asked + 0.3 + i * 0.01) * (i < qn ? 1 : 0.8)})`}>
                <circle r="22" fill={i < qn ? COLORS[i] : '#D6CFC7'} stroke="#fff" strokeWidth="4" />
                <text y="8" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily={FONT}>?</text>
              </g>
            ))}
          <Fig href={IMG.idea} w={477} h={477} x={210} H={250} o={between(t, c.third, c.won)} />
          <Chip text={L.never} x={530} y={170} s={pop(t, c.third + 0.6) * (1 - ramp(t, c.won, 0.4))} fill="#3F4A5A" size={14} />
          <Chip text={`✓ ${L.plan}`} x={510} y={240} s={pop(t, c.fifth + 0.6) * (1 - ramp(t, c.won, 0.4))} fill="#1A7F43" size={13} />
          <Fig href={IMG.phone} w={642} h={477} x={250} H={250} o={ramp(t, c.won - 0.3, 0.5)} />
          <Chip text={L.won} x={590} y={100} s={pop(t, c.won + 0.5)} fill="#E09A12" size={17} />
          {t > c.won && <Confetti t={t} at={c.won + 0.6} x={590} y={110} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.night} />
          <circle cx="200" cy="250" r="160" fill="url(#s17glow)" opacity="0.6" />
          <Fig href={IMG.lamp} w={489} h={477} x={200} H={250} />
          <Chip text={L.grow} x={510} y={110} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={15} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
