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
  2: {
    who: 'Lao Tzu (Tao Te Ching, 33)',
    text: {
      en: 'He who knows other men is discerning; he who knows himself is intelligent.',
      fr: 'Celui qui connaît les autres est perspicace ; celui qui se connaît lui-même est intelligent.',
      es: 'Quien conoce a los demás es perspicaz; quien se conoce a sí mismo es inteligente.',
    },
  },
  3: {
    who: 'Lao Tzu (Tao Te Ching, 33)',
    text: {
      en: 'He who overcomes others is strong; he who overcomes himself is mighty.',
      fr: 'Celui qui triomphe des autres est fort ; celui qui triomphe de lui-même est puissant.',
      es: 'Quien vence a los demás es fuerte; quien se vence a sí mismo es poderoso.',
    },
  },
  5: {
    who: 'Martin Luther King Jr.',
    text: {
      en: 'Intelligence plus character — that is the goal of true education.',
      fr: 'L’intelligence plus le caractère : voilà le but de la véritable éducation.',
      es: 'Inteligencia más carácter: ese es el objetivo de la verdadera educación.',
    },
  },
  6: {
    who: 'Jim Rohn',
    text: {
      en: 'Discipline is the bridge between thoughts and accomplishment.',
      fr: 'La discipline est le pont entre les idées et l’accomplissement.',
      es: 'La disciplina es el puente entre las ideas y los logros.',
    },
  },
  7: {
    who: 'Nelson Mandela',
    text: {
      en: 'I learned that courage was not the absence of fear, but the triumph over it.',
      fr: 'J’ai appris que le courage n’est pas l’absence de peur, mais la victoire sur la peur.',
      es: 'Aprendí que el valor no es la ausencia de miedo, sino el triunfo sobre él.',
    },
  },
  8: {
    who: 'John C. Maxwell (The 21 Irrefutable Laws of Leadership)',
    text: {
      en: 'Leaders touch a heart before they ask for a hand.',
      fr: 'Les leaders touchent un cœur avant de demander une main.',
      es: 'Los líderes tocan un corazón antes de pedir una mano.',
    },
  },
  9: {
    who: 'Ernest Hemingway (in Papa Hemingway, 1966)',
    text: {
      en: 'The way to learn whether a person is trustworthy is to trust him.',
      fr: 'Pour savoir si une personne est digne de confiance, il faut lui faire confiance.',
      es: 'La manera de saber si una persona es digna de confianza es confiar en ella.',
    },
  },
  10: {
    who: 'Stephen R. Covey',
    text: {
      en: 'Most people do not listen with the intent to understand; they listen with the intent to reply.',
      fr: 'La plupart des gens n’écoutent pas avec l’intention de comprendre, mais avec l’intention de répondre.',
      es: 'La mayoría de las personas no escucha con la intención de entender, sino con la intención de responder.',
    },
  },
  11: {
    who: 'Martin Luther King Jr.',
    text: {
      en: 'Everybody can be great, because anybody can serve.',
      fr: 'Tout le monde peut être grand, parce que tout le monde peut servir.',
      es: 'Todos pueden ser grandes, porque cualquiera puede servir.',
    },
  },
  13: {
    who: 'Nelson Mandela',
    text: {
      en: 'To make peace with an enemy one must work with that enemy, and that enemy becomes one’s partner.',
      fr: 'Pour faire la paix avec un ennemi, il faut travailler avec cet ennemi, et cet ennemi devient votre partenaire.',
      es: 'Para hacer la paz con un enemigo hay que trabajar con ese enemigo, y ese enemigo se convierte en tu socio.',
    },
  },
  14: {
    who: 'Michael Jordan',
    text: {
      en: 'Talent wins games, but teamwork and intelligence win championships.',
      fr: 'Le talent gagne des matchs, mais l’esprit d’équipe et l’intelligence gagnent des championnats.',
      es: 'El talento gana partidos, pero el trabajo en equipo y la inteligencia ganan campeonatos.',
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
  17: {
    who: 'Peter Drucker',
    text: {
      en: 'The leader of the past was a person who knew how to tell. The leader of the future will be a person who knows how to ask.',
      fr: 'Le leader d’hier savait dire. Le leader de demain saura demander.',
      es: 'El líder del pasado sabía decir. El líder del futuro sabrá preguntar.',
    },
  },
  18: {
    who: 'Ken Blanchard (The One Minute Manager)',
    text: {
      en: 'Feedback is the breakfast of champions.',
      fr: 'Le feedback est le petit-déjeuner des champions.',
      es: 'La retroalimentación es el desayuno de los campeones.',
    },
  },
  20: {
    who: 'Ralph Nader',
    text: {
      en: 'The function of leadership is to produce more leaders, not more followers.',
      fr: 'La fonction du leadership est de produire plus de leaders, pas plus de suiveurs.',
      es: 'La función del liderazgo es producir más líderes, no más seguidores.',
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
