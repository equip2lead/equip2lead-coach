'use client';

// Day 17 — "Coach with questions": hold the lamp so they walk, five questions,
// and the young shop manager who found the answer himself.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d17';
const IMG = {
  upset: `${A}/upset.webp`, // the young manager, worried
  q: `${A}/qmark.webp`,
  night: `${A}/night.webp`, // the path at night
  office: `${A}/office.webp`, // the shop office in Dar es Salaam
  super: `${A}/super.webp`, // the supervisor asks
  idea: `${A}/idea.webp`, // he finds it himself
  phone: `${A}/phone.webp`, // calling the customer back
};

/** A small lantern with its pool of light. */
function Lantern({ x, y, o = 1 }: { x: number; y: number; o?: number }) {
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r="120" fill="url(#s17glow)" opacity="0.75" />
      <g transform={`translate(${x},${y - 40})`}>
        <path d="M-6 -26 Q0 -36 6 -26" stroke="#3B2A1A" strokeWidth="3" fill="none" />
        <rect x="-10" y="-26" width="20" height="6" rx="2" fill="#3B2A1A" />
        <rect x="-12" y="-20" width="24" height="30" rx="6" fill="#FFD27A" stroke="#3B2A1A" strokeWidth="3" />
        <rect x="-10" y="10" width="20" height="5" rx="2" fill="#3B2A1A" />
      </g>
    </g>
  );
}

const T = {
  en: { answer: 'Give the answer', need: '…they always need you', ask: 'Ask questions', lamp: 'Hold the lamp — they walk', qs: ['What happened?', 'What caused it?', 'What have you learned?', 'What could you do differently?', 'What will you do next?'], gone: 'A big customer left', dar: 'A shop in Dar es Salaam', asks: 'She asks — she doesn’t lecture', never: '“I never called him back”', plan: 'Call every customer after a problem', won: 'Customer won back', grow: 'Asking grows tomorrow’s leader' },
  fr: { answer: 'Donner la réponse', need: '…il aura toujours besoin de vous', ask: 'Poser des questions', lamp: 'Tenir la lampe — il marche', qs: ['Que s’est-il passé ?', 'Qu’est-ce qui l’a causé ?', 'Qu’as-tu appris ?', 'Que pourrais-tu faire autrement ?', 'Que vas-tu faire maintenant ?'], gone: 'Un gros client est parti', dar: 'Une boutique à Dar es Salaam', asks: 'Elle questionne — sans faire la leçon', never: '« Je ne l’ai jamais rappelé »', plan: 'Rappeler chaque client après un problème', won: 'Client reconquis', grow: 'Questionner forme le leader de demain' },
  es: { answer: 'Dar la respuesta', need: '…siempre te necesitarán', ask: 'Hacer preguntas', lamp: 'Sostener la lámpara — ellos caminan', qs: ['¿Qué pasó?', '¿Qué lo causó?', '¿Qué aprendiste?', '¿Qué harías distinto?', '¿Qué harás ahora?'], gone: 'Se fue un gran cliente', dar: 'Una tienda en Dar es Salaam', asks: 'Ella pregunta, no sermonea', never: '«Nunca le devolví la llamada»', plan: 'Llamar a cada cliente tras un problema', won: 'Cliente recuperado', grow: 'Preguntar forma al líder de mañana' },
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

  // the lamp moves up the path, step by step
  const walk = clamp((t - c.lamp) / Math.max(2, c.five - c.lamp));
  const lx = 345 + 135 * walk;
  const ly = 372 - 125 * walk;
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
          <Shot href={IMG.upset} t={t} a={0} b={c.coach} o={between(t, -1, c.coach)} fx={420} fy={170} />
          <Shot href={IMG.q} t={t} a={c.coach} b={c.path} o={ramp(t, c.coach - 0.35, 0.7)} fx={370} fy={170} z0={1.1} z1={1.0} />
          <Band at="bottom" />
          <Chip text={L.answer} x={370} y={340} s={pop(t, 0.8) * (1 - ramp(t, c.always + 0.6, 0.3))} fill="#5F6B78" size={18} />
          <Chip text={L.need} x={370} y={340} s={pop(t, c.always + 1) * (1 - ramp(t, c.coach + 0.3, 0.3))} fill="#B42318" size={17} />
          <Chip text={`✓ ${L.ask}`} x={370} y={340} s={pop(t, c.coach + 0.6)} fill="#1A7F43" size={19} />
        </g>
      )}

      {/* the lamp on the night path */}
      {sPath > 0.01 && (
        <g opacity={sPath}>
          <Shot href={IMG.night} t={t} a={c.path} b={c.five} fx={420} fy={260} z0={1.0} z1={1.1} />
          <Lantern x={lx} y={ly} o={ramp(t, c.path + 0.8, 0.8)} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const k = i / 6;
            return k < walk ? <ellipse key={i} cx={345 + 135 * k + (i % 2 ? 8 : -8)} cy={372 - 125 * k} rx="5" ry="3" fill="#FFE2A8" opacity="0.7" /> : null;
          })}
          <Band at="bottom" o={ramp(t, c.lamp, 0.4)} />
          <Chip text={`🏮 ${L.lamp}`} x={370} y={340} s={pop(t, c.lamp + 0.3)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* five questions */}
      {sQs > 0.01 && (
        <g opacity={sQs}>
          <Shot href={IMG.q} t={t} a={c.five} b={c.ex} fx={370} fy={190} z0={1.0} z1={1.08} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.5" />
          {L.qs.map((w, i) => (
            <Chip key={i} text={`${i + 1}. ${w}`} x={370} y={58 + i * 66} s={pop(t, [c.q1, c.q2, c.q3, c.q4, c.q5][i])} fill={COLORS[i]} size={17} />
          ))}
        </g>
      )}

      {/* the young shop manager */}
      {sShop > 0.01 && (
        <g opacity={sShop}>
          <Shot href={IMG.office} t={t} a={c.ex} b={c.left} o={between(t, c.ex - 1, c.left)} fx={370} fy={200} />
          <Shot href={IMG.upset} t={t} a={c.left} b={c.asked} o={between(t, c.left, c.asked)} fx={420} fy={170} />
          <Shot href={IMG.super} t={t} a={c.asked} b={c.third} o={between(t, c.asked, c.third)} fx={400} fy={170} />
          <Shot href={IMG.idea} t={t} a={c.third} b={c.won} o={between(t, c.third, c.won)} fx={420} fy={170} />
          <Shot href={IMG.phone} t={t} a={c.won} b={c.remember} o={ramp(t, c.won - 0.35, 0.7)} fx={420} fy={170} />
          {t > c.asked && t < c.won &&
            [0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${250 + i * 60},44) scale(${pop(t, c.asked + 0.3 + i * 0.01) * (i < qn ? 1 : 0.8)})`}>
                <circle r="22" fill={i < qn ? COLORS[i] : '#8E99A6'} stroke="#fff" strokeWidth="4" />
                <text y="8" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily={FONT}>?</text>
              </g>
            ))}
          <Band at="bottom" />
          <Chip text={L.dar} x={370} y={340} s={pop(t, c.ex + 0.8) * (1 - ramp(t, c.left - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.gone} x={370} y={340} s={pop(t, c.left + 0.3) * (1 - ramp(t, c.asked - 0.3, 0.3))} fill="#B42318" size={17} />
          <Chip text={L.asks} x={370} y={340} s={pop(t, c.asked + 0.3) * (1 - ramp(t, c.third + 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={L.never} x={370} y={340} s={pop(t, c.third + 0.6) * (1 - ramp(t, c.fifth + 0.3, 0.3))} fill="#3F4A5A" size={17} />
          <Chip text={`✓ ${L.plan}`} x={370} y={340} s={pop(t, c.fifth + 0.6) * (1 - ramp(t, c.won - 0.3, 0.3))} fill="#1A7F43" size={16} />
          <Chip text={`📞 ${L.won}`} x={370} y={340} s={pop(t, c.won + 0.5)} fill="#E09A12" size={18} />
          {t > c.won && <Confetti t={t} at={c.won + 0.6} x={370} y={140} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.night} t={t} a={c.remember} b={c.now + 2} fx={420} fy={240} z0={1.08} z1={1.0} />
          <Lantern x={480} y={247} />
          <Band at="bottom" />
          <Chip text={L.grow} x={370} y={340} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={18} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
