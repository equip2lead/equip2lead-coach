'use client';

// Day 13 — "Handle conflict well": two elephants and the grass, three rules,
// the rope, and the choir leader's tea.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Shot, Strike, Zuri, between, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d13';
const IMG = {
  field: `${A}/field.webp`, // green savanna
  trampled: `${A}/trampled.webp`, // the same field, crushed
  elephants: `${A}/elephants.webp`,
  ropeVs: `${A}/rope-vs.webp`, // pulling against each other
  ropeWith: `${A}/rope-with.webp`, // pulling together
  choir: `${A}/choir.webp`, // the rehearsal room in Kinshasa
  upset: `${A}/upset.webp`, // the two singers, back to back
  lead: `${A}/choirlead.webp`, // the leader brings tea
  tea: `${A}/tea.webp`, // talking it through
  duet: `${A}/duet.webp`, // the duet
};

const T = {
  en: { notprob: 'Conflict is not the problem', badly: 'Handled badly, it is', grass: 'The grass is crushed', team: 'The team gets trampled', rules: ['Go privately first', 'Attack the problem', 'Finish with an agreement'], good: '“This deadline was missed”', bad: '“You are lazy”', against: 'Against each other', problem: 'THE PROBLEM', same: 'Same side of the rope', kin: 'A choir in Kinshasa', silent: 'They stopped speaking', said: 'Nothing said at rehearsal', teaL: 'Tea · each one speaks', want: '“What do you both want?”', sing: '“For it to sing well”', agree: 'Take turns · come to me first', duet: 'The next Sunday: a duet', fight: 'Fight the problem, not the person' },
  fr: { notprob: 'Le conflit n’est pas le problème', badly: 'Mal géré, il l’est', grass: 'L’herbe est écrasée', team: 'L’équipe est piétinée', rules: ['D’abord en privé', 'Attaquez le problème', 'Terminez par un accord'], good: '« Ce délai n’a pas été respecté »', bad: '« Tu es paresseux »', against: 'L’un contre l’autre', problem: 'LE PROBLÈME', same: 'Du même côté de la corde', kin: 'Une chorale à Kinshasa', silent: 'Elles ne se parlent plus', said: 'Rien dit à la répétition', teaL: 'Un thé · chacune parle', want: '« Que voulez-vous toutes les deux ? »', sing: '« Qu’elle chante bien »', agree: 'Tour de rôle · venir me voir d’abord', duet: 'Le dimanche suivant : un duo', fight: 'Combattez le problème, pas la personne' },
  es: { notprob: 'El conflicto no es el problema', badly: 'Mal manejado, sí lo es', grass: 'La hierba queda aplastada', team: 'El equipo queda pisoteado', rules: ['Primero en privado', 'Ataca el problema', 'Termina con un acuerdo'], good: '«No se cumplió este plazo»', bad: '«Eres perezoso»', against: 'Uno contra otro', problem: 'EL PROBLEMA', same: 'Del mismo lado de la cuerda', kin: 'Un coro en Kinshasa', silent: 'Dejaron de hablarse', said: 'Nada en el ensayo', teaL: 'Un té · cada una habla', want: '«¿Qué quieren las dos?»', sing: '«Que cante bien»', agree: 'Turnarse · venir a mí primero', duet: 'El domingo siguiente: un dúo', fight: 'Combate el problema, no a la persona' },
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

  const trampled = ramp(t, c.grass - 0.2, 1.0);
  const together = ramp(t, c.side - 0.2, 0.6);
  const silent = c.ex + 2.2; // "two women in the choir stopped speaking…"

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : bien gérer les conflits' : 'Animation: handle conflict well'}>
      {/* conflict is not the problem — handled badly, it is */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.field} t={t} a={0} b={c.elephants} fx={370} fy={240} z0={1.0} z1={1.08} />
          <Band at="bottom" />
          <Chip text={L.notprob} x={370} y={340} s={pop(t, 0.5) * (1 - ramp(t, c.badly - 0.3, 0.3))} fill="#1A7F43" size={18} />
          <Chip text={L.badly} x={370} y={340} s={pop(t, c.badly)} fill="#B42318" size={18} />
        </g>
      )}

      {/* two elephants — the grass under their feet is crushed */}
      {sEle > 0.01 && (
        <g opacity={sEle}>
          <g transform={`translate(${Math.sin(t * 9) * 3 * (1 - trampled)},0)`}>
            <Shot href={IMG.elephants} t={t} a={c.elephants} b={c.grass} o={1 - trampled} fx={400} fy={200} z0={1.0} z1={1.12} />
          </g>
          <Shot href={IMG.trampled} t={t} a={c.grass} b={c.rules} o={trampled} fx={420} fy={260} z0={1.08} z1={1.0} />
          {trampled > 0 &&
            [0, 1, 2, 3, 4].map((i) => {
              const k = (t * 0.6 + i / 5) % 1;
              return <circle key={i} cx={200 + i * 90} cy={330 - 50 * k} r={14 + 30 * k} fill="#C9A57A" opacity={0.45 * (1 - k) * trampled} />;
            })}
          <Band at="bottom" />
          <Chip text={L.grass} x={370} y={340} s={pop(t, c.grass + 0.6) * (1 - ramp(t, c.team - 0.3, 0.3))} fill="#B42318" size={17} />
          <Chip text={L.team} x={370} y={340} s={pop(t, c.team)} fill="#B42318" size={18} />
        </g>
      )}

      {/* three rules */}
      {sRules > 0.01 && (
        <g opacity={sRules}>
          <Shot href={IMG.choir} t={t} a={c.rules} b={c.rope} fx={500} fy={200} z0={1.08} z1={1.0} />
          <rect width="740" height="380" fill="#1B1410" opacity="0.6" />
          {L.rules.map((w, i) => (
            <Chip key={i} text={`${i + 1}. ${w}`} x={210} y={90 + i * 95} s={pop(t, [c.r1, c.r2, c.r3][i])} fill={COLORS[i]} size={18} />
          ))}
          {t > c.r2 && t < c.r3 + 0.3 && (
            <g opacity={ramp(t, c.r2 + 1, 0.4)}>
              <Chip text={`✓ ${L.good}`} x={545} y={165} s={1} fill="#1A7F43" size={14} />
              <Chip text={`✕ ${L.bad}`} x={545} y={215} s={pop(t, c.r2 + 2.5)} fill="#5F6B78" size={14} />
              <Strike text={`✕ ${L.bad}`} x={545} y={215} size={14} p={ramp(t, c.r2 + 3, 0.3)} />
            </g>
          )}
          {t > c.r3 && (
            <g transform={`translate(545,280) scale(${pop(t, c.r3 + 0.6)})`}>
              <circle cx="-20" r="28" fill="#F76707" stroke="#fff" strokeWidth="3" />
              <circle cx="20" r="28" fill="#2563EB" opacity="0.9" stroke="#fff" strokeWidth="3" />
              <text y="10" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily={FONT}>✓</text>
            </g>
          )}
        </g>
      )}

      {/* the rope: against each other, then together against the problem */}
      {sRope > 0.01 && (
        <g opacity={sRope}>
          <g transform={`translate(${Math.sin(t * 7) * 5 * (1 - together)},0)`}>
            <Shot href={IMG.ropeVs} t={t} a={c.rope} b={c.side} o={1 - together} fx={370} fy={200} />
          </g>
          <Shot href={IMG.ropeWith} t={t} a={c.side} b={c.ex} o={together} fx={300} fy={200} z0={1.0} z1={1.06} />
          {together > 0 && (
            <g transform={`translate(${652 + Math.sin(t * 5) * 4},222) scale(${pop(t, c.side + 0.6)})`}>
              <rect x="-82" y="-32" width="164" height="64" rx="12" fill="#3F4A5A" stroke="#fff" strokeWidth="3" />
              <text y="8" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff" fontFamily={FONT}>{L.problem}</text>
            </g>
          )}
          <Band at="bottom" />
          <Chip text={`✕ ${L.against}`} x={370} y={340} s={pop(t, c.rope + 1) * (1 - ramp(t, c.side - 0.3, 0.3))} fill="#B42318" size={17} />
          <Chip text={`✓ ${L.same}`} x={370} y={340} s={pop(t, c.job)} fill="#1A7F43" size={18} />
        </g>
      )}

      {/* the choir in Kinshasa */}
      {sChoir > 0.01 && (
        <g opacity={sChoir}>
          <Shot href={IMG.choir} t={t} a={c.ex} b={silent} o={between(t, c.ex - 1, silent)} fx={370} fy={200} />
          <Shot href={IMG.upset} t={t} a={silent} b={c.tea} o={between(t, silent, c.tea)} fx={370} fy={180} />
          <Shot href={IMG.lead} t={t} a={c.tea} b={c.want} o={between(t, c.tea, c.want)} fx={330} fy={170} />
          <Shot href={IMG.tea} t={t} a={c.want} b={c.duet} o={between(t, c.want, c.duet)} fx={370} fy={170} />
          <Shot href={IMG.duet} t={t} a={c.duet} b={c.remember} o={ramp(t, c.duet - 0.35, 0.7)} fx={370} fy={150} />
          <Band at="bottom" />
          <Chip text={L.kin} x={370} y={340} s={pop(t, c.ex + 0.6) * (1 - ramp(t, silent - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.silent} x={370} y={340} s={pop(t, silent + 0.3) * (1 - ramp(t, c.said - 0.3, 0.3))} fill="#B42318" size={17} />
          <Chip text={L.said} x={370} y={340} s={pop(t, c.said) * (1 - ramp(t, c.tea - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={`☕ ${L.teaL}`} x={370} y={340} s={pop(t, c.tea + 0.6) * (1 - ramp(t, c.want - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.want} x={370} y={340} s={pop(t, c.want) * (1 - ramp(t, c.sing - 0.3, 0.3))} fill="#F76707" size={17} />
          <Chip text={L.sing} x={370} y={340} s={pop(t, c.sing) * (1 - ramp(t, c.agreed - 0.3, 0.3))} fill="#1A7F43" size={17} />
          <Chip text={`✓ ${L.agree}`} x={370} y={340} s={pop(t, c.agreed + 0.6) * (1 - ramp(t, c.duet - 0.3, 0.3))} fill="#2563EB" size={16} />
          <Chip text={`♪ ${L.duet}`} x={370} y={340} s={pop(t, c.duet + 0.4)} fill="#6741D9" size={18} />
          {t > c.duet &&
            [0, 1, 2, 3].map((i) => {
              const k = (t * 0.6 + i / 4) % 1;
              return (
                <text key={i} x={200 + i * 110 + 20 * Math.sin(t + i)} y={240 - 150 * k} fontSize="34" fill="#fff" stroke="#6741D9" strokeWidth="1.5" opacity={1 - k} fontFamily={FONT}>
                  ♪
                </text>
              );
            })}
          {t > c.duet && <Confetti t={t} at={c.duet + 0.4} x={370} y={140} />}
        </g>
      )}

      {/* closing */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.ropeWith} t={t} a={c.remember} b={c.now + 2} fx={300} fy={180} z0={1.03} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.fight} x={370} y={340} s={pop(t, c.remember + 0.6)} fill="#1A7F43" size={18} />
          <Zuri t={t} at={c.now} x={680} y={110} size={80} />
        </g>
      )}
    </svg>
  );
}
