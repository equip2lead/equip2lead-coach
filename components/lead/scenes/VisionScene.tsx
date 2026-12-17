'use client';

// Day 4 — "Vision and purpose": the vision island, Mama Adèle's market,
// the enemies of vision, protecting it, the tailor's story and the closing.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Chip, Confetti, FONT, Glow, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p1d4';
const IMG = {
  hill: `${A}/bg-hill.webp`,
  burnt: `${A}/bg-burnt.webp`,
  market: `${A}/bg-newmarket.webp`,
  island: `${A}/island.webp`, // 415×239
  run: `${A}/amara-run.webp`, // 266×331
  adele: `${A}/adele.webp`, // 248×294 (cut at the knees)
  sad: `${A}/sad.webp`, // 266×343
  builder: `${A}/builder.webp`, // 277×349
  boxes: `${A}/boxes.webp`, // 223×350
  chair: `${A}/chair.webp`, // 331×311
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  man: '/lead/art/scenes/people/man-blue.webp', // 402×440, cut at the waist
  nadia: '/lead/art/scenes/people/nadia.webp',
  esther: '/lead/art/scenes/people/esther.webp',
  elder: '/lead/art/scenes/people/elder.webp',
};

const T = {
  en: { plan: ['Planning', 'Goals', 'Action'], why: 'Why?', chain: ['Vision', 'Purpose', 'Passion'], days: 'days', daydream: 'Daydream', drudgery: 'Drudgery', enemies: ['Fear', 'Comparison', 'Negative voices', 'Comfort', 'No one checking'], protect: ['Write it down', 'Share it', 'Get checked'], note: 'My own workshop · 2 years', friday: 'Friday: how much did you save?', sign: 'Workshop', checked: ['Written', 'Shared', 'Checked'], where: 'Where in 1 year?', whyq: 'Why does it matter?' },
  fr: { plan: ['Planification', 'Objectifs', 'Action'], why: 'Pourquoi ?', chain: ['Vision', 'But', 'Passion'], days: 'jours', daydream: 'Rêverie', drudgery: 'Corvée', enemies: ['Peur', 'Comparaison', 'Voix négatives', 'Confort', 'Personne pour suivre'], protect: ['L’écrire', 'La partager', 'Être suivi'], note: 'Mon atelier · 2 ans', friday: 'Vendredi : combien épargné ?', sign: 'Atelier', checked: ['Écrite', 'Partagée', 'Suivie'], where: 'Où dans 1 an ?', whyq: 'Pourquoi est-ce important ?' },
  es: { plan: ['Planificación', 'Metas', 'Acción'], why: '¿Por qué?', chain: ['Visión', 'Propósito', 'Pasión'], days: 'días', daydream: 'Ensueño', drudgery: 'Rutina', enemies: ['Miedo', 'Comparación', 'Voces negativas', 'Comodidad', 'Nadie que revise'], protect: ['Escríbela', 'Compártela', 'Que te revisen'], note: 'Mi taller · 2 años', friday: 'Viernes: ¿cuánto ahorraste?', sign: 'Taller', checked: ['Escrita', 'Compartida', 'Revisada'], where: '¿Dónde en 1 año?', whyq: '¿Por qué importa?' },
};
const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75', '#5F6B78'];

export default function VisionScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sVision = between(t, -1, c.fire);
  const sMarket = between(t, c.fire, c.enemies);
  const sEnemies = between(t, c.enemies, c.protect);
  const sProtect = between(t, c.protect, c.ex);
  const sTailor = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  // the vision island rises and glows as she "sees clearly"; fades when people wander
  const island = ramp(t, c.see, 1.2) * (1 - 0.8 * ramp(t, c.wander, 1));
  const runX = ramp(t, c.race, 2.2);
  const fog = ramp(t, c.wander, 1);

  // the market: burnt → rebuilt in 52 days
  const rebuilt = ramp(t, c.days52 + 0.6, 1.6);
  const dayCount = Math.round(52 * clamp((t - c.days52) / 1.4));

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : la vision et le but' : 'Animation: vision and purpose'}>
      <defs>
        <Glow id="s4glow" />
      </defs>

      {/* vision: see what could be, plan it, run your race */}
      {sVision > 0.01 && (
        <g opacity={sVision}>
          <image href={IMG.hill} x="0" y="0" width="740" height="380" />
          {island > 0.01 && (
            <g transform={`translate(500,${150 - 20 * island + Math.sin(t * 1.5) * 5})`} opacity={island}>
              <circle r="150" fill="url(#s4glow)" />
              <image href={IMG.island} x="-150" y="-86" width="300" height="173" />
            </g>
          )}
          <g opacity={1 - ramp(t, c.race - 0.2, 0.4) + ramp(t, c.race + 2.4, 0.6)}>
            <image href={IMG.man} x="30" y="160" width="201" height="220" />
          </g>
          {runX > 0 && runX < 1 && (
            <image href={IMG.run} x={40 + 620 * runX} y={190 + Math.abs(Math.sin(t * 9)) * -8} width="148" height="184" />
          )}
          {L.plan.map((w, i) => <Chip key={i} text={w} x={420 + i * 130} y={330} s={pop(t, c.plan + i * 0.5) * (1 - ramp(t, c.purpose, 0.4))} fill={COLORS[i]} size={15} />)}
          <Chip text={L.why} x={300} y={90} s={pop(t, c.purpose) * (1 - ramp(t, c.awakens, 0.4))} fill="#E09A12" size={22} />
          {L.chain.map((w, i) => {
            const s = pop(t, [c.awakens, c.awakens + 1.2, c.passion][i]) * (1 - ramp(t, c.wander, 0.5));
            return (
              <g key={i}>
                <Chip text={w} x={300 + i * 150} y={330} s={s} fill={COLORS[i]} size={17} />
                {i < 2 && s > 0 && <text x={375 + i * 150} y="337" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff" fontFamily={FONT}>→</text>}
              </g>
            );
          })}
          <rect width="740" height="380" fill="#E9E4DE" opacity={0.55 * fog} />
        </g>
      )}

      {/* Mama Adèle: burnt market, a plan, every family its stretch, 52 days */}
      {sMarket > 0.01 && (
        <g opacity={sMarket}>
          <image href={IMG.burnt} x="0" y="0" width="740" height="380" />
          <image href={IMG.market} x="0" y="0" width="740" height="380" opacity={rebuilt} />
          <g opacity={between(t, c.cried, c.adele + 1.5)}>
            <image href={IMG.sad} x="70" y="200" width="133" height="172" />
          </g>
          <g opacity={between(t, c.adele, c.daydream)}>
            <circle cx="560" cy="250" r={90 * ramp(t, c.planned, 0.6)} fill="url(#s4glow)" />
            <image href={IMG.adele} x="470" y="166" width="180" height="214" />
          </g>
          {/* builders take their stretch */}
          {[0, 1, 2].map((i) => {
            const p = ramp(t, c.stretch + 0.8 + i * 0.8, 3);
            if (p === 0 || p >= 1) return null;
            return <image key={i} href={IMG.builder} x={-140 + 560 * p} y={220 + i * 12} width="120" height="151" opacity={1 - rebuilt * 0.6} />;
          })}
          {t > c.days52 - 0.2 && t < c.drudgery && (
            <g transform="translate(640,90)">
              <circle r="56" fill="#fff" stroke="#F76707" strokeWidth="6" />
              <text y="8" textAnchor="middle" fontSize="40" fontWeight="900" fill="#F76707" fontFamily={FONT}>{dayCount}</text>
              <text y="34" textAnchor="middle" fontSize="15" fontWeight="800" fill="#8A7B70" fontFamily={FONT}>{L.days}</text>
            </g>
          )}
          {t > c.days52 + 2 && t < c.daydream && <Confetti t={t} at={c.days52 + 2} x={640} y={110} />}
          {/* vision without a plan: a daydream cloud */}
          <g opacity={between(t, c.daydream, c.drudgery)}>
            <path d="M220,150 q-60,0 -50,-50 q10,-50 70,-40 q30,-50 90,-20 q60,-20 70,40 q50,20 10,70 z" fill="#fff" opacity="0.92" />
            <image href={IMG.island} x="225" y="60" width="140" height="81" opacity="0.8" />
            <Chip text={L.daydream} x={290} y={185} s={pop(t, c.daydream + 0.6)} fill="#8E99A6" size={17} />
          </g>
          {/* a plan without vision: drudgery */}
          <g opacity={ramp(t, c.drudgery, 0.5)}>
            <image href={IMG.boxes} x="420" y={160 + Math.sin(t * 6) * 3} width="134" height="210" />
            <Chip text={L.drudgery} x={600} y={120} s={pop(t, c.drudgery + 0.6)} fill="#8E99A6" size={17} />
          </g>
        </g>
      )}

      {/* every vision has enemies */}
      {sEnemies > 0.01 && (
        <g opacity={sEnemies}>
          <image href={IMG.hill} x="0" y="0" width="740" height="380" />
          <rect width="740" height="380" fill="#2B211C" opacity="0.25" />
          <g transform={`translate(500,${120 + Math.sin(t * 1.5) * 5})`} opacity={0.85}>
            <circle r="110" fill="url(#s4glow)" />
            <image href={IMG.island} x="-110" y="-63" width="220" height="127" />
          </g>
          <image href={IMG.man} x="230" y="160" width="201" height="220" />
          <g opacity={ramp(t, c.comfort, 0.5)}>
            <image href={IMG.chair} x="70" y="230" width="150" height="141" />
          </g>
          {L.enemies.map((w, i) => {
            const at = [c.fear, c.comparison, c.negative, c.comfort, c.account][i];
            const pos = [[120, 70], [330, 60], [150, 150], [145, 215], [600, 300]][i];
            return <Chip key={i} text={w} x={pos[0]} y={pos[1]} s={pop(t, at)} fill="#3F3A36" size={16} rot={i % 2 ? 4 : -4} />;
          })}
          {/* negative voices: little bubbles */}
          {t > c.negative &&
            [0, 1, 2].map((i) => {
              const s = pop(t, c.negative + 0.3 + i * 0.3) * (1 - ramp(t, c.comfort, 0.5));
              return s > 0 ? <ellipse key={i} cx={420 + i * 40} cy={240 - i * 30} rx={18 * s} ry={12 * s} fill="#fff" opacity="0.85" /> : null;
            })}
        </g>
      )}

      {/* protect your vision: write it, share it, get checked */}
      {sProtect > 0.01 && (
        <g opacity={sProtect}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <g transform="translate(560,120)">
            <circle r="110" fill="url(#s4glow)" />
            <image href={IMG.island} x="-110" y="-63" width="220" height="127" />
            <path d="M0,-80 L60,-56 L56,10 Q40,60 0,80 Q-40,60 -56,10 L-60,-56 Z" fill="none" stroke="#F76707" strokeWidth="6" opacity={ramp(t, c.protect, 0.8)} />
          </g>
          <image href={IMG.esther} x="60" y="140" width="219" height="240" opacity={ramp(t, c.protect, 0.5)} />
          {L.protect.map((w, i) => <Chip key={i} text={`✓ ${w}`} x={520} y={250 + i * 44} s={pop(t, [c.write, c.share, c.check][i])} fill={COLORS[i]} size={15} />)}
        </g>
      )}

      {/* the tailor: written, shared, checked */}
      {sTailor > 0.01 && (
        <g opacity={sTailor}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          {/* the paper pinned above her machine */}
          <g transform={`translate(370,110) rotate(-3) scale(${pop(t, c.pinned)})`}>
            <rect x="-150" y="-44" width="300" height="88" rx="6" fill="#FFFDF5" stroke="#D9CBB8" strokeWidth="2" />
            <circle cx="0" cy="-38" r="7" fill="#DC2626" />
            <text y="10" textAnchor="middle" fontSize="20" fontWeight="800" fill="#2B211C" fontFamily={FONT}>{L.note}</text>
          </g>
          <image href={IMG.nadia} x="60" y="140" width="219" height="240" />
          <Chip text={L.friday} x={520} y={230} s={pop(t, c.friday) * (1 - ramp(t, c.sign, 0.5))} fill="#6741D9" size={15} />
          {/* two years later: her own sign */}
          {t > c.sign && (
            <g transform={`translate(520,240) scale(${pop(t, c.sign)})`}>
              <rect x="-110" y="-36" width="220" height="72" rx="10" fill="#8C6A45" />
              <rect x="-100" y="-28" width="200" height="56" rx="8" fill="#F76707" />
              <text y="11" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily={FONT}>{L.sign}</text>
            </g>
          )}
          {t > c.sign && <Confetti t={t} at={c.sign + 0.3} x={520} y={220} />}
          {L.checked.map((w, i) => <Chip key={i} text={`✓ ${w}`} x={380 + i * 130} y={335} s={pop(t, c.checked + i * 0.5)} fill={COLORS[i]} size={15} />)}
        </g>
      )}

      {/* closing: vision shows where, purpose tells why */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <image href={IMG.hill} x="0" y="0" width="740" height="380" />
          <g transform={`translate(500,${140 + Math.sin(t * 1.5) * 5})`}>
            <circle r="150" fill="url(#s4glow)" />
            <image href={IMG.island} x="-150" y="-86" width="300" height="173" />
          </g>
          <image href={IMG.elder} x="30" y="150" width="210" height="230" />
          <Chip text={L.where} x={300} y={80} s={pop(t, c.askc + 1)} fill="#F76707" size={18} />
          <Chip text={L.whyq} x={340} y={135} s={pop(t, c.askc + 2.6)} fill="#E09A12" size={16} />
          <Zuri t={t} at={c.now} x={660} y={300} />
        </g>
      )}
    </svg>
  );
}
