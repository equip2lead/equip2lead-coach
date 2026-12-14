export type Lang = 'en' | 'fr' | 'es';

// `ready: false` shows the language as "coming soon" and it cannot be picked yet.
// Spanish: lessons are written; switch to true once the Spanish audio is recorded.
export const LANGS: { code: Lang; label: string; hello: string; ready: boolean }[] = [
  { code: 'en', label: 'English', hello: 'Hello', ready: true },
  { code: 'fr', label: 'Français', hello: 'Bonjour', ready: true },
  { code: 'es', label: 'Español', hello: 'Hola', ready: false },
];
export const langReady = (l: Lang) => LANGS.find((x) => x.code === l)?.ready ?? false;
export const SOON: Record<Lang, string> = { en: 'Coming soon', fr: 'Bientôt', es: 'Próximamente' };

// Countries shown first: the launch markets, then French- and Spanish-speaking
// Africa, then the diaspora. Codes are ISO 3166-1 alpha-2.
// Every country in the world (ISO codes). Names are shown in the person's
// language by the phone itself, so nothing here needs translating.
export const COUNTRY_CODES: string[] = [
  'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AR', 'AS', 'AT', 'AU', 'AW', 'AX',
  'AZ', 'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN', 'BO',
  'BQ', 'BR', 'BS', 'BT', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG', 'CH', 'CI',
  'CK', 'CL', 'CM', 'CN', 'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ', 'DE', 'DJ',
  'DK', 'DM', 'DO', 'DZ', 'EC', 'EE', 'EG', 'EH', 'ER', 'ES', 'ET', 'FI', 'FJ', 'FK',
  'FM', 'FO', 'FR', 'GA', 'GB', 'GD', 'GE', 'GF', 'GG', 'GH', 'GI', 'GL', 'GM', 'GN',
  'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW', 'GY', 'HK', 'HN', 'HR', 'HT', 'HU', 'ID',
  'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM', 'JO', 'JP', 'KE',
  'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ', 'LA', 'LB', 'LC', 'LI',
  'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME', 'MF', 'MG', 'MH',
  'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU', 'MV', 'MW', 'MX',
  'MY', 'MZ', 'NA', 'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP', 'NR', 'NU', 'NZ',
  'OM', 'PA', 'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PN', 'PR', 'PS', 'PT', 'PW',
  'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW', 'SA', 'SB', 'SC', 'SD', 'SE', 'SG', 'SH',
  'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST', 'SV', 'SX', 'SY', 'SZ',
  'TC', 'TD', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO', 'TR', 'TT', 'TV', 'TW',
  'TZ', 'UA', 'UG', 'US', 'UY', 'UZ', 'VA', 'VC', 'VE', 'VG', 'VI', 'VN', 'VU', 'WF',
  'WS', 'XK', 'YE', 'YT', 'ZA', 'ZM', 'ZW',
];

// Shown at the top of the list before the person types anything.
export const SUGGESTED_COUNTRIES = ['CM', 'NG', 'CI', 'GA', 'CD', 'GQ', 'SN', 'GH', 'US', 'FR', 'GB', 'CA'];

const nameCache = new Map<string, Intl.DisplayNames | null>();
export function countryName(code: string, lang: Lang): string {
  if (!nameCache.has(lang)) {
    try {
      nameCache.set(lang, new Intl.DisplayNames([lang], { type: 'region' }));
    } catch {
      nameCache.set(lang, null);
    }
  }
  return nameCache.get(lang)?.of(code) || code;
}

/** Lower-case, without accents, so "cote" finds "Côte d'Ivoire". */
export function plain(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function flag(code: string) {
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

const STRINGS = {
  en: {
    leadersWords: "Leaders' words",
    yourBaobab: 'Your baobab',
    stages: ['Seed', 'Sprout', 'Sapling', 'Young tree', 'Baobab'],
    baobabNote: 'It grows with every day you lead. Miss a day and it waits for you.',
    checkinQ: (d: number) => `Day ${d}: you planned this action. Did you do it?`,
    didItYes: 'Yes, I did',
    notYet: 'Not yet',
    actedThanks: 'Well done! Leaders are made by what they do.',
    appName: 'Lead in 21',
    chooseLang: 'Choose your language',
    chooseCountry: 'Where are you leading from?',
    searchCountry: 'Search your country',
    suggested: 'Suggested',
    allCountries: 'All countries',
    noCountry: 'No country found',
    yourName: 'What should we call you?',
    namePlaceholder: 'Your first name',
    start: 'Start my journey',
    next: 'Next',
    back: 'Back',
    today: "Today's lesson",
    day: 'Day',
    startLesson: 'Start',
    continue: 'Continue',
    review: 'Review',
    locked: 'Opens after the day before',
    tomorrow: 'Your next lesson opens tomorrow. Come back and keep your streak!',
    streak: 'day streak',
    xp: 'XP',
    paths: ['Lead Yourself', 'Lead Others', 'Multiply'],
    badges: ['Rooted Leader', 'Bridge Builder', 'Baobab Leader'],
    steps: ['Insight', 'Scenario', 'Quiz', 'Action', 'Reflection', 'Proverb'],
    listen: 'Listen',
    audioSoon: 'Audio coming soon. Read along for now.',
    example: 'Example',
    whatWouldYouDo: 'What would you do?',
    check: 'Check',
    correct: 'Well done!',
    notQuite: 'Not quite.',
    tryAgain: 'Try again',
    true: 'True',
    false: 'False',
    matchHint: 'Tap one on the left, then its pair on the right.',
    orderHint: 'Tap the steps in the right order.',
    fillHint: 'Choose the missing word.',
    actionTitle: "Today's action",
    didIt: 'I did it',
    proofPlaceholder: 'One sentence: what did you do? (optional)',
    later: "I'll do it later today",
    reflectionTitle: 'Reflection',
    reflectionPlaceholder: 'Finish the sentence…',
    proverbTitle: 'Proverb of the day',
    finish: 'Finish the day',
    dayComplete: 'Day complete!',
    pathComplete: 'Path complete!',
    backHome: 'Back to my path',
    share: 'Share on WhatsApp',
    shareText: (day: number) => `I just finished Day ${day} of Lead in 21 with Equip2Lead. 5 minutes a day to grow as a leader. Join me:`,
    saveProgress: 'Sign in to save your progress on every phone',
    signedIn: 'Progress saved to your account',
    changeLang: 'Language',
    of: 'of',
    allDays: 'All 21 days',
  },
  fr: {
    leadersWords: 'Paroles de leaders',
    yourBaobab: 'Votre baobab',
    stages: ['Graine', 'Pousse', 'Jeune plant', 'Jeune arbre', 'Baobab'],
    baobabNote: 'Il grandit chaque jour où vous dirigez. Si vous manquez un jour, il vous attend.',
    checkinQ: (d: number) => `Jour ${d} : vous aviez prévu cette action. L'avez-vous faite ?`,
    didItYes: "Oui, je l'ai fait",
    notYet: 'Pas encore',
    actedThanks: 'Bravo ! On devient leader par ce que l’on fait.',
    appName: 'Diriger en 21',
    chooseLang: 'Choisissez votre langue',
    chooseCountry: "D'où dirigez-vous ?",
    searchCountry: 'Cherchez votre pays',
    suggested: 'Suggestions',
    allCountries: 'Tous les pays',
    noCountry: 'Aucun pays trouvé',
    yourName: 'Comment vous appeler ?',
    namePlaceholder: 'Votre prénom',
    start: 'Commencer mon parcours',
    next: 'Suivant',
    back: 'Retour',
    today: 'La leçon du jour',
    day: 'Jour',
    startLesson: 'Commencer',
    continue: 'Continuer',
    review: 'Revoir',
    locked: "S'ouvre après le jour précédent",
    tomorrow: 'Votre prochaine leçon s’ouvre demain. Revenez garder votre série !',
    streak: 'jours de suite',
    xp: 'XP',
    paths: ['Se diriger soi-même', 'Diriger les autres', 'Multiplier'],
    badges: ['Leader enraciné', 'Bâtisseur de ponts', 'Leader Baobab'],
    steps: ['Enseignement', 'Scénario', 'Quiz', 'Action', 'Réflexion', 'Proverbe'],
    listen: 'Écouter',
    audioSoon: "L'audio arrive bientôt. Lisez pour l'instant.",
    example: 'Exemple',
    whatWouldYouDo: 'Que feriez-vous ?',
    check: 'Vérifier',
    correct: 'Bravo !',
    notQuite: 'Pas tout à fait.',
    tryAgain: 'Réessayer',
    true: 'Vrai',
    false: 'Faux',
    matchHint: 'Touchez un élément à gauche, puis sa paire à droite.',
    orderHint: 'Touchez les étapes dans le bon ordre.',
    fillHint: 'Choisissez le mot manquant.',
    actionTitle: "L'action du jour",
    didIt: "Je l'ai fait",
    proofPlaceholder: "Une phrase : qu'avez-vous fait ? (facultatif)",
    later: "Je le ferai plus tard aujourd'hui",
    reflectionTitle: 'Réflexion',
    reflectionPlaceholder: 'Terminez la phrase…',
    proverbTitle: 'Le proverbe du jour',
    finish: 'Terminer la journée',
    dayComplete: 'Journée terminée !',
    pathComplete: 'Parcours terminé !',
    backHome: 'Retour à mon parcours',
    share: 'Partager sur WhatsApp',
    shareText: (day: number) => `Je viens de terminer le Jour ${day} de Diriger en 21 avec Equip2Lead. 5 minutes par jour pour grandir comme leader. Rejoignez-moi :`,
    saveProgress: 'Connectez-vous pour garder vos progrès sur tous vos téléphones',
    signedIn: 'Progrès enregistrés sur votre compte',
    changeLang: 'Langue',
    of: 'sur',
    allDays: 'Les 21 jours',
  },
  es: {
    leadersWords: 'Palabras de líderes',
    yourBaobab: 'Su baobab',
    stages: ['Semilla', 'Brote', 'Plantón', 'Árbol joven', 'Baobab'],
    baobabNote: 'Crece cada día que usted lidera. Si falta un día, le espera.',
    checkinQ: (d: number) => `Día ${d}: usted planeó esta acción. ¿La hizo?`,
    didItYes: 'Sí, la hice',
    notYet: 'Todavía no',
    actedThanks: '¡Bien hecho! Un líder se forma por lo que hace.',
    appName: 'Liderar en 21',
    chooseLang: 'Elija su idioma',
    chooseCountry: '¿Desde dónde lidera?',
    searchCountry: 'Busque su país',
    suggested: 'Sugeridos',
    allCountries: 'Todos los países',
    noCountry: 'Ningún país encontrado',
    yourName: '¿Cómo quiere que lo llamemos?',
    namePlaceholder: 'Su nombre',
    start: 'Empezar mi recorrido',
    next: 'Siguiente',
    back: 'Atrás',
    today: 'La lección de hoy',
    day: 'Día',
    startLesson: 'Empezar',
    continue: 'Continuar',
    review: 'Repasar',
    locked: 'Se abre después del día anterior',
    tomorrow: 'Su próxima lección se abre mañana. ¡Vuelva y mantenga su racha!',
    streak: 'días seguidos',
    xp: 'XP',
    paths: ['Liderarse a sí mismo', 'Liderar a otros', 'Multiplicar'],
    badges: ['Líder enraizado', 'Constructor de puentes', 'Líder Baobab'],
    steps: ['Enseñanza', 'Escenario', 'Prueba', 'Acción', 'Reflexión', 'Proverbio'],
    listen: 'Escuchar',
    audioSoon: 'El audio llegará pronto. Por ahora, lea.',
    example: 'Ejemplo',
    whatWouldYouDo: '¿Qué haría usted?',
    check: 'Comprobar',
    correct: '¡Muy bien!',
    notQuite: 'No del todo.',
    tryAgain: 'Intentar de nuevo',
    true: 'Verdadero',
    false: 'Falso',
    matchHint: 'Toque un elemento a la izquierda y luego su pareja a la derecha.',
    orderHint: 'Toque los pasos en el orden correcto.',
    fillHint: 'Elija la palabra que falta.',
    actionTitle: 'La acción de hoy',
    didIt: 'Lo hice',
    proofPlaceholder: 'Una frase: ¿qué hizo? (opcional)',
    later: 'Lo haré más tarde hoy',
    reflectionTitle: 'Reflexión',
    reflectionPlaceholder: 'Termine la frase…',
    proverbTitle: 'El proverbio del día',
    finish: 'Terminar el día',
    dayComplete: '¡Día completado!',
    pathComplete: '¡Ruta completada!',
    backHome: 'Volver a mi ruta',
    share: 'Compartir en WhatsApp',
    shareText: (day: number) => `Acabo de terminar el Día ${day} de Liderar en 21 con Equip2Lead. 5 minutos al día para crecer como líder. Únase:`,
    saveProgress: 'Inicie sesión para guardar su progreso en todos sus teléfonos',
    signedIn: 'Progreso guardado en su cuenta',
    changeLang: 'Idioma',
    of: 'de',
    allDays: 'Los 21 días',
  },
};

export type Strings = (typeof STRINGS)['en'];

export function t(lang: Lang): Strings {
  return STRINGS[lang] ?? STRINGS.en;
}
