'use client';

// Day 1 — "What leadership really is": 350 definitions, the four that matter,
// the three ways to use leadership, Mama Ngono's street, and the closing.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Chip, Confetti, FONT, Glow, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p1d1';
const IMG = {
  room: '/lead/art/scenes/p1d2/bg-room.webp',
  street: `${A}/bg-street.webp`,
  books: `${A}/books.webp`, // 280×385
  amaraBoy: `${A}/amara-boy.webp`, // 382×363
  boss: `${A}/boss.webp`, // 352×379
  woman: `${A}/woman.webp`, // 336×385
  dig: `${A}/ngono-dig.webp`, // 291×346
  invite: `${A}/ngono-invite.webp`, // 284×359
  team: `${A}/neighbours.webp`, // 857×254
  proud: '/lead/art/scenes/p1d2/amara-proud.webp', // 256×384 frame
  mirror: '/lead/art/scenes/p1d2/mirror.webp', // 214×360
  tree: (n: number) => `/lead/art/baobab-${n}.webp`, // 480×480
};

const T = {
  en: { infl: ['Think', 'Act', 'Become better'], learned: 'Learned', not: ['Age', 'Seniority', 'Position'], want: 'Because they want to', ways: ['Using people', 'Doing it for them', 'Working with them'], title: 'Title', influence: 'Influence', today: 'Today' },
  fr: { infl: ['Penser', 'Agir', 'Devenir meilleur'], learned: 'Appris', not: ['Âge', 'Ancienneté', 'Poste'], want: 'Parce qu’ils le veulent', ways: ['Se servir des gens', 'Faire à leur place', 'Agir avec eux'], title: 'Titre', influence: 'Influence', today: 'Aujourd’hui' },
  es: { infl: ['Pensar', 'Actuar', 'Ser mejor'], learned: 'Aprendido', not: ['Edad', 'Antigüedad', 'Puesto'], want: 'Porque quieren', ways: ['Usar a la gente', 'Hacerlo por ellos', 'Trabajar con ellos'], title: 'Título', influence: 'Influencia', today: 'Hoy' },
};

const COLORS = ['#F76707', '#1A7F43', '#6741D9', '#0B7A75'];

export default function DefinitionsScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload([IMG.room, IMG.street, IMG.books, IMG.amaraBoy, IMG.boss, IMG.woman, IMG.dig, IMG.invite, IMG.team, IMG.proud, IMG.mirror, ...[0, 1, 2, 3, 4].map(IMG.tree)]), []);

  // which part is on screen
  const sBooks = between(t, -1, c.one);
  const sInfl = between(t, c.one, c.two);
  const sTree = between(t, c.two, c.three);
  const sWho = between(t, c.three, c.fourd);
  const sWant = between(t, c.fourd, c.ways);
  const sWays = between(t, c.ways, c.mirror);
  const sMirror = between(t, c.mirror, c.ex);
  const sStory = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  // books: the pile grows while a counter runs to 350, then four cards fly out
  const grow = ramp(t, 0, Math.max(1, c.four - 0.4));
  const count = Math.round(350 * clamp(t / Math.max(1, c.four - 0.6)));
  const cards = ramp(t, c.four, 1);

  // the tree grows through "learned behaviour", full at "no one is born finished"
  const treeP = clamp((t - c.two) / Math.max(1, c.born - c.two + 1.5));
  const stage = Math.min(4, Math.floor(treeP * 5));

  // story beats
  const team = ramp(t, c.sat, 0.8);

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : ce qu’est vraiment le leadership' : 'Animation: what leadership really is'}>
      <defs>
        <Glow id="s1glow" />
      </defs>

      {/* 350 definitions */}
      {sBooks > 0.01 && (
        <g opacity={sBooks}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <g transform={`translate(250,360) scale(1,${0.35 + 0.65 * grow})`}>
            <image href={IMG.books} x="-105" y="-290" width="210" height="290" />
          </g>
          <text x="520" y="190" textAnchor="middle" fontSize="92" fontWeight="900" fill="#F76707" fontFamily={FONT}>{count}</text>
          {[0, 1, 2, 3].map((i) => {
            const p = ramp(t, c.four + i * 0.35, 0.8);
            if (p === 0) return null;
            return (
              <g key={i} transform={`translate(${250 + (410 + i * 75 - 250) * p},${200 + (275 - 200) * p}) scale(${0.4 + 0.6 * p})`} opacity={cards}>
                <rect x="-30" y="-36" width="60" height="72" rx="10" fill={COLORS[i]} />
                <text y="14" textAnchor="middle" fontSize="40" fontWeight="900" fill="#fff" fontFamily={FONT}>{i + 1}</text>
              </g>
            );
          })}
        </g>
      )}

      {/* 1: influence — Amara helps the boy think, act, become better */}
      {sInfl > 0.01 && (
        <g opacity={sInfl}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          {[0, 1, 2].map((i) => {
            const r = ((t * 40 + i * 60) % 180) + 40;
            return <circle key={i} cx="300" cy="250" r={r} fill="none" stroke="#F76707" strokeWidth="3" opacity={0.5 * (1 - r / 220)} />;
          })}
          <image href={IMG.amaraBoy} x="150" y="150" width="300" height="285" />
          <Badge n={1} x={60} y={60} />
          {L.infl.map((w, i) => <Chip key={i} text={w} x={590} y={110 + i * 70} s={pop(t, [c.think, c.act, c.better][i])} fill={COLORS[i]} size={18} />)}
        </g>
      )}

      {/* 2: learned — the baobab grows; no one is born finished */}
      {sTree > 0.01 && (
        <g opacity={sTree}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <image href={IMG.tree(stage)} x="220" y="40" width="300" height="300" />
          <Badge n={2} x={60} y={60} />
          <Chip text={L.learned} x={600} y={120} s={pop(t, c.two + 1.5)} fill={COLORS[1]} size={20} />
          {t > c.born && <Confetti t={t} at={c.born + 0.2} x={370} y={160} />}
        </g>
      )}

      {/* 3: who we are — not age, seniority or position */}
      {sWho > 0.01 && (
        <g opacity={sWho}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <circle cx="260" cy="200" r="120" fill="url(#s1glow)" />
          <image href="/lead/art/scenes/people/elder.webp" x="140" y="117" width="240" height="263" />
          <Badge n={3} x={60} y={60} />
          {L.not.map((w, i) => {
            const at = [c.age, c.senior, c.position][i];
            const y = 120 + i * 70;
            return (
              <g key={i}>
                <Chip text={w} x={560} y={y} s={pop(t, at)} fill="#5F6B78" size={18} />
                <Strike text={w} x={560} y={y} size={18} p={ramp(t, at + 0.4, 0.3)} />
              </g>
            );
          })}
        </g>
      )}

      {/* 4: people do it because they want to */}
      {sWant > 0.01 && (
        <g opacity={sWant}>
          <image href={IMG.street} x="0" y="0" width="740" height="380" />
          <image href={IMG.team} x="80" y="170" width="580" height="172" />
          <Badge n={4} x={60} y={60} />
          <Chip text={L.want} x={370} y={90} s={pop(t, c.fourd + 4)} fill={COLORS[3]} size={20} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} transform={`translate(${140 + i * 95},${150 - ((t * 30 + i * 25) % 60)}) scale(1.3)`} d="M0,-8 C-10,-20 -22,-8 0,8 C22,-8 10,-20 0,-8 Z" fill="#F76707" opacity={0.7} />
          ))}
        </g>
      )}

      {/* three ways: using people, doing it all for them, working with them */}
      {sWays > 0.01 && (
        <g opacity={sWays}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          {[
            { img: IMG.boss, w: 150, h: 162, at: c.u1, x: 125 },
            { img: IMG.woman, w: 141, h: 162, at: c.u2, x: 370 },
            { img: IMG.team, w: 230, h: 68, at: c.u3, x: 615 },
          ].map((p, i) => {
            const s = pop(t, p.at);
            const best = ramp(t, c.only, 0.6);
            const dim = i < 2 ? 1 - 0.55 * best : 1;
            return (
              <g key={i} opacity={s > 0 ? dim : 0}>
                {i === 2 && best > 0 && <circle cx={p.x} cy="210" r="120" fill="url(#s1glow)" opacity={best} />}
                <g transform={`translate(${p.x},${i === 2 ? 250 : 290}) scale(${s})`}>
                  <image href={p.img} x={-p.w / 2} y={-p.h} width={p.w} height={p.h} />
                </g>
                <Chip text={L.ways[i]} x={p.x} y={325} s={s} fill={i === 2 ? '#1A7F43' : '#5F6B78'} size={15} />
                {i < 2 && best > 0 && <text x={p.x} y="150" textAnchor="middle" fontSize="60" fontWeight="900" fill="#DC2626" opacity={best} fontFamily={FONT}>✕</text>}
                {i === 2 && best > 0 && <text x={p.x} y="140" textAnchor="middle" fontSize="60" fontWeight="900" fill="#1A9E4B" opacity={best} fontFamily={FONT}>✓</text>}
              </g>
            );
          })}
        </g>
      )}

      {/* "look in the mirror: leadership starts with you" */}
      {sMirror > 0.01 && (
        <g opacity={sMirror}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <image href={IMG.mirror} x="420" y="60" width="180" height="303" />
          <clipPath id="s1glass">
            <ellipse cx="510" cy="191" rx="58" ry="114" />
          </clipPath>
          <g clipPath="url(#s1glass)">
            <circle cx="510" cy="190" r="110" fill="url(#s1glow)" />
            <g transform="translate(1020,0) scale(-1,1)">
              <image href={IMG.proud} x="430" y="90" width="160" height="240" />
            </g>
          </g>
          <image href={IMG.proud} x="140" y="60" width="200" height="300" />
        </g>
      )}

      {/* Mama Ngono's street */}
      {sStory > 0.01 && (
        <g opacity={sStory}>
          <image href={IMG.street} x="0" y="0" width="740" height="380" />
          {/* she clears her own gutter first */}
          <g opacity={1 - ramp(t, c.knocks - 0.3, 0.6)}>
            <g transform={`translate(160,${360 + Math.sin(t * 5) * 2})`} opacity={ramp(t, c.ex, 0.6)}>
              <image href={IMG.dig} x="-85" y="-200" width="170" height="200" />
            </g>
          </g>
          {/* then she invites the neighbours */}
          <g opacity={ramp(t, c.knocks - 0.3, 0.6) * (1 - team)}>
            <image href={IMG.invite} x="80" y="160" width="158" height="200" />
          </g>
          {/* by Saturday the whole street is working */}
          {team > 0 && <image href={IMG.team} x={760 - 520 * team} y="190" width="500" height="148" opacity={team} />}
          {/* the four definitions, one by one */}
          {[c.n1, c.n2, c.n3, c.n4].map((at, i) => {
            const s = pop(t, at);
            return s > 0 ? <Badge key={i} n={i + 1} x={430 + i * 70} y={60} s={s} /> : null;
          })}
          {t > c.with && <Confetti t={t} at={c.with + 0.2} x={480} y={180} />}
        </g>
      )}

      {/* closing: not a title you wait for — influence you choose, today */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <image href={IMG.room} x="0" y="0" width="740" height="380" />
          <Chip text={L.title} x={560} y={110} s={pop(t, c.title)} fill="#5F6B78" size={20} />
          <Strike text={L.title} x={560} y={110} size={20} p={ramp(t, c.title + 0.5, 0.3)} />
          <Chip text={L.influence} x={560} y={180} s={pop(t, c.title + 1.6)} fill="#F76707" size={22} />
          <Chip text={L.today} x={560} y={245} s={pop(t, c.title + 2.6)} fill="#1A7F43" size={20} />
          <g opacity={ramp(t, c.askc - 0.3, 0.6)}>
            <image href={IMG.amaraBoy} x="40" y="150" width="300" height="285" />
          </g>
          <g opacity={1 - ramp(t, c.askc - 0.3, 0.6)}>
            <circle cx="220" cy="200" r="120" fill="url(#s1glow)" />
            <image href={IMG.proud} x="120" y="60" width="200" height="300" />
          </g>
          <Zuri t={t} at={c.now} x={660} y={70} />
        </g>
      )}
    </svg>
  );
}

function Badge({ n, x, y, s = 1 }: { n: number; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle r="26" fill={COLORS[n - 1]} stroke="#fff" strokeWidth="4" />
      <text y="10" textAnchor="middle" fontSize="28" fontWeight="900" fill="#fff" fontFamily={FONT}>{n}</text>
    </g>
  );
}
