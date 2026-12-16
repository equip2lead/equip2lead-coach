'use client';

import { createClient } from '@/lib/supabase/client';
import type { Lang } from './i18n';
import { TOTAL_DAYS } from './content';

export type DayRecord = {
  at: string;
  xp: number;
  note?: string;
  reflection?: string;
  /** When they told Zuri, the next day, that they did the action. */
  acted?: string;
  /** Local date they answered "not yet", so we ask again another day. */
  nudged?: string;
};

export const ACTED_XP = 20;

export type LeadState = {
  lang: Lang | null;
  country: string | null;
  name: string;
  done: Record<number, DayRecord>;
  /** The account this phone's progress belongs to (set once signed in). */
  owner?: string;
};

const KEY = 'e2l-lead-v1';
const EMPTY: LeadState = { lang: null, country: null, name: '', done: {} };

// Browser storage can be missing (private mode) or full; the app still works without it.
export function loadState(): LeadState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const s: LeadState = { ...EMPTY, ...JSON.parse(raw) };
    // The old "sign out" left a language with nobody behind it: treat that phone as new.
    return !s.owner && !s.country && !s.name && !Object.keys(s.done).length ? EMPTY : s;
  } catch {
    return EMPTY;
  }
}

export function saveState(s: LeadState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/** Local calendar date, e.g. 2026-12-09, so "today" follows the person's own clock. */
export function localDate(d: Date = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function totalXp(s: LeadState) {
  return Object.values(s.done).reduce((n, r) => n + (r.xp || 0) + (r.acted ? ACTED_XP : 0), 0);
}

/**
 * Days in a row with at least one lesson, counting back from today (or yesterday).
 * Streak repair: one missed day per 7 days is forgiven, so a single busy day doesn't break it.
 * Two missed days in a row always end the streak.
 */
export function streak(s: LeadState, now = new Date()) {
  const dates = new Set(Object.values(s.done).map((r) => localDate(new Date(r.at))));
  const d = new Date(now);
  if (!dates.has(localDate(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  let step = 0;
  let lastFreeze = -Infinity;
  for (;;) {
    if (dates.has(localDate(d))) {
      n++;
    } else {
      const before = new Date(d);
      before.setDate(before.getDate() - 1);
      if (step - lastFreeze >= 7 && dates.has(localDate(before))) lastFreeze = step;
      else break;
    }
    d.setDate(d.getDate() - 1);
    step++;
    if (step > 400) break;
  }
  return n;
}

export type DayStatus = 'done' | 'open' | 'tomorrow' | 'locked';

/**
 * One new lesson per day: the next day opens once the previous one was finished
 * on an earlier date. `preview` opens everything (for reviewers).
 */
export function dayStatus(s: LeadState, day: number, preview = false, now = new Date()): DayStatus {
  if (s.done[day]) return 'done';
  if (preview || day === 1) return 'open';
  const prev = s.done[day - 1];
  if (!prev) return 'locked';
  const today = localDate(now);
  if (localDate(new Date(prev.at)) < today) return 'open';
  // Bonus lesson: a second new lesson the same day, only once the person has done today's action.
  const doneToday = Object.values(s.done).filter((r) => localDate(new Date(r.at)) === today).length;
  if (doneToday < MAX_PER_DAY && prev.acted && localDate(new Date(prev.acted)) === today) return 'open';
  return 'tomorrow';
}

/** At most this many new lessons per day (the second needs today's action done). */
export const MAX_PER_DAY = 2;

/** Today's finished lesson whose action has not been marked done yet (it can unlock a bonus lesson). */
export function bonusDay(s: LeadState, now = new Date()): number | null {
  const today = localDate(now);
  const todays = Object.entries(s.done).filter(([, r]) => localDate(new Date(r.at)) === today);
  if (todays.length >= MAX_PER_DAY) return null;
  const last = todays.map(([d]) => Number(d)).sort((a, b) => b - a)[0];
  if (!last || last >= TOTAL_DAYS || s.done[last].acted) return null;
  return last;
}

/** How far the baobab has grown: 0 seed, 1 sprout, 2 sapling, 3 young tree, 4 baobab. */
export function baobabStage(s: LeadState) {
  const n = Object.keys(s.done).length;
  if (n === 0) return 0;
  if (n <= 3) return 1;
  if (n <= 7) return 2;
  if (n <= 14) return 3;
  return 4;
}

/** The last finished day, on an earlier date, whose action we have not asked about yet today. */
export function checkInDay(s: LeadState, now = new Date()): number | null {
  const today = localDate(now);
  const days = Object.keys(s.done).map(Number).sort((a, b) => b - a);
  for (const d of days) {
    const r = s.done[d];
    if (localDate(new Date(r.at)) >= today) continue;
    if (r.acted || r.nudged === today) return null;
    return d;
  }
  return null;
}

export function currentDay(s: LeadState) {
  for (let d = 1; d <= TOTAL_DAYS; d++) if (!s.done[d]) return d;
  return TOTAL_DAYS;
}

// ------------------------------------------------------------ account sync

// Goes up each time this phone is cleared, so a sync that was already running
// cannot write the previous person's progress back.
let generation = 0;

/** Forget the person on this phone: name, country, progress. Only the language choice is kept. */
export function clearPhone() {
  generation++;
  try {
    const { lang } = loadState();
    localStorage.removeItem(KEY);
    localStorage.removeItem('e2l-join');
    if (lang) localStorage.setItem('e2l-landing-lang', lang);
    sessionStorage.removeItem('e2l-preview');
  } catch {
    /* ignore */
  }
}

export type SyncResult = { state: LeadState; signedIn: boolean; /** Everything on this phone is safely in the account. */ saved: boolean };

/** If the person is signed in, copy local progress up and account progress down. */
export async function syncWithAccount(local: LeadState): Promise<SyncResult> {
  const started = generation;
  let signedIn = false;
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) {
      // No internet is not the same as signed out: keep treating them as signed in.
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const { data: kept } = await supabase.auth.getSession();
        signedIn = !!kept.session;
      }
      return { state: local, signedIn, saved: false };
    }
    signedIn = true;

    // Progress left on this phone by another account must never end up in this one.
    const s: LeadState = local.owner && local.owner !== user.id ? { ...EMPTY, lang: local.lang } : local;

    const [prof, prog] = await Promise.all([
      supabase.from('lead_profiles').select('display_name, country, lang').eq('user_id', user.id).maybeSingle(),
      supabase.from('lead_progress').select('day, completed_at, xp, action_note, reflection, acted_at').eq('user_id', user.id),
    ]);
    if (prof.error || prog.error) return { state: local, signedIn, saved: false };

    // Just signed in on this phone: the account's details win. Later on, changes made here win.
    const mine = s.owner === user.id;
    const p = prof.data;
    const pick = <T,>(here: T | null | undefined, account: T | null | undefined) => (mine ? here || account : account || here) || null;
    const merged: LeadState = {
      ...s,
      owner: user.id,
      name: pick(s.name, p?.display_name) ?? '',
      country: pick(s.country, p?.country),
      lang: pick(s.lang, p?.lang as Lang | null),
      done: { ...s.done },
    };

    const remote = new Map((prog.data ?? []).map((r) => [r.day as number, r]));
    const rows = Object.entries(s.done)
      .filter(([day, r]) => !remote.has(Number(day)) || (r.acted && !remote.get(Number(day))!.acted_at))
      .map(([day, r]) => ({
        user_id: user.id,
        day: Number(day),
        completed_at: r.at,
        xp: r.xp,
        action_note: r.note || remote.get(Number(day))?.action_note || null,
        reflection: r.reflection || remote.get(Number(day))?.reflection || null,
        acted_at: r.acted || null,
      }));
    let saved = true;
    if (rows.length) {
      const { error } = await supabase.from('lead_progress').upsert(rows, { onConflict: 'user_id,day' });
      if (error) saved = false;
    }
    if (merged.lang) {
      const { error } = await supabase.from('lead_profiles').upsert({
        user_id: user.id,
        lang: merged.lang,
        country: merged.country,
        display_name: merged.name || null,
        updated_at: new Date().toISOString(),
      });
      if (error) saved = false;
    }

    remote.forEach((r, day) => {
      if (!merged.done[day]) {
        merged.done[day] = {
          at: r.completed_at,
          xp: r.xp,
          note: r.action_note ?? undefined,
          reflection: r.reflection ?? undefined,
          acted: r.acted_at ?? undefined,
        };
      } else if (r.acted_at && !merged.done[day].acted) {
        merged.done[day] = { ...merged.done[day], acted: r.acted_at };
      }
    });
    if (started !== generation) return { state: EMPTY, signedIn: false, saved };
    saveState(merged);
    return { state: merged, signedIn, saved };
  } catch {
    return { state: local, signedIn, saved: false };
  }
}

export async function saveDayToAccount(day: number, r: DayRecord) {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from('lead_progress').upsert(
      {
        user_id: data.user.id,
        day,
        completed_at: r.at,
        xp: r.xp,
        action_note: r.note || null,
        reflection: r.reflection || null,
        acted_at: r.acted || null,
      },
      { onConflict: 'user_id,day' }
    );
  } catch {
    /* offline: it syncs next time the app opens */
  }
}
