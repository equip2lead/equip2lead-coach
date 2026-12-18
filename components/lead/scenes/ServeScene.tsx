'use client';

// Day 11 — "Serve to lead": the leader is the one who serves, the host who eats last,
// shepherd · teacher · guide, and the coordinator who took off her shoes.
// Full-screen pictures with a slow camera move; labels sit on soft dark bands.
import { useEffect } from 'react';
import type { SceneProps } from './types';
import { Band, Chip, Confetti, FONT, Glow, Shot, Strike, Zuri, between, clamp, pop, preload, ramp } from './kit';

const A = '/lead/art/scenes/p2d11';
const IMG = {
  feast: `${A}/feast.webp`, // the table set for guests
  host: `${A}/host.webp`, // the host serving the guests
  chief: `${A}/chief.webp`, // the elder eating last, content
  shepherd: `${A}/shepherd.webp`, // Mama Esther holding the children close
  teacher: `${A}/teacher.webp`, // the man in blue teaching a boy
  guide: `${A}/guide.webp`, // the elder with the lantern, leading the way
  messy: `${A}/messy.webp`, // the hall after the wedding
  waiting: `${A}/waiting.webp`, // the young people standing around
  coord: `${A}/coord.webp`, // the coordinator, shoes off, stacking chairs
  helping: `${A}/helping.webp`, // the young people join in
  tidy: `${A}/tidy.webp`, // the hall, clean again
  books: `${A}/books.webp`, // passing it on
};

const T = {
  en: { world: 'The world: the leader gets served', serves: 'True leadership: the leader serves', strength: 'Not weakness · strength for others', first: 'Serves first…', last: '…eats last', fed: 'Makes sure everyone is fed', trust: 'Trusted by the whole village', three: 'A good leader is…', roles: ['Shepherd', 'Teacher', 'Guide'], roleSub: ['protects and cares', 'helps them grow', 'walks the way first'], after: 'After the wedding…', wait: 'Everyone waiting', shoes: 'Shoes off · stacking chairs', min: 'min', people: 'people working', told: 'Nobody had to be told', because: 'You serve because you lead' },
  fr: { world: 'Le monde : le leader se fait servir', serves: 'Le vrai leadership : le leader sert', strength: 'Pas une faiblesse · une force pour les autres', first: 'Il sert d’abord…', last: '…et mange en dernier', fed: 'Veille à ce que tous mangent', trust: 'La confiance de tout le village', three: 'Un bon leader est…', roles: ['Berger', 'Enseignant', 'Guide'], roleSub: ['protège et prend soin', 'fait grandir', 'marche devant'], after: 'Après le mariage…', wait: 'Tout le monde attend', shoes: 'Chaussures retirées · elle range', min: 'min', people: 'personnes au travail', told: 'Personne n’a eu besoin qu’on le dise', because: 'On sert parce qu’on dirige' },
  es: { world: 'El mundo: al líder se le sirve', serves: 'El verdadero liderazgo: el líder sirve', strength: 'No es debilidad · es fuerza para los demás', first: 'Sirve primero…', last: '…y come el último', fed: 'Cuida que todos coman', trust: 'La confianza de todo el pueblo', three: 'Un buen líder es…', roles: ['Pastor', 'Maestro', 'Guía'], roleSub: ['protege y cuida', 'hace crecer', 'va delante'], after: 'Después de la boda…', wait: 'Todos esperando', shoes: 'Sin zapatos · apila sillas', min: 'min', people: 'personas trabajando', told: 'Nadie tuvo que pedirlo', because: 'Sirves porque lideras' },
};
const COLORS = ['#1A7F43', '#2563EB', '#E09A12'];
const ICON = ['🛡️', '📖', '🏮'];

export default function ServeScene({ t, cues: c, lang }: SceneProps) {
  const L = T[lang] ?? T.en;
  useEffect(() => preload(Object.values(IMG)), []);

  const sOpen = between(t, -1, c.homes);
  const sHome = between(t, c.homes, c.three);
  const sRoles = between(t, c.three, c.ex);
  const sHall = between(t, c.ex, c.remember);
  const sEnd = ramp(t, c.remember - 0.35, 0.7);

  const people = Math.round(30 * clamp((t - c.five - 0.3) / 2.2));
  const mins = Math.round(5 * clamp((t - c.five - 0.3) / 2.2));
  // one role picture at a time
  const roleAt = [c.three, c.teach, c.guide, c.ex];

  return (
    <svg viewBox="0 0 740 380" className="h-full w-full" role="img" aria-label={lang === 'fr' ? 'Animation : servir pour diriger' : 'Animation: serve to lead'}>
      <defs>
        <Glow id="s11glow" />
      </defs>

      {/* the world says the leader gets served — true leadership turns it upside down */}
      {sOpen > 0.01 && (
        <g opacity={sOpen}>
          <Shot href={IMG.feast} t={t} a={0} b={c.homes} fx={420} fy={200} z0={1.0} z1={1.1} />
          <Band at="bottom" />
          <Chip text={L.world} x={370} y={340} s={pop(t, 0.6) * (1 - ramp(t, c.upside + 0.6, 0.3))} fill="#5F6B78" size={17} />
          {t > c.upside - 0.2 && t < c.upside + 0.9 && <Strike text={L.world} x={370} y={340} size={17} p={ramp(t, c.upside - 0.2, 0.5)} />}
          <Chip text={L.serves} x={370} y={340} s={pop(t, c.upside + 0.9) * (1 - ramp(t, c.weak - 0.3, 0.3))} fill="#F76707" size={17} />
          <Chip text={L.strength} x={370} y={340} s={pop(t, c.weak + 0.3)} fill="#1A7F43" size={17} />
        </g>
      )}

      {/* the host serves first and eats last; the chief who eats last earns trust */}
      {sHome > 0.01 && (
        <g opacity={sHome}>
          <Shot href={IMG.host} t={t} a={c.homes} b={c.important} o={between(t, c.homes - 1, c.chief)} fx={560} fy={200} />
          <Shot href={IMG.chief} t={t} a={c.chief} b={c.three} o={ramp(t, c.chief - 0.35, 0.7)} fx={430} fy={150} />
          <Band at="bottom" />
          <Chip text={L.first} x={370} y={340} s={pop(t, c.homes + 1.2) * (1 - ramp(t, c.last - 0.3, 0.3))} fill="#F76707" size={17} />
          <Chip text={L.last} x={370} y={340} s={pop(t, c.last) * (1 - ramp(t, c.important + 1 - 0.3, 0.3))} fill="#E09A12" size={17} />
          <Chip text={L.fed} x={370} y={340} s={pop(t, c.important + 1) * (1 - ramp(t, c.chief - 0.3, 0.3))} fill="#2563EB" size={17} />
          <Chip text={L.trust} x={370} y={340} s={pop(t, c.chief + 0.8)} fill="#1A7F43" size={17} />
        </g>
      )}

      {/* shepherd · teacher · guide */}
      {sRoles > 0.01 && (
        <g opacity={sRoles}>
          <Shot href={IMG.books} t={t} a={c.three} b={c.shep} o={between(t, c.three - 1, c.shep)} fx={370} fy={190} />
          {[IMG.shepherd, IMG.teacher, IMG.guide].map((href, i) => (
            <Shot key={i} href={href} t={t} a={roleAt[i] + (i === 0 ? c.shep - c.three : 0)} b={roleAt[i + 1]} o={i === 0 ? between(t, c.shep, c.teach) : between(t, roleAt[i], roleAt[i + 1] + (i === 2 ? 1 : 0))} fx={[400, 300, 520][i]} fy={[170, 190, 170][i]} />
          ))}
          <Band at="bottom" />
          <Chip text={L.three} x={370} y={340} s={pop(t, c.three + 0.4) * (1 - ramp(t, c.shep - 0.3, 0.3))} fill="#5F6B78" size={18} />
          {L.roles.map((r, i) => {
            const at = [c.shep, c.teach, c.guide][i];
            const s = pop(t, at);
            const active = between(t, at, [c.teach, c.guide, c.ex][i] + 1);
            return (
              <g key={i} transform={`translate(${130 + i * 240},338) scale(${s})`} opacity={0.45 + 0.55 * active}>
                <rect x="-104" y="-26" width="208" height="52" rx="16" fill={COLORS[i]} stroke="#fff" strokeWidth={active > 0.5 ? 3 : 0} />
                <text x="-80" y="9" fontSize="24" fontFamily={FONT}>{ICON[i]}</text>
                <text x="-44" y="-2" fontSize="17" fontWeight="900" fill="#fff" fontFamily={FONT}>{r}</text>
                <text x="-44" y="17" fontSize="12" fontWeight="700" fill="#fff" opacity="0.9" fontFamily={FONT}>{L.roleSub[i]}</text>
              </g>
            );
          })}
        </g>
      )}

      {/* the wedding hall: everyone waiting — then the coordinator takes off her shoes */}
      {sHall > 0.01 && (
        <g opacity={sHall}>
          <Shot href={IMG.messy} t={t} a={c.ex} b={c.waiting} o={between(t, c.ex - 1, c.waiting)} fx={400} fy={230} />
          <Shot href={IMG.waiting} t={t} a={c.waiting} b={c.coord} o={between(t, c.waiting, c.coord)} fx={330} fy={170} />
          <Shot href={IMG.coord} t={t} a={c.coord} b={c.five} o={between(t, c.coord, c.five)} fx={300} fy={200} z0={1.0} z1={1.1} />
          <Shot href={IMG.helping} t={t} a={c.five} b={c.told} o={between(t, c.five, c.told)} fx={420} fy={170} />
          <Shot href={IMG.tidy} t={t} a={c.told} b={c.remember} o={ramp(t, c.told - 0.35, 0.7)} fx={370} fy={170} z0={1.08} z1={1.0} />
          <Band at="bottom" />
          <Chip text={L.after} x={370} y={340} s={pop(t, c.ex + 0.8) * (1 - ramp(t, c.waiting - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={`⏳ ${L.wait}`} x={370} y={340} s={pop(t, c.waiting + 0.3) * (1 - ramp(t, c.coord - 0.3, 0.3))} fill="#5F6B78" size={17} />
          <Chip text={`👠 ${L.shoes}`} x={370} y={340} s={pop(t, c.shoes) * (1 - ramp(t, c.five - 0.3, 0.3))} fill="#F76707" size={17} />
          {t > c.five && t < c.told + 0.4 && (
            <g transform={`translate(370,338) scale(${pop(t, c.five)})`}>
              <rect x="-170" y="-26" width="340" height="52" rx="16" fill="#1A7F43" />
              <text y="9" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily={FONT}>
                {mins} {L.min} · {people} {L.people}
              </text>
            </g>
          )}
          <Chip text={`✓ ${L.told}`} x={370} y={340} s={pop(t, c.told + 0.3)} fill="#1A7F43" size={17} />
          {t > c.told && <Confetti t={t} at={c.told + 0.3} x={370} y={150} />}
        </g>
      )}

      {/* closing: you serve because you are a leader */}
      {sEnd > 0.01 && (
        <g opacity={sEnd}>
          <Shot href={IMG.coord} t={t} a={c.remember} b={c.now + 2} fx={250} fy={160} z0={1.04} z1={1.12} />
          <Band at="bottom" />
          <Chip text={L.because} x={370} y={340} s={pop(t, c.remember + 0.6)} fill="#F76707" size={18} />
          <Zuri t={t} at={c.now} x={670} y={110} size={90} />
        </g>
      )}
    </svg>
  );
}
