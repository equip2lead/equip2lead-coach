import en from './content/next.en.json';
import fr from './content/next.fr.json';
import es from './content/next.es.json';
import type { Lang } from './i18n';

export type Beat = { when: string; what: string };
type Table = Record<string, Record<string, Beat[]>>;
const T: Record<Lang, Table> = { en: en as Table, fr: fr as Table, es: es as Table };

export const NEXT_LABEL: Record<Lang, string> = {
  en: 'What happened next',
  fr: 'Ce qui s’est passé ensuite',
  es: 'Lo que pasó después',
};

/** Consequence beats for a scenario choice ("right away" → "later"). */
export function whatNext(lang: Lang, day: number, scenario: number, option: string): Beat[] {
  return T[lang]?.[`${day}.${scenario}`]?.[option] ?? T.en[`${day}.${scenario}`]?.[option] ?? [];
}
