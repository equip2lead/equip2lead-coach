'use client';

// Day 12 — "Delegate and develop": the tired leader, the wise elder's advice,
// five steps of delegation, and Aunty Bih's niece.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Glow, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d12';
const IMG = {
  queue: `${A}/bg-queue.webp`,
  shop: `${A}/bg-shop.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  folders: `${A}/folders.webp`, // 327×576
  tired: `${A}/tired.webp`, // 327×538
  advise: `${A}/advise.webp`, // 327×576
  chosen: `${A}/chosen.webp`, // 579×576
  bih: `${A}/bih.webp`, // 399×576
  bihNiece: `${A}/bih-niece.webp`, // 366×530
  niece: `${A}/niece.webp`, // 300×534
  nieceTrain: `${A}/niece-train.webp`, // 327×500
  holiday: `${A}/holiday.webp`, // 366×576
};

const T = {
  en: { alone: 'Does everything alone', tired: 'Tired · grows nobody', advice: 'Let others carry the load', better: 'Everyone served better', notdump: 'Not dumping: growing people', steps: ['I do it', 'I do · you’re with me', 'You do · I’m with you', 'You do it', 'You do · someone’s with you'], mult: 'Multiplied!', holiday: 'First holiday in 8 years', more: 'More money that week', shoulders: 'More shoulders, further' },
  fr: { alone: 'Fait tout seul', tired: 'Fatigué · ne fait grandir personne', advice: 'Laisse-les porter la charge', better: 'Tout le monde mieux servi', notdump: 'Pas se débarrasser : faire grandir', steps: ['Je le fais', 'Je fais · tu es avec moi', 'Tu fais · je suis avec toi', 'Tu le fais', 'Tu fais · quelqu’un est avec toi'], mult: 'Multiplié !', holiday: 'Premières vacances en 8 ans', more: 'Plus d’argent cette semaine', shoulders: 'Plus d’épaules, plus loin' },
  es: { alone: 'Lo hace todo solo', tired: 'Cansado · no hace crecer a nadie', advice: 'Deja que otros lleven la carga', better: 'Todos mejor servidos', notdump: 'No es descargar: es hacer crecer', steps: ['Yo lo hago', 'Yo hago · tú conmigo', 'Tú haces · yo contigo', 'Tú lo haces', 'Tú haces · alguien contigo'], mult: '¡Multiplicado!', holiday: 'Primeras vacaciones en 8 años', more: 'Más dinero esa semana', shoulders: 'Más hombros, más lejos' },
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

  const chosen = ramp(t, c.chosen - 0.3, 0.6);
  // the niece's four stages: watch, with her, while she watched, alone — then trains the new girl
  const stage = t < c.train ? 0 : t < c.train + 4.5 ? 1 : t < c.trains ? 2 : t < c.holiday ? 3 : 4;

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : déléguer et faire grandir' : 'Animation: delegate and develop'}>
      <defs>
        <Glow id="s12glow" />
      </defs>

      {/* the leader who does everything alone is tired */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.shop} />
          <g transform={`rotate(${Math.sin(t * 3) * 3},370,380)`}>
            <Fig href={IMG.folders} w={327} h={576} x={370} H={300} o={ramp(t, 0.2, 0.6)} />
          </g>
          <Chip text={L.alone} x={150} y={90} s={pop(t, 0.6)} fill="#5F6B78" size={17} />
          <Chip text={L.tired} x={590} y={150} s={pop(t, c.tired)} fill="#B42318" size={15} />
        </g>
      )}

      {/* the great leader and the wise elder */}
      {sStory > 0.01 && (
        <g opacity={sStory}>
          <Bg href={IMG.queue} />
          <Fig href={IMG.tired} w={327} h={538} x={200} H={260} o={1 - chosen} />
          <Fig href={IMG.advise} w={327} h={576} x={560} H={270} o={ramp(t, c.elder - 0.3, 0.6) * (1 - chosen)} />
          <Chip text={L.advice} x={540} y={70} s={pop(t, c.choose) * (1 - chosen)} fill="#1A7F43" size={16} />
          <Fig href={IMG.chosen} w={579} h={576} x={370} H={280} o={chosen} />
          <Chip text={`✓ ${L.better}`} x={370} y={60} s={pop(t, c.chosen + 1.5)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* five steps */}
      {sSteps > 0.01 && (
        <g opacity={sSteps}>
          <Bg href={IMG.room} />
          <Chip text={L.notdump} x={370} y={40} s={pop(t, c.dump + 1)} fill="#E09A12" size={16} />
          {L.steps.map((w, i) => {
            const at = [c.s1, c.s2, c.s3, c.s4, c.s5][i];
            const s = pop(t, at);
            const x = 85 + i * 142;
            const h = 60 + i * 45;
            return s > 0 ? (
              <g key={i}>
                <rect x={x - 62} y={360 - h * s} width="124" height={h * s} rx="10" fill={COLORS[i]} />
                <text x={x} y={350 - h * s + 34} textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
                <foreignObject x={x - 66} y={360 - h - 70} width="132" height="64">
                  <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 800, color: '#2B211C', textAlign: 'center', lineHeight: 1.15, opacity: s > 0.9 ? 1 : s }}>{w}</div>
                </foreignObject>
              </g>
            ) : null;
          })}
          <Chip text={L.mult} x={150} y={95} s={pop(t, c.mult)} fill="#6741D9" size={20} />
          {t > c.mult && <Confetti t={t} at={c.mult + 0.2} x={150} y={95} />}
        </g>
      )}

      {/* Aunty Bih */}
      {sBih > 0.01 && (
        <g opacity={sBih}>
          <Bg href={IMG.shop} />
          <Fig href={IMG.bih} w={399} h={576} x={200} H={280} o={stage === 0 ? 1 : 0} />
          <Fig href={IMG.bihNiece} w={366} h={530} x={200} H={270} o={stage === 1 ? 1 : 0} />
          <Fig href={IMG.niece} w={300} h={534} x={200} H={270} o={stage === 2 ? 1 : 0} />
          <Fig href={IMG.nieceTrain} w={327} h={500} x={200} H={260} o={stage === 3 ? 1 : 0} />
          <Fig href={IMG.holiday} w={366} h={576} x={200} H={280} o={stage === 4 ? 1 : 0} />
          {stage >= 1 &&
            [0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${430 + i * 70},90) scale(${pop(t, c.train + i * 1.3)})`}>
                <circle r="24" fill={stage >= 1 && t > c.train + i * 1.3 ? COLORS[i] : '#ccc'} stroke="#fff" strokeWidth="4" />
                <text y="8" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
              </g>
            ))}
          <Chip text={L.holiday} x={530} y={200} s={pop(t, c.holiday + 0.4)} fill="#0B7A75" size={16} />
          <Chip text={`+ ${L.more}`} x={530} y={260} s={pop(t, c.holiday + 2.5)} fill="#1A7F43" size={16} />
          {t > c.holiday + 2.5 && <Confetti t={t} at={c.holiday + 2.7} x={530} y={240} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.shop} />
          <Fig href={IMG.chosen} w={579} h={576} x={230} H={280} />
          <Chip text={L.shoulders} x={540} y={110} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={17} />
          <Zuri t={t} at={c.now} x={660} y={310} />
        </g>
      )}
    </svg>
  );
}
