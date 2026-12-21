'use client';

// Day 20 — "Build leaders, not followers": the mother eagle stirs the nest,
// four habits, four steps, and the bank manager who let his deputy present.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Strike, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p3d20';
const IMG = {
  cliff: `${A}/cliff.webp`, // the empty nest on the cliff
  nest: `${A}/nest.webp`, // mother eagle and eaglets
  step: `${A}/step.webp`, // an eaglet at the edge
  catch: `${A}/catch.webp`, // she flies below, ready to catch
  soar: `${A}/soar.webp`, // flying alone
  board: `${A}/board.webp`, // the boardroom in Johannesburg
  train: `${A}/train.webp`, // a year of training
  handover: `${A}/handover.webp`, // he hands her the clicker
  present: `${A}/present.webp`, // she presents
  promo: `${A}/promo.webp`, // promoted
  proud: `${A}/proud.webp`, // his proudest day
};

const T = {
  en: { joburg: 'A bank in Johannesburg', year: 'A year training his deputy', hisMoment: 'His own moment — he lets her present', nest: 'A soft nest', stir: 'Then she stirs it up', below: 'She flies below, ready to catch', flies: 'Until they fly on their own', followers: 'Followers who need you', leaders: 'Leaders who no longer do', auth: 'Real authority, not only tasks', habits: ['Give authority', 'Let them decide', 'Protect them when they fail', 'Celebrate their success'], steps: ['I do, you watch', 'We do it together', 'You do, I watch', 'You do it alone'], mistake: 'Small mistake → helped in private', promoted: 'Promoted', proudest: 'His proudest day', measure: 'How many no longer need you?' },
  fr: { joburg: 'Une banque à Johannesburg', year: 'Un an à former son adjointe', hisMoment: 'Son moment à lui — il la laisse présenter', nest: 'Un nid douillet', stir: 'Puis elle le secoue', below: 'Elle vole en dessous, prête à rattraper', flies: 'Jusqu’à ce qu’ils volent seuls', followers: 'Des suiveurs qui ont besoin de vous', leaders: 'Des leaders qui n’en ont plus besoin', auth: 'Une vraie autorité, pas que des tâches', habits: ['Donner l’autorité', 'Les laisser décider', 'Les protéger quand ils échouent', 'Célébrer leurs succès'], steps: ['Je fais, tu regardes', 'Nous faisons ensemble', 'Tu fais, je regarde', 'Tu fais seul'], mistake: 'Petite erreur → aidée en privé', promoted: 'Promue', proudest: 'Son plus beau jour', measure: 'Combien n’ont plus besoin de vous ?' },
  es: { joburg: 'Un banco en Johannesburgo', year: 'Un año formando a su adjunta', hisMoment: 'Su propio momento: la deja presentar', nest: 'Un nido suave', stir: 'Luego lo agita', below: 'Vuela debajo, lista para atrapar', flies: 'Hasta que vuelan solos', followers: 'Seguidores que te necesitan', leaders: 'Líderes que ya no', auth: 'Autoridad real, no solo tareas', habits: ['Dar autoridad', 'Dejarles decidir', 'Protegerlos cuando fallan', 'Celebrar su éxito'], steps: ['Yo hago, tú miras', 'Lo hacemos juntos', 'Tú haces, yo miro', 'Tú lo haces solo'], mistake: 'Pequeño error → ayuda en privado', promoted: 'Ascendida', proudest: 'Su día más feliz', measure: '¿Cuántos ya no te necesitan?' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#E09A12'];

export default function EmpowerScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.eagle);
  const sEagle = between(t, c.eagle, c.four);
  const sHabits = between(t, c.four, c.ex);
  const sBank = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const steps = ramp(t, c.how - 0.3, 0.5);
  const flyAt = c.below + 2.4;
  const trainAt = c.ex + 2.6;
  const presAt = c.present + 2.6;
  const helpAt = c.mistake + 2.2;

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : former des leaders' : 'Animation: build leaders, not followers'}>
      <defs>
        <Glow id="s20glow" />
      </defs>

      {/* followers who need you vs leaders who don't */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.cliff} t={t} a={0} b={c.eagle} fx={300} fy={200} z0={1.0} z1={1.08} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.45" />
          <Chip text={L.followers} x={370} y={100} s={pop(t, 0.4)} fill="#5F6B78" size={18} />
          <Strike text={L.followers} x={370} y={100} size={18} p={ramp(t, c.great, 0.3)} />
          <Chip text={`✓ ${L.leaders}`} x={370} y={170} s={pop(t, c.great + 0.4)} fill="#1A7F43" size={18} />
          <Chip text={L.auth} x={370} y={250} s={pop(t, c.empower)} fill="#E09A12" size={17} />
        </g>
      )}

      {/* the mother eagle */}
      {sEagle > 0.01 && (
        <g opacity={sEagle}>
          <Shot href={IMG.nest} t={t} a={c.eagle} b={c.stirs} o={between(t, c.eagle - 1, c.stirs)} fx={420} fy={200} />
          <g transform={`translate(${Math.sin(t * 14) * 3 * between(t, c.stirs, c.stirs + 1.5)},0)`}>
            <Shot href={IMG.step} t={t} a={c.stirs} b={c.below} o={between(t, c.stirs, c.below)} fx={470} fy={190} />
          </g>
          <Shot href={IMG.catch} t={t} a={c.below} b={flyAt} o={between(t, c.below, flyAt)} fx={480} fy={200} />
          <Shot href={IMG.soar} t={t} a={flyAt} b={c.four} o={ramp(t, flyAt - 0.35, 0.7)} fx={420} fy={190} z0={1.1} z1={1.0} />
          <Band at="bottom" />
          <Chip text={`🪺 ${L.nest}`} x={370} y={340} s={pop(t, c.eagle + 0.8) * (1 - ramp(t, c.stirs - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.stir} x={370} y={340} s={pop(t, c.stirs + 0.2) * (1 - ramp(t, c.below - 0.3, 0.3))} fill="#F76707" size={17} />
          <Chip text={L.below} x={370} y={340} s={pop(t, c.below + 0.3) * (1 - ramp(t, flyAt - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={`🦅 ${L.flies}`} x={370} y={340} s={pop(t, flyAt + 0.2)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* four habits, then four steps */}
      {sHabits > 0.01 && (
        <g opacity={sHabits}>
          <Shot href={IMG.board} t={t} a={c.four} b={c.ex} fx={370} fy={200} z0={1.0} z1={1.08} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.58" />
          <g opacity={1 - steps}>
            {L.habits.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={370} y={80 + i * 70} s={pop(t, [c.h1, c.h2, c.h3, c.h4][i])} fill={COLORS[i]} size={18} />)}
          </g>
          {steps > 0 &&
            L.steps.map((w, i) => {
              const s = pop(t, [c.st1, c.st2, c.st3, c.st4][i]);
              const x = 115 + i * 170;
              const h = 70 + i * 55;
              return s > 0 ? (
                <g key={i} opacity={steps}>
                  <rect x={x - 70} y={360 - h * s} width="140" height={h * s} rx="10" fill={COLORS[i]} stroke="#fff" strokeWidth="3" />
                  <text x={x} y={360 - h * s + 40} textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
                  <Chip text={w} x={x} y={360 - h - 30} s={s} fill={COLORS[i]} size={13} />
                </g>
              ) : null;
            })}
        </g>
      )}

      {/* the bank manager and his deputy */}
      {sBank > 0.01 && (
        <g opacity={sBank}>
          <Shot href={IMG.board} t={t} a={c.ex} b={trainAt} o={between(t, c.ex - 1, trainAt)} fx={300} fy={200} />
          <Shot href={IMG.train} t={t} a={trainAt} b={c.present} o={between(t, trainAt, c.present)} fx={370} fy={180} />
          <Shot href={IMG.handover} t={t} a={c.present} b={presAt} o={between(t, c.present, presAt)} fx={330} fy={180} />
          <Shot href={IMG.present} t={t} a={presAt} b={helpAt} o={between(t, presAt, helpAt)} fx={330} fy={180} />
          <Shot href={IMG.train} t={t} a={helpAt} b={c.promoted} o={between(t, helpAt, c.promoted)} fx={480} fy={180} z0={1.08} z1={1.0} />
          <Shot href={IMG.promo} t={t} a={c.promoted} b={c.proudest} o={between(t, c.promoted, c.proudest)} fx={400} fy={200} />
          <Shot href={IMG.proud} t={t} a={c.proudest} b={c.remember} o={ramp(t, c.proudest - 0.35, 0.7)} fx={330} fy={170} />
          <Band at="bottom" />
          <Chip text={L.joburg} x={370} y={340} s={pop(t, c.ex + 0.6) * (1 - ramp(t, trainAt - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.year} x={370} y={340} s={pop(t, trainAt + 0.2) * (1 - ramp(t, c.present - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={L.hisMoment} x={370} y={340} s={pop(t, c.present + 0.3) * (1 - ramp(t, c.mistake - 0.3, 0.3))} fill="#F76707" size={16} />
          <Chip text={L.mistake} x={370} y={340} s={pop(t, c.mistake + 0.4) * (1 - ramp(t, c.promoted - 0.3, 0.3))} fill="#6741D9" size={17} />
          <Chip text={`✓ ${L.promoted}`} x={370} y={340} s={pop(t, c.promoted + 0.4) * (1 - ramp(t, c.proudest - 0.3, 0.3))} fill="#1A7F43" size={19} />
          {t > c.promoted && t < c.proudest + 1 && <Confetti t={t} at={c.promoted + 0.6} x={590} y={110} />}
          <Chip text={`❤️ ${L.proudest}`} x={370} y={340} s={pop(t, c.proudest + 0.4)} fill="#E09A12" size={18} />
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.soar} t={t} a={c.remember} b={c.now + 2} fx={420} fy={190} z0={1.03} z1={1.12} />
          <Band at="bottom" />
          <Chip text={L.measure} x={370} y={340} s={pop(t, c.remember + 1)} fill="#1A7F43" size={18} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
