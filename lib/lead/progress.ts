'use client';

import { createClient } from '@/lib/supabase/client';
import type { Lang } from './i18n';
import { TOTAL_DAYS } from './content';

export type DayRecord = { at: string; xp: number; note?: string; reflection?: string };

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
  return Object.values(s.done).reduce((n, r) => n + (r.xp || 0), 0);
}

/** Days in a row with at least one lesson, counting back from today (or yesterday). */
export function streak(s: LeadState, now = new Date()) {
  const dates = new Set(Object.values(s.done).map((r) => localDate(new Date(r.at))));
  const d = new Date(now);
  if (!dates.has(localDate(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (dates.has(localDate(d))) {
    n++;
    d.setDate(d.getDate() - 1);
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
  return localDate(new Date(prev.at)) < localDate(now) ? 'open' : 'tomorrow';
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
    }));
    if (rows.length) {
      await supabase.from('lead_progress').upsert(rows, { onConflict: 'user_id,day', ignoreDuplicates: true });
    }

    const { data: remote } = await supabase
      .from('lead_progress')
      .select('day, completed_at, xp, action_note, reflection')
      .eq('user_id', user.id);
    const merged: LeadState = { ...s, done: { ...s.done } };
    for (const r of remote ?? []) {
      if (!merged.done[r.day]) {
        merged.done[r.day] = { at: r.completed_at, xp: r.xp, note: r.action_note ?? undefined, reflection: r.reflection ?? undefined };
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
      },
      { onConflict: 'user_id,day' }
    );
  } catch {
    /* offline: it syncs next time the app opens */
  }
}
