'use client';

import { track as vercelTrack } from '@vercel/analytics';
import { createClient } from '@/lib/supabase/client';
import type { Lang } from './i18n';

// Anonymous learning funnel: a random id per phone, no names, no numbers.
// Used only to count how many people start and finish each day.

type Kind = 'land' | 'onboard' | 'day_start' | 'day_done' | 'signup' | 'install';
const DEVICE_KEY = 'e2l-device';
const SENT_KEY = 'e2l-sent';

function device(): string | null {
  try {
    let d = localStorage.getItem(DEVICE_KEY);
    if (!d) {
      d = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).slice(0, 64);
      localStorage.setItem(DEVICE_KEY, d);
    }
    return d;
  } catch {
    return null;
  }
}

/** Sends an event once per phone (per kind + day), unless `repeat` is set. */
export function trackEvent(kind: Kind, opts: { day?: number; lang?: Lang | null; country?: string | null; repeat?: boolean } = {}) {
  try {
    const id = device();
    if (!id) return;
    const key = `${kind}:${opts.day ?? ''}`;
    const sent: string[] = JSON.parse(localStorage.getItem(SENT_KEY) || '[]');
    if (!opts.repeat && sent.includes(key)) return;
    if (!opts.repeat) localStorage.setItem(SENT_KEY, JSON.stringify([...sent, key].slice(-200)));
    createClient()
      .from('lead_events')
      .insert({
        device: id,
        kind,
        day: opts.day ?? null,
        lang: opts.lang ?? null,
        country: opts.country ? opts.country.slice(0, 2).toUpperCase() : null,
      })
      .then(() => {}, () => {});
    try {
      vercelTrack(kind, opts.day ? { day: opts.day } : undefined);
    } catch {}
  } catch {}
}
