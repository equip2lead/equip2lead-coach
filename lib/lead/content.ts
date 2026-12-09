import type { Lang } from './i18n';

export type ScenarioOption = { key: string; text: string; feedback: string; correct: boolean };
export type Scenario = { title: string; prompt: string; options: ScenarioOption[] };

export type Quiz =
  | { type: 'truefalse'; prompt: string; statement: string; answer: boolean; explain: string }
  | { type: 'fill'; prompt: string; statement: string; answer: string }
  | { type: 'order'; prompt: string; steps: string[] }
  | { type: 'choice'; prompt: string; question: string; options: { key: string; text: string; correct: boolean }[] }
  | { type: 'match'; prompt: string; pairs: [string, string][] };

export type Lesson = {
  day: number;
  title: string;
  insight: string[];
  example: string;
  closing: string;
  scenarios: Scenario[];
  quiz: Quiz[];
  action: string;
  reflection: string;
  proverb: string;
  badge: string[];
};

export const TOTAL_DAYS = 21;

export function pathOf(day: number) {
  return Math.ceil(day / 7); // 1, 2 or 3
}

// Each path and language is its own file so a phone only downloads what it reads.
const loaders: Record<string, () => Promise<{ default: Lesson[] }>> = {
  'p1.en': () => import('./content/p1.en.json') as any,
  'p1.fr': () => import('./content/p1.fr.json') as any,
  'p1.es': () => import('./content/p1.es.json') as any,
  'p2.en': () => import('./content/p2.en.json') as any,
  'p2.fr': () => import('./content/p2.fr.json') as any,
  'p2.es': () => import('./content/p2.es.json') as any,
  'p3.en': () => import('./content/p3.en.json') as any,
  'p3.fr': () => import('./content/p3.fr.json') as any,
  'p3.es': () => import('./content/p3.es.json') as any,
};

export async function loadPath(path: number, lang: Lang): Promise<Lesson[]> {
  const mod = await loaders[`p${path}.${lang}`]();
  return mod.default;
}

export async function loadLesson(day: number, lang: Lang): Promise<Lesson | undefined> {
  const lessons = await loadPath(pathOf(day), lang);
  return lessons.find((l) => l.day === day);
}

/** Every fill-in answer in a path, used as wrong choices for the word bank. */
export function fillAnswers(lessons: Lesson[]): string[] {
  const out: string[] = [];
  for (const l of lessons) for (const q of l.quiz) if (q.type === 'fill') out.push(q.answer);
  return out;
}
