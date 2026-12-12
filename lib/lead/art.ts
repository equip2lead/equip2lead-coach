import type { Lang } from './i18n';

// Final art chosen by Dey: 3D characters, Zuri and the baobab stages (transparent WebP).
// Zuri has one pose for now; every mood uses it until more poses are made.
const BASE = '/lead/art';
export const art = {
  land: (path: number) => `${BASE}/land-${path}.webp`,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  zuri: (_mood?: 'happy' | 'cheer' | 'think' | 'worried' | 'proud') => `${BASE}/zuri.webp`,
  person: (who: 'amara' | 'kwame' | 'nadia' | 'esther' | 'tunde') => `${BASE}/people/${who}.webp`,
  baobab: (stage: number) => `${BASE}/baobab-${stage}.webp`,
  complete: (stage: number) => `${BASE}/complete-${stage}.webp`,
  action: `${BASE}/action.webp`,
  reflection: `${BASE}/reflection.webp`,
  proverb: `${BASE}/proverb.webp`,
};

export const LAND_NAMES: Record<Lang, string[]> = {
  en: ['Sunrise Savannah', 'Market Town', 'Baobab Grove'],
  fr: ['La savane du lever', 'La ville du marché', 'Le bosquet de baobabs'],
  es: ['La sabana del amanecer', 'La ciudad del mercado', 'El bosque de baobabs'],
};

// Leaders' Words: only quotes checked against their source. More days are added as each is verified.
type Quote = { who: string; text: Record<Lang, string> };
export const LEADERS_WORDS: Record<number, Quote> = {
  1: {
    who: 'John C. Maxwell',
    text: {
      en: 'Leadership is influence. That’s it. Nothing more; nothing less.',
      fr: 'Le leadership, c’est l’influence. Rien de plus, rien de moins.',
      es: 'El liderazgo es influencia. Nada más, nada menos.',
    },
  },
  4: {
    who: 'Ellen Johnson Sirleaf',
    text: {
      en: 'If your dreams do not scare you, they are not big enough.',
      fr: 'Si vos rêves ne vous font pas peur, c’est qu’ils ne sont pas assez grands.',
      es: 'Si tus sueños no te asustan, no son lo suficientemente grandes.',
    },
  },
  15: {
    who: 'Nelson Mandela',
    text: {
      en: 'Education is the most powerful weapon which you can use to change the world.',
      fr: 'L’éducation est l’arme la plus puissante qu’on puisse utiliser pour changer le monde.',
      es: 'La educación es el arma más poderosa que puedes usar para cambiar el mundo.',
    },
  },
  21: {
    who: 'Wangari Maathai',
    text: {
      en: 'It’s the little things citizens do. That’s what will make the difference. My little thing is planting trees.',
      fr: 'Ce sont les petites choses que font les citoyens qui feront la différence. Ma petite chose, c’est de planter des arbres.',
      es: 'Son las pequeñas cosas que hacen los ciudadanos las que marcarán la diferencia. Mi pequeña cosa es plantar árboles.',
    },
  },
};
