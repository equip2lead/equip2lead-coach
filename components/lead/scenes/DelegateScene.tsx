'use client';

// Day 12 — "Delegate and develop": the tired leader, the wise elder's advice,
// five steps of delegation, and Aunty Bih's niece.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d12';
const IMG = {
  folders: `${A}/folders.webp`, // the man in blue carrying everything
  tired: `${A}/tired.webp`, // the young leader, worn out, the queue waiting
  advise: `${A}/advise.webp`, // the elder advising him
  chosen: `${A}/chosen.webp`, // the elder handing staffs to capable people
  queue: `${A}/queue.webp`, // everyone served, smiling
  planning: `${A}/planning.webp`, // the leader who multiplied himself
  bihShop: `${A}/bih-shop.webp`, // Aunty Bih's busy shop
  bihCook: `${A}/bih-cook.webp`, // doing everything herself
  bihNiece: `${A}/bih-niece.webp`, // training the niece
  niece: `${A}/niece.webp`, // the niece counting alone
  nieceTrain: `${A}/niece-train.webp`, // the niece trains the new girl
  holiday: `${A}/holiday.webp`, // Aunty Bih's first holiday
};

const T = {
  en: { alone: 'Does everything alone', tired: 'Tired · grows nobody', disputes: 'From morning to evening…', advice: 'Let others carry the load', better: 'Everyone served better', notdump: 'Not dumping: growing people', steps: ['I do it', 'I do · you’re with me', 'You do · I’m with you', 'You do it', 'You do · someone’s with you'], mult: 'Multiplied!', shop: 'A busy food shop in Bamenda', herself: 'Did everything herself', train: ['Watches', 'Counts with her', 'Counts · Aunty watches', 'Counts alone'], trains: 'Now the niece trains the new girl', holiday: 'First holiday in 8 years', more: 'More money that week', shoulders: 'More shoulders, further' },
  fr: { alone: 'Fait tout seul', tired: 'Fatigué · ne fait grandir personne', disputes: 'Du matin au soir…', advice: 'Laisse-les porter la charge', better: 'Tout le monde mieux servi', notdump: 'Pas se débarrasser : faire grandir', steps: ['Je le fais', 'Je fais · tu es avec moi', 'Tu fais · je suis avec toi', 'Tu le fais', 'Tu fais · quelqu’un est avec toi'], mult: 'Multiplié !', shop: 'Un restaurant animé à Bamenda', herself: 'Elle faisait tout elle-même', train: ['Regarde', 'Compte avec elle', 'Compte · Tata regarde', 'Compte seule'], trains: 'La nièce forme la nouvelle', holiday: 'Premières vacances en 8 ans', more: 'Plus d’argent cette semaine', shoulders: 'Plus d’épaules, plus loin' },
  es: { alone: 'Lo hace todo solo', tired: 'Cansado · no hace crecer a nadie', disputes: 'De la mañana a la noche…', advice: 'Deja que otros lleven la carga', better: 'Todos mejor servidos', notdump: 'No es descargar: es hacer crecer', steps: ['Yo lo hago', 'Yo hago · tú conmigo', 'Tú haces · yo contigo', 'Tú lo haces', 'Tú haces · alguien contigo'], mult: '¡Multiplicado!', shop: 'Un restaurante concurrido en Bamenda', herself: 'Lo hacía todo ella misma', train: ['Mira', 'Cuenta con ella', 'Cuenta · la tía mira', 'Cuenta sola'], trains: 'La sobrina forma a la nueva', holiday: 'Primeras vacaciones en 8 años', more: 'Más dinero esa semana', shoulders: 'Más hombros, más lejos' },
};
const COLORS = ['#F76707', '#E09A12', '#1A7F43', '#2563EB', '#6741D9'];

export default function DelegateScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.story);
  const sStory = between(t, c.story, c.dump);
  const sSteps = between(t, c.dump, c.ex);
  const sBih = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const reveal = ramp(t, c.mult - 0.2, 0.6); // the dark cover lifts when he has multiplied himself
  const w = [c.w1, c.w2, c.w3, c.w4];

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : déléguer et faire grandir' : 'Animation: delegate and develop'}>
      <defs>
        <Glow id="s12glow" />
      </defs>

      {/* the leader who does everything alone is tired */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.folders} t={t} a={0} b={c.story} fx={420} fy={200} z0={1.0} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.alone} x={370} y={340} s={pop(t, 0.6) * (1 - ramp(t, c.tired - 0.3, 0.3))} fill="#5F6B78" size={18} />
          <Chip text={L.tired} x={370} y={340} s={pop(t, c.tired)} fill="#B42318" size={18} />
        </g>
      )}

      {/* the great leader and the wise elder */}
      {sStory > 0.01 && (
        <g opacity={sStory}>
          <Shot href={IMG.tired} t={t} a={c.story} b={c.elder} o={between(t, c.story - 1, c.elder)} fx={260} fy={180} />
          <Shot href={IMG.advise} t={t} a={c.elder} b={c.chosen} o={between(t, c.elder, c.chosen)} fx={560} fy={170} />
          <Shot href={IMG.chosen} t={t} a={c.chosen} b={c.chosen + 2.4} o={between(t, c.chosen, c.chosen + 2.4)} fx={420} fy={190} />
          <Shot href={IMG.queue} t={t} a={c.chosen + 2.4} b={c.dump} o={ramp(t, c.chosen + 2.05, 0.7)} fx={200} fy={170} />
          <Band at="bottom" />
          <Chip text={`⏳ ${L.disputes}`} x={370} y={340} s={pop(t, c.story + 0.8) * (1 - ramp(t, c.choose - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={L.advice} x={370} y={340} s={pop(t, c.choose) * (1 - ramp(t, c.chosen + 2.1, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={`✓ ${L.better}`} x={370} y={340} s={pop(t, c.chosen + 2.6)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* five steps — then he has multiplied himself */}
      {sSteps > 0.01 && (
        <g opacity={sSteps}>
          <Shot href={IMG.planning} t={t} a={c.dump} b={c.ex} fx={370} fy={170} z0={1.08} z1={1.0} />
          <rect width="740" height="380" fill="#1B1410" opacity={0.62 * (1 - reveal)} />
          <g opacity={1 - reveal}>
            <Chip text={L.notdump} x={370} y={40} s={pop(t, c.dump + 1)} fill="#E09A12" size={16} />
            {L.steps.map((txt, i) => {
              const at = [c.s1, c.s2, c.s3, c.s4, c.s5][i];
              const s = pop(t, at);
              const x = 85 + i * 142;
              const h = 60 + i * 45;
              return s > 0 ? (
                <g key={i}>
                  <rect x={x - 62} y={360 - h * s} width="124" height={h * s} rx="10" fill={COLORS[i]} stroke="#fff" strokeWidth="2" />
                  <text x={x} y={350 - h * s + 34} textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
                  <foreignObject x={x - 66} y={360 - h - 70} width="132" height="64">
                    <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 800, color: '#fff', textAlign: 'center', lineHeight: 1.15, opacity: s > 0.9 ? 1 : s, textShadow: '0 1px 3px rgba(0,0,0,.6)' }}>{txt}</div>
                  </foreignObject>
                </g>
              ) : null;
            })}
          </g>
          <Band at="bottom" o={reveal} />
          <Chip text={`× ${L.mult}`} x={370} y={340} s={pop(t, c.mult + 0.3)} fill="#6741D9" size={22} />
          {t > c.mult && <Confetti t={t} at={c.mult + 0.4} x={370} y={180} />}
        </g>
      )}

      {/* Aunty Bih */}
      {sBih > 0.01 && (
        <g opacity={sBih}>
          <Shot href={IMG.bihShop} t={t} a={c.ex} b={c.herself} o={between(t, c.ex - 1, c.herself)} fx={300} fy={180} />
          <Shot href={IMG.bihCook} t={t} a={c.herself} b={c.w1} o={between(t, c.herself, c.w1)} fx={380} fy={170} />
          <Shot href={IMG.bihNiece} t={t} a={c.w1} b={c.w4} o={between(t, c.w1, c.w4)} fx={420} fy={200} />
          <Shot href={IMG.niece} t={t} a={c.w4} b={c.trains} o={between(t, c.w4, c.trains)} fx={330} fy={170} />
          <Shot href={IMG.nieceTrain} t={t} a={c.trains} b={c.holiday} o={between(t, c.trains, c.holiday)} fx={370} fy={190} />
          <Shot href={IMG.holiday} t={t} a={c.holiday} b={c.remember} o={ramp(t, c.holiday - 0.35, 0.7)} fx={330} fy={150} />
          <Band at="bottom" />
          <Band at="top" o={between(t, c.w1 - 0.3, c.trains)} />
          <Chip text={L.shop} x={370} y={340} s={pop(t, c.ex + 0.8) * (1 - ramp(t, c.herself - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.herself} x={370} y={340} s={pop(t, c.herself + 0.3) * (1 - ramp(t, c.w1 - 0.3, 0.3))} fill="#5F6B78" size={17} />
          {/* the niece's four stages */}
          {t > c.w1 - 0.3 && t < c.trains + 0.3 &&
            L.train.map((txt, i) => {
              const on = t > w[i];
              const cur = on && (i === 3 || t < w[i + 1]);
              return (
                <g key={i} transform={`translate(${107 + i * 175},40) scale(${pop(t, w[i] - 0.2)})`} opacity={cur ? 1 : 0.85}>
                  <rect x="-85" y="-20" width="170" height="40" rx="14" fill={cur ? COLORS[i] : on ? '#3F4A5A' : '#5F6B78'} stroke="#fff" strokeWidth={cur ? 3 : 0} />
                  <text y="6" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily={FONT}>
                    {i + 1}. {txt}
                  </text>
                </g>
              );
            })}
          <Chip text={`✓ ${L.trains}`} x={370} y={340} s={pop(t, c.trains + 0.3) * (1 - ramp(t, c.holiday - 0.3, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={`🧳 ${L.holiday}`} x={370} y={340} s={pop(t, c.holiday + 0.4) * (1 - ramp(t, c.holiday + 3, 0.3))} fill="#0B7A75" size={17} />
          <Chip text={`+ ${L.more}`} x={370} y={340} s={pop(t, c.holiday + 3.3)} fill="#1A7F43" size={18} />
          {t > c.holiday + 3.3 && <Confetti t={t} at={c.holiday + 3.5} x={370} y={170} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.chosen} t={t} a={c.remember} b={c.now + 2} fx={500} fy={200} z0={1.03} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.shoulders} x={370} y={340} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={18} />
          <Zuri t={t} at={c.now} x={685} y={290} size={80} />
        </g>
      )}
    </svg>
  );
}
