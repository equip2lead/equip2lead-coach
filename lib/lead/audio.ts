import type { Lang } from './i18n';

// Which recordings exist. Add a day here when its file is uploaded.
// File name pattern: E2L_P{path}_D{day}_{EN|FR|ES}.mp3
const AVAILABLE: Record<Lang, number[]> = {
  en: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  fr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  es: [],
};

// For now the files are served from /public/lead/audio on Vercel.
// Later, set NEXT_PUBLIC_LEAD_AUDIO_BASE to the Cloudflare R2 public URL
// (no download charges there) and upload the same file names.
const BASE = process.env.NEXT_PUBLIC_LEAD_AUDIO_BASE || '/lead/audio';

export function audioSrc(day: number, lang: Lang): string | null {
  if (!AVAILABLE[lang]?.includes(day)) return null;
  const path = Math.ceil(day / 7);
  return `${BASE}/E2L_P${path}_D${day}_${lang.toUpperCase()}.mp3`;
}
