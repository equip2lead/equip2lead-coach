import type { Lang } from './i18n';
import { createClient } from '@/lib/supabase/client';

// Leaders video library. Videos are YouTube links only (no uploads):
// YouTube streams them for free and lowers quality on slow mobile data.

export const TOPICS = ['vision', 'character', 'self', 'communication', 'team', 'service', 'courage', 'mentoring', 'legacy'] as const;
export type Topic = (typeof TOPICS)[number];

export const FOUNDER = 'Denis Ekobena'; // videos whose speaker contains this get their own row

export type Video = {
  id: string;
  youtube_id: string;
  title: string;
  title_fr: string | null;
  title_es: string | null;
  speaker: string;
  topic: Topic;
  video_lang: Lang;
  minutes: number | null;
  takeaway: string | null;
  takeaway_fr: string | null;
  takeaway_es: string | null;
  day: number | null;
  featured: boolean;
  published: boolean;
  sort: number;
};

const TOPIC_NAMES: Record<Lang, Record<Topic, string>> = {
  en: {
    vision: 'Vision', character: 'Character', self: 'Leading yourself', communication: 'Communication',
    team: 'Teams', service: 'Serving', courage: 'Courage', mentoring: 'Mentoring', legacy: 'Legacy',
  },
  fr: {
    vision: 'Vision', character: 'Caractère', self: 'Se diriger soi-même', communication: 'Communication',
    team: 'Équipes', service: 'Servir', courage: 'Courage', mentoring: 'Mentorat', legacy: 'Héritage',
  },
  es: {
    vision: 'Visión', character: 'Carácter', self: 'Liderarte a ti mismo', communication: 'Comunicación',
    team: 'Equipos', service: 'Servir', courage: 'Valentía', mentoring: 'Mentoría', legacy: 'Legado',
  },
};
export const topicName = (lang: Lang, t: Topic) => TOPIC_NAMES[lang][t];

const S = {
  en: {
    tab: 'Leaders',
    title: 'Learn from leaders',
    sub: 'Short teachings by great leaders, by subject.',
    all: 'All',
    founder: 'Dr. Denis Ekobena',
    featured: 'Start here',
    empty: 'New teachings are on the way. Come back soon.',
    emptyTopic: 'No video on this subject yet.',
    min: 'min',
    inLang: { en: 'In English', fr: 'In French', es: 'In Spanish' },
    takeaway: 'What to take away',
    watchMore: 'Watch more on this',
    close: 'Close',
    dataNote: 'Videos use mobile data. Wi-Fi is best.',
  },
  fr: {
    tab: 'Leaders',
    title: 'Apprenez des leaders',
    sub: 'De courts enseignements de grands leaders, par thème.',
    all: 'Tout',
    founder: 'Dr Denis Ekobena',
    featured: 'Commencez ici',
    empty: 'De nouveaux enseignements arrivent bientôt. Revenez vite.',
    emptyTopic: 'Pas encore de vidéo sur ce thème.',
    min: 'min',
    inLang: { en: 'En anglais', fr: 'En français', es: 'En espagnol' },
    takeaway: 'À retenir',
    watchMore: 'Pour aller plus loin',
    close: 'Fermer',
    dataNote: 'Les vidéos utilisent vos données mobiles. Le Wi-Fi est préférable.',
  },
  es: {
    tab: 'Líderes',
    title: 'Aprende de los líderes',
    sub: 'Enseñanzas cortas de grandes líderes, por tema.',
    all: 'Todo',
    founder: 'Dr. Denis Ekobena',
    featured: 'Empieza aquí',
    empty: 'Pronto llegan nuevas enseñanzas. Vuelve pronto.',
    emptyTopic: 'Aún no hay vídeos sobre este tema.',
    min: 'min',
    inLang: { en: 'En inglés', fr: 'En francés', es: 'En español' },
    takeaway: 'Para recordar',
    watchMore: 'Ver más sobre esto',
    close: 'Cerrar',
    dataNote: 'Los vídeos usan datos móviles. Mejor con Wi-Fi.',
  },
};
export const tv = (lang: Lang) => S[lang];

export function videoTitle(v: Video, lang: Lang) {
  return (lang === 'fr' && v.title_fr) || (lang === 'es' && v.title_es) || v.title;
}
export function videoTakeaway(v: Video, lang: Lang) {
  return (lang === 'fr' && v.takeaway_fr) || (lang === 'es' && v.takeaway_es) || v.takeaway;
}

export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
// When the video is in another language, ask YouTube to show subtitles (if the video has them).
export const embedSrc = (id: string, lang: Lang, subtitles: boolean) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1&hl=${lang}${subtitles ? `&cc_load_policy=1&cc_lang_pref=${lang}` : ''}`;

// Accepts a full YouTube link (watch, youtu.be, shorts, embed, live) or a bare 11-character id.
export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s.startsWith('http') ? s : `https://${s}`);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1, 12);
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      id = u.searchParams.get('v') || u.pathname.match(/\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/)?.[1] || null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export async function listVideos(): Promise<Video[]> {
  const { data, error } = await createClient()
    .from('lead_videos')
    .select('*')
    .eq('published', true)
    .order('featured', { ascending: false })
    .order('sort')
    .order('created_at', { ascending: false });
  if (error) return [];
  return (data || []) as Video[];
}

/** The video for a lesson: in the person's own language, or the English one if there is none. */
export async function videoForDay(day: number, lang: Lang): Promise<Video | null> {
  const { data } = await createClient()
    .from('lead_videos')
    .select('*')
    .eq('published', true)
    .eq('day', day)
    .order('sort');
  const list = (data || []) as Video[];
  return list.find((v) => v.video_lang === lang) ?? list.find((v) => v.video_lang === 'en') ?? null;
}
