import type { Lang } from './i18n';

// V5 landing: white, simple, one idea per section (V4 copy lives in landing.ts).
export type V5Strings = {
  siteLang: string;
  hero: string;
  heroSub: string;
  start: string;
  haveAccount: string;
  s1Title: string;
  s1Body: string;
  s2Title: string;
  s2Body: string;
  s3Title: string;
  s3Body: string;
  s4Title: string;
  s4Body: string;
  finalTitle: string;
  soon: string;
  getOn: string;
  footer: string;
};

export const LANDING_V5: Record<Lang, V5Strings> = {
  en: {
    siteLang: 'Site language',
    hero: 'Everyone can lead.',
    heroSub: 'Free leadership lessons, five minutes a day, for 21 days.',
    start: 'Get started',
    haveAccount: 'I already have an account',
    s1Title: 'free. short. practical.',
    s1Body:
      'Leadership is everyone’s business. Listen to a short lesson, make a choice, and try one small action the same day: at home, at work, in your community.',
    s2Title: 'learn by doing',
    s2Body:
      'Real situations from Accra to Kinshasa. Choose what you would do, then see what happens next. Mistakes are free here.',
    s3Title: 'watch yourself grow',
    s3Body:
      'Every day you lead, your baobab grows. Finish the 21 days and it becomes a great baobab, with young trees growing around it.',
    s4Title: 'lead together',
    s4Body:
      'Invite your family, friends or team. Walk the 21 days side by side and cheer each other on.',
    finalTitle: 'Start leading today.',
    soon: 'Coming soon',
    getOn: 'Get it on',
    footer: 'Lead in 21 is a free gift from Equip2Lead.',
  },
  fr: {
    siteLang: 'Langue du site',
    hero: 'Tout le monde peut diriger.',
    heroSub: 'Des leçons de leadership gratuites, cinq minutes par jour, pendant 21 jours.',
    start: 'Commencer',
    haveAccount: 'J’ai déjà un compte',
    s1Title: 'gratuit. court. pratique.',
    s1Body:
      'Le leadership, c’est l’affaire de tous. Écoutez une courte leçon, faites un choix, puis passez à une petite action le jour même : à la maison, au travail, dans votre communauté.',
    s2Title: 'apprendre en faisant',
    s2Body:
      'Des situations réelles, d’Accra à Kinshasa. Choisissez ce que vous feriez, puis découvrez la suite. Ici, se tromper ne coûte rien.',
    s3Title: 'voyez-vous grandir',
    s3Body:
      'Chaque jour où vous dirigez, votre baobab grandit. Terminez les 21 jours et il devient un grand baobab, entouré de jeunes arbres.',
    s4Title: 'diriger ensemble',
    s4Body:
      'Invitez votre famille, vos amis ou votre équipe. Parcourez les 21 jours côte à côte et encouragez-vous.',
    finalTitle: 'Commencez à diriger aujourd’hui.',
    soon: 'Bientôt disponible',
    getOn: 'Disponible sur',
    footer: 'Lead in 21 est un cadeau gratuit d’Equip2Lead.',
  },
  es: {
    siteLang: 'Idioma del sitio',
    hero: 'Todos pueden liderar.',
    heroSub: 'Lecciones de liderazgo gratuitas, cinco minutos al día, durante 21 días.',
    start: 'Empezar',
    haveAccount: 'Ya tengo una cuenta',
    s1Title: 'gratis. breve. práctico.',
    s1Body:
      'El liderazgo es asunto de todos. Escucha una lección corta, elige, y prueba una pequeña acción ese mismo día: en casa, en el trabajo, en tu comunidad.',
    s2Title: 'aprender haciendo',
    s2Body:
      'Situaciones reales, de Accra a Kinsasa. Elige lo que harías y descubre qué pasa después. Aquí equivocarse es gratis.',
    s3Title: 'mírate crecer',
    s3Body:
      'Cada día que lideras, tu baobab crece. Termina los 21 días y se convierte en un gran baobab, rodeado de árboles jóvenes.',
    s4Title: 'liderar juntos',
    s4Body:
      'Invita a tu familia, amigos o equipo. Recorran los 21 días lado a lado y anímense unos a otros.',
    finalTitle: 'Empieza a liderar hoy.',
    soon: 'Próximamente',
    getOn: 'Disponible en',
    footer: 'Lead in 21 es un regalo gratuito de Equip2Lead.',
  },
};
