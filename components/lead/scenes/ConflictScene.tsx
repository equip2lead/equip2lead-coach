'use client';

// Day 13 — "Handle conflict well": two elephants and the grass, three rules,
// the rope, and the choir leader's tea.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Bg, Chip, Confetti, FONT, Fig, Strike, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d13';
const IMG = {
  field: `${A}/bg-field.webp`,
  trampled: `${A}/bg-trampled.webp`,
  choir: `${A}/bg-choir.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  elephants: `${A}/elephants.webp`, // card 414×558
  ropeVs: `${A}/rope-vs.webp`, // 513×558
  ropeWith: `${A}/rope-with.webp`, // 516×558
  upset: `${A}/upset.webp`, // 354×558
  lead: `${A}/choirlead.webp`, // 279×558
  tea: `${A}/tea.webp`, // card 582×558
  duet: `${A}/duet.webp`, // 402×482
};

const T = {
  en: { notprob: 'Conflict is not the problem', badly: 'Handled badly is', team: 'The team gets trampled', rules: ['Go privately first', 'Attack the problem', 'Finish with an agreement'], good: '“This deadline was missed”', bad: '“You are lazy”', problem: 'THE PROBLEM', same: 'Same side of the rope', said: 'Nothing said at rehearsal', want: '“What do you both want?”', sing: '“For it to sing well”', agree: ['Take turns', 'Come to me first'], fight: 'Fight the problem, not the person' },
  fr: { notprob: 'Le conflit n’est pas le problème', badly: 'Mal géré, il l’est', team: 'L’équipe est piétinée', rules: ['D’abord en privé', 'Attaquez le problème', 'Terminez par un accord'], good: '« Ce délai n’a pas été respecté »', bad: '« Tu es paresseux »', problem: 'LE PROBLÈME', same: 'Du même côté de la corde', said: 'Rien dit à la répétition', want: '« Que voulez-vous toutes les deux ? »', sing: '« Qu’elle chante bien »', agree: ['À tour de rôle', 'Venir me voir d’abord'], fight: 'Combattez le problème, pas la personne' },
  es: { notprob: 'El conflicto no es el problema', badly: 'Mal manejado, sí', team: 'El equipo queda pisoteado', rules: ['Primero en privado', 'Ataca el problema', 'Termina con un acuerdo'], good: '«No se cumplió este plazo»', bad: '«Eres perezoso»', problem: 'EL PROBLEMA', same: 'Del mismo lado de la cuerda', said: 'Nada en el ensayo', want: '«¿Qué quieren las dos?»', sing: '«Que cante bien»', agree: ['Turnarse', 'Venir a mí primero'], fight: 'Combate el problema, no a la persona' },
};
const COLORS = ['#2563EB', '#F76707', '#1A7F43'];

export default function ConflictScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.elephants);
  const sEle = between(t, c.elephants, c.rules);
  const sRules = between(t, c.rules, c.rope);
  const sRope = between(t, c.rope, c.ex);
  const sChoir = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const trampled = ramp(t, c.grass, 1.2);
  const together = ramp(t, c.side, 0.6);
  const tug = Math.sin(t * 7) * 6;

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : bien gérer les conflits' : 'Animation: handle conflict well'}>
      {/* conflict is not the problem */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Bg href={IMG.field} />
          <Chip text={L.notprob} x={370} y={140} s={pop(t, 0.5)} fill="#1A7F43" size={20} />
          <Chip text={L.badly} x={370} y={210} s={pop(t, c.badly)} fill="#B42318" size={20} />
        </g>
      )}

      {/* two elephants and the grass */}
      {sEle > 0.01 && (
        <g opacity={sEle}>
          <Bg href={IMG.field} o={1 - trampled} />
          <Bg href={IMG.trampled} o={trampled} />
          <g transform={`translate(${Math.sin(t * 9) * 4},0)`}>
            <Fig href={IMG.elephants} w={414} h={558} x={370} H={280} y={360} />
          </g>
          {trampled > 0 &&
            [0, 1, 2, 3, 4].map((i) => {
              const k = (t * 0.8 + i / 5) % 1;
              return <circle key={i} cx={300 + i * 35} cy={360 - 40 * k} r={14 + 26 * k} fill="#C9A57A" opacity={0.5 * (1 - k)} />;
            })}
          <Chip text={L.team} x={600} y={80} s={pop(t, c.team)} fill="#B42318" size={17} />
        </g>
      )}

      {/* three rules */}
      {sRules > 0.01 && (
        <g opacity={sRules}>
          <Bg href={IMG.room} />
          {L.rules.map((w, i) => <Chip key={i} text={`${i + 1}. ${w}`} x={230} y={90 + i * 95} s={pop(t, [c.r1, c.r2, c.r3][i])} fill={COLORS[i]} size={18} />)}
          {t > c.r2 && t < c.r3 + 0.3 && (
            <g opacity={ramp(t, c.r2 + 1, 0.4)}>
              <Chip text={`✓ ${L.good}`} x={540} y={165} s={1} fill="#1A7F43" size={13} />
              <Chip text={`✕ ${L.bad}`} x={540} y={215} s={pop(t, c.r2 + 2.5)} fill="#8E99A6" size={13} />
              <Strike text={`✕ ${L.bad}`} x={540} y={215} size={13} p={ramp(t, c.r2 + 3, 0.3)} />
            </g>
          )}
          {t > c.r3 && (
            <g transform={`translate(560,280) scale(${pop(t, c.r3 + 0.6)})`}>
              <circle cx="-20" r="26" fill="#F76707" />
              <circle cx="20" r="26" fill="#2563EB" opacity="0.9" />
              <text y="9" textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff" fontFamily={FONT}>✓</text>
            </g>
          )}
        </g>
      )}

      {/* the rope: against each other, then together against the problem */}
      {sRope > 0.01 && (
        <g opacity={sRope}>
          <Bg href={IMG.room} />
          <g transform={`translate(${tug * (1 - together)},0)`}>
            <Fig href={IMG.ropeVs} w={513} h={558} x={300} H={290} o={1 - together} />
          </g>
          <Fig href={IMG.ropeWith} w={516} h={558} x={260} H={290} o={together} />
          {together > 0 && (
            <g transform={`translate(${610 + Math.sin(t * 5) * 4},240) scale(${pop(t, c.side + 0.4)})`}>
              <rect x="-80" y="-34" width="160" height="68" rx="12" fill="#3F4A5A" />
              <text y="8" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" fontFamily={FONT}>{L.problem}</text>
            </g>
          )}
          <Chip text={L.same} x={370} y={50} s={pop(t, c.job)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* the choir */}
      {sChoir > 0.01 && (
        <g opacity={sChoir}>
          <Bg href={IMG.choir} />
          <Fig href={IMG.upset} w={354} h={558} x={200} H={270} o={between(t, c.ex, c.tea)} />
          <Chip text={L.said} x={540} y={80} s={pop(t, c.said) * (1 - ramp(t, c.tea, 0.4))} fill="#5F6B78" size={15} />
          <Fig href={IMG.lead} w={279} h={558} x={540} H={260} o={between(t, c.tea, c.want)} />
          <Fig href={IMG.tea} w={582} h={558} x={220} H={260} y={350} o={between(t, c.want, c.duet)} />
          <Chip text={L.want} x={540} y={90} s={pop(t, c.want) * (1 - ramp(t, c.duet, 0.4))} fill="#F76707" size={15} />
          <Chip text={L.sing} x={540} y={145} s={pop(t, c.sing) * (1 - ramp(t, c.duet, 0.4))} fill="#1A7F43" size={15} />
          {L.agree.map((w, i) => <Chip key={i} text={`✓ ${w}`} x={540} y={210 + i * 50} s={pop(t, c.agreed + i * 0.8) * (1 - ramp(t, c.duet, 0.4))} fill="#2563EB" size={15} />)}
          <Fig href={IMG.duet} w={402} h={482} x={370} H={270} o={ramp(t, c.duet - 0.3, 0.6)} />
          {t > c.duet &&
            [0, 1, 2, 3].map((i) => {
              const k = (t * 0.6 + i / 4) % 1;
              return <text key={i} x={250 + i * 80 + 20 * Math.sin(t + i)} y={200 - 120 * k} fontSize="30" fill="#6741D9" opacity={1 - k} fontFamily={FONT}>♪</text>;
            })}
          {t > c.duet && <Confetti t={t} at={c.duet + 0.4} x={370} y={160} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Bg href={IMG.room} />
          <Fig href={IMG.ropeWith} w={516} h={558} x={230} H={270} />
          <Chip text={L.fight} x={500} y={100} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={15} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
