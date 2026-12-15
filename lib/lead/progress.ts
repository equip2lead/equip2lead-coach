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
};

const KEY = 'e2l-lead-v1';
const EMPTY: LeadState = { lang: null, country: null, name: '', done: {} };

// Browser storage can be missing (private mode) or full; the app still works without it.
export function loadState(): LeadState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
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

/** If the person is signed in, copy local progress up and account progress down. */
export async function syncWithAccount(s: LeadState): Promise<{ state: LeadState; signedIn: boolean }> {
  try {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return { state: s, signedIn: false };

    if (s.lang) {
      await supabase.from('lead_profiles').upsert({
        user_id: user.id,
        lang: s.lang,
        country: s.country,
        display_name: s.name || null,
        updated_at: new Date().toISOString(),
      });
    }

    const rows = Object.entries(s.done).map(([day, r]) => ({
      user_id: user.id,
      day: Number(day),
      completed_at: r.at,
      xp: r.xp,
      action_note: r.note || null,
      reflection: r.reflection || null,
      acted_at: r.acted || null,
    }));
    if (rows.length) {
      await supabase.from('lead_progress').upsert(rows, { onConflict: 'user_id,day', ignoreDuplicates: true });
    }

    const { data: remote } = await supabase
      .from('lead_progress')
      .select('day, completed_at, xp, action_note, reflection, acted_at')
      .eq('user_id', user.id);
    const merged: LeadState = { ...s, done: { ...s.done } };
    for (const r of remote ?? []) {
      if (!merged.done[r.day]) {
        merged.done[r.day] = {
          at: r.completed_at,
          xp: r.xp,
          note: r.action_note ?? undefined,
          reflection: r.reflection ?? undefined,
          acted: r.acted_at ?? undefined,
        };
      } else if (r.acted_at && !merged.done[r.day].acted) {
        merged.done[r.day] = { ...merged.done[r.day], acted: r.acted_at };
      }
    }
    saveState(merged);
    return { state: merged, signedIn: true };
  } catch {
    return { state: s, signedIn: false };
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
