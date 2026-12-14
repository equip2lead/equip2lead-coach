'use client';

import type { Lang } from './i18n';
import { loadState } from './progress';

// Zuri's voice: short recorded lines (made in ElevenLabs) played at key moments.
// Files: /public/lead/voice/zuri_{key}_{n}_{EN|FR|ES}.mp3 (n = 1, 2, 3… for variants).
// Add the number of variants recorded for each line below as the files arrive.
export type VoiceKey =
  | 'welcome' // after choosing language/country/name
  | 'start' // a lesson opens
  | 'correct' // right answer
  | 'tryagain' // first wrong answer on a question
  | 'sayit' // before "Say it out loud"
  | 'daydone' // lesson finished
  | 'streak3'
  | 'streak7'
  | 'pathdone' // Day 7 / 14
  | 'alldone'; // Day 21

export const VOICE: Record<Lang, Partial<Record<VoiceKey, number>>> = {
  en: { welcome: 1, start: 3, correct: 4, tryagain: 3, sayit: 2, daydone: 3, streak3: 1, streak7: 1, pathdone: 1, alldone: 1 },
  fr: { welcome: 1, start: 3, correct: 4, tryagain: 3, sayit: 2, daydone: 3, streak3: 1, streak7: 1, pathdone: 1, alldone: 1 },
  es: {},
};

const BASE = '/lead/voice';
const KEY = 'e2l-zuri-voice';
let current: HTMLAudioElement | null = null;

export function voiceOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}
export function setVoiceOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
}
export function voiceReady(lang: Lang | null) {
  return !!lang && Object.keys(VOICE[lang]).length > 0;
}

/** Plays one of Zuri's lines if it exists in this language and the voice is on. Never throws. */
export function playZuri(key: VoiceKey, lang?: Lang | null) {
  try {
    if (!voiceOn()) return;
    const l = lang ?? loadState().lang;
    if (!l) return;
    const n = VOICE[l][key];
    if (!n) return;
    // Don't talk over the lesson audio.
    const busy = Array.from(document.querySelectorAll('audio')).some((a) => !a.paused);
    if (busy) return;
    const pick = 1 + Math.floor(Math.random() * n);
    current?.pause();
    current = new Audio(`${BASE}/zuri_${key}_${pick}_${l.toUpperCase()}.mp3`);
    current.volume = 0.9;
    current.play().catch(() => {});
  } catch {}
}

/** Zuri's longer spoken hello (landing page), by language. */
export const ZURI_HELLO: Partial<Record<Lang, string>> = { en: `${BASE}/zuri_hello_EN.mp3`, fr: `${BASE}/zuri_hello_FR.mp3` };
