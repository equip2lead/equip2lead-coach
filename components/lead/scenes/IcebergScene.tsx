'use client';

// Day 5 — "Character: the iceberg": the tip and what lies beneath, the ship,
// the founder who fell, the foundation, five marks below the waterline, the closing.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Chip, Confetti, FONT, Glow, Zuri, between, clamp, ease, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p1d5';
const IMG = {
  ocean: `${A}/bg-ocean.webp`, // 1110×625, drawn 740×417
  stage: `${A}/bg-stage.webp`, // 1110×500
  street: `${A}/bg-street.webp`,
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  ship: `${A}/ship.webp`, // 803×510
  building: `${A}/building.webp`, // 810×600
  cracked: `${A}/cracked.webp`, // 806×600
  founder: `${A}/founder.webp`, // 452×694
  founderSad: `${A}/founder-sad.webp`, // 392×684
  man: `${A}/man-shake.webp`, // 516×694
  nadia: `${A}/nadia-honest.webp`, // 504×694
  esther: `${A}/esther-clap.webp`, // 416×694
  elder: `${A}/elder-no.webp`, // 396×694
  amara: `${A}/amara-wallet.webp`, // 538×694
  manFace: '/lead/art/scenes/people/man-blue.webp', // 402×440
};

const T = {
  en: { vwa: ['Values', 'Words', 'Actions'], top: ['Skills', 'Title', 'Reputation', 'Charm'], under: ['Values', 'Motives', 'Habits', 'When no one is watching'], same: 'Leaders too', deceive: 'Deceive', talent: 'Talent', weak: 'Weak character', found: 'Foundation', marks: ['Integrity', 'Honesty', 'Humility', 'Courage', 'Consistency'], charisma: 'Charisma attracts', keeps: 'Character keeps', tip: 'Only the tip', peace: 'At peace?', waterline: 'Below the waterline' },
  fr: { vwa: ['Valeurs', 'Paroles', 'Actes'], top: ['Compétences', 'Titre', 'Réputation', 'Charme'], under: ['Valeurs', 'Motivations', 'Habitudes', 'Quand personne ne regarde'], same: 'Les leaders aussi', deceive: 'Tromper', talent: 'Talent', weak: 'Caractère faible', found: 'Fondations', marks: ['Intégrité', 'Honnêteté', 'Humilité', 'Courage', 'Cohérence'], charisma: 'Le charisme attire', keeps: 'Le caractère garde', tip: 'Juste la pointe', peace: 'En paix ?', waterline: 'Sous la ligne de flottaison' },
  es: { vwa: ['Valores', 'Palabras', 'Actos'], top: ['Habilidades', 'Título', 'Reputación', 'Encanto'], under: ['Valores', 'Motivos', 'Hábitos', 'Cuando nadie mira'], same: 'Los líderes también', deceive: 'Engañar', talent: 'Talento', weak: 'Carácter débil', found: 'Cimientos', marks: ['Integridad', 'Honestidad', 'Humildad', 'Valentía', 'Coherencia'], charisma: 'El carisma atrae', keeps: 'El carácter retiene', tip: 'Solo la punta', peace: '¿En paz?', waterline: 'Bajo la línea de flotación' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75', '#C2410C'];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export default function IcebergScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOcean = between(t, -1, c.founder);
  const sFounder = between(t, c.founder, c.five);
  const sMarks = between(t, c.five, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  // camera on the ocean picture: close on the tip first, then pull back to show what lies beneath
  const k = ramp(t, c.below - 0.2, 2.2);
  const s = lerp(2.2, 0.95, k);
  const fy = lerp(75, 208, k);
  const sy = lerp(165, 190, k);
  const cam = `translate(370,${sy}) scale(${s}) translate(-376,${-fy})`;
  const waterY = sy + (93 - fy) * s; // where the surface is on screen
  const hide = 0.85 * (1 - k); // the deep stays dark until we pull back

  // the ship sails in and strikes what is beneath
  const sail = ramp(t, c.ships, Math.max(1, c.beneath - c.ships));
  const hit = clamp((t - c.beneath) / 1.2);
  const shake = hit > 0 && hit < 1 ? Math.sin(t * 60) * 4 * (1 - hit) : 0;

  // the founder
  const fall = ramp(t, c.prison - 0.2, 0.6);
  const money = Math.round(9 * clamp((t - c.nine) / 1.2));
  const sBuild = ramp(t, c.talent - 0.3, 0.6);
  const crack = between(t, c.talent + 2.2, c.found, 0.5);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : le caractère, l’iceberg' : 'Animation: character, the iceberg'}>
      <defs>
        <Glow id="s5glow" />
        <linearGradient id="s5deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06243F" stopOpacity="0.75" />
          <stop offset="1" stopColor="#020D1A" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* ocean: the iceberg, the tip and what lies beneath */}
      {sOcean > 0.01 && (
        <g opacity={sOcean}>
          <rect width="740" height="380" fill="#0A3D66" />
          <g transform={cam}>
            <image href={IMG.ocean} x="0" y="0" width="740" height="417" />
          </g>
          {hide > 0.01 && <rect x="0" y={waterY + 8} width="740" height={Math.max(0, 380 - waterY)} fill="url(#s5deep)" opacity={hide} />}

          {/* values = words = actions */}
          {t < c.tip + 0.6 &&
            L.vwa.map((w, i) => {
              const sc = pop(t, c.values + i * 0.45) * (1 - ramp(t, c.tip, 0.5));
              return (
                <g key={i}>
                  <Chip text={w} x={190 + i * 180} y={330} s={sc} fill={COLORS[i]} size={18} />
                  {i < 2 && sc > 0 && <text x={280 + i * 180} y="338" textAnchor="middle" fontSize="26" fontWeight="900" fill="#fff" opacity={ramp(t, c.values + 1.6, 0.4)} fontFamily={FONT}>=</text>}
                </g>
              );
            })}

          {/* what people see */}
          {L.top.map((w, i) => {
            const at = [c.skills, c.title, c.rep, c.charm][i];
            const x = lerp([150, 590, 130, 610][i], [90 + i * 187, 90 + i * 187, 90 + i * 187, 90 + i * 187][i], k);
            const y = lerp([105, 105, 165, 165][i], 28, k);
            return <Chip key={i} text={w} x={x} y={y} s={pop(t, at) * lerp(1, 0.75, k)} fill="#2563EB" size={16} />;
          })}

          {/* what lies beneath */}
          {L.under.map((w, i) => {
            const at = [c.v, c.motives, c.habits, c.watch][i];
            const pos = [[140, 160], [600, 160], [150, 250], [590, 250]][i];
            return <Chip key={i} text={w} x={pos[0]} y={pos[1]} s={pop(t, at + 0.3)} fill={COLORS[i]} size={15} />;
          })}
          {/* eyes closed: when no one is watching */}
          {t > c.watch && (
            <g transform={`translate(590,300) scale(${pop(t, c.watch + 0.8)})`}>
              <path d="M-26,0 Q0,18 26,0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
              {[-16, 0, 16].map((x) => <line key={x} x1={x} y1={9} x2={x * 1.2} y2={18} stroke="#fff" strokeWidth="3" strokeLinecap="round" />)}
            </g>
          )}

          {/* the ship */}
          {sail > 0 && (
            <g transform={`translate(${lerp(-170, 175, sail) + shake},${waterY - 72 + 30 * ease(hit)}) rotate(${-10 * ease(hit)},80,70)`} opacity={1 - 0.5 * ramp(t, c.same, 1)}>
              <image href={IMG.ship} x="0" y="0" width="160" height="102" />
            </g>
          )}
          {hit > 0 && hit < 1 && <circle cx="300" cy={waterY + 40} r={30 + 80 * hit} fill="none" stroke="#FFD15C" strokeWidth="6" opacity={1 - hit} />}
          <Chip text={L.same} x={370} y={350} s={pop(t, c.same)} fill="#F76707" size={18} />
        </g>
      )}

      {/* the founder: talent took her up, a weak character brought her down */}
      {sFounder > 0.01 && (
        <g opacity={sFounder}>
          <g opacity={1 - sBuild}>
            <image href={IMG.stage} x="-30" y="0" width="800" height="380" />
            <rect width="740" height="380" fill="#1F2937" opacity={0.55 * fall} />
            <g opacity={1 - fall}>
              <image href={IMG.founder} x="270" y={380 - 260 - 10 * Math.sin(t * 3)} width="169" height="260" />
            </g>
            <g opacity={fall}>
              <image href={IMG.founderSad} x="285" y="125" width="150" height="262" />
              {/* bars */}
              {Array.from({ length: 7 }, (_, i) => <rect key={i} x={250 + i * 38} y={lerp(-380, 40, ramp(t, c.prison, 0.6))} width="7" height="340" rx="3" fill="#4B5563" />)}
            </g>
            {t > c.nine && t < c.prison && (
              <g transform={`translate(560,90) scale(${pop(t, c.nine)})`}>
                <rect x="-118" y="-34" width="236" height="68" rx="14" fill="#1A7F43" />
                <text y="13" textAnchor="middle" fontSize="34" fontWeight="900" fill="#fff" fontFamily={FONT}>${money} 000 000 000</text>
              </g>
            )}
            {t > c.never && t < c.prison && <text x="560" y="200" textAnchor="middle" fontSize="70" fontWeight="900" fill="#DC2626" opacity={ramp(t, c.never + 0.8, 0.4)} fontFamily={FONT}>✕</text>}
            <Chip text={L.deceive} x={560} y={265} s={pop(t, c.deceive) * (1 - ramp(t, c.prison, 0.4))} fill="#DC2626" size={18} />
          </g>
          {/* the building: up with talent, cracks with weak character, stands on its foundation */}
          {sBuild > 0 && (
            <g opacity={sBuild}>
              <image href={IMG.room} x="0" y="0" width="740" height="380" />
              <g transform={`translate(${370 + (crack > 0.5 ? Math.sin(t * 50) * 2 : 0)},370)`}>
                <image href={IMG.building} x="-170" y="-252" width="340" height="252" opacity={1 - crack} />
                <image href={IMG.cracked} x="-170" y="-252" width="338" height="252" opacity={crack} />
              </g>
              <Chip text={`${L.talent} ↑`} x={110} y={90} s={pop(t, c.talent)} fill="#2563EB" size={17} />
              <Chip text={`${L.weak} ↓`} x={630} y={90} s={pop(t, c.talent + 2.2) * (1 - ramp(t, c.found, 0.4))} fill="#DC2626" size={15} />
              {t > c.found && (
                <>
                  <ellipse cx="370" cy="320" rx="190" ry="55" fill="url(#s5glow)" opacity={ramp(t, c.found + 0.4, 0.6)} />
                  <Chip text={L.found} x={630} y={300} s={pop(t, c.found + 0.6)} fill="#E09A12" size={18} />
                </>
              )}
            </g>
          )}
        </g>
      )}

      {/* five marks below the waterline */}
      {sMarks > 0.01 && (
        <g opacity={sMarks}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <rect x="0" y="0" width="740" height="52" fill="#1D6FA8" opacity="0.9" />
          <path d={`M0,52 ${Array.from({ length: 19 }, (_, i) => `Q${i * 40 + 20},${52 + (i % 2 ? -8 : 8) + Math.sin(t * 2 + i) * 2} ${i * 40 + 40},52`).join(' ')} V0 H0 Z`} fill="#1D6FA8" opacity="0.9" />
          <text x="370" y="34" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff" fontFamily={FONT}>{L.waterline}</text>
          {[
            { img: IMG.man, w: 130 },
            { img: IMG.nadia, w: 127 },
            { img: IMG.esther, w: 105 },
            { img: IMG.elder, w: 100 },
          ].map((p, i) => {
            const sc = pop(t, [c.m1, c.m2, c.m3, c.m4][i]);
            const x = 82 + i * 144;
            return sc > 0 ? (
              <g key={i} transform={`translate(${x},380) scale(${sc})`}>
                <image href={p.img} x={-p.w / 2} y={-175} width={p.w} height={175} />
              </g>
            ) : null;
          })}
          {/* consistency: the same man in every room */}
          {t > c.m5 &&
            [0, 1, 2].map((i) => {
              const sc = pop(t, c.m5 + i * 0.35);
              return (
                <g key={i} transform={`translate(${668},${148 + i * 76}) scale(${sc})`}>
                  <rect x="-34" y="-34" width="68" height="68" rx="10" fill={['#FDE7D3', '#DDEBF7', '#E3F4E1'][i]} stroke="#8C6A45" strokeWidth="3" />
                  <image href={IMG.manFace} x="-30" y="-31" width="60" height="66" />
                </g>
              );
            })}
          {L.marks.map((w, i) => <Chip key={i} text={w} x={82 + i * 144} y={i === 4 ? 85 : 190} s={pop(t, [c.m1, c.m2, c.m3, c.m4, c.m5][i] + 0.3)} fill={COLORS[i]} size={13} />)}
          <Chip text={L.charisma} x={250} y={95} s={pop(t, c.charisma) * (1 - ramp(t, c.remember - 0.5, 0.4))} fill="#8E99A6" size={15} />
          <Chip text={`${L.keeps} ✓`} x={470} y={95} s={pop(t, c.keeps)} fill="#E09A12" size={16} />
        </g>
      )}

      {/* closing: when no one is watching */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <image href={IMG.street} x="-15" y="0" width="770" height="380" />
          <circle cx="250" cy="300" r="110" fill="url(#s5glow)" opacity="0.6" />
          <image href={IMG.amara} x="155" y="168" width="165" height="213" />
          <Chip text={L.tip} x={560} y={110} s={pop(t, c.remember + 0.6)} fill="#2563EB" size={17} />
          <Chip text={L.peace} x={560} y={180} s={pop(t, c.askc + 2.5)} fill="#1A7F43" size={20} />
          {t > c.askc + 2.5 && <Confetti t={t} at={c.askc + 3} x={240} y={250} />}
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
