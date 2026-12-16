'use client';

import { createClient } from '@/lib/supabase/client';
import { getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/min';
import { ACTED_XP, clearPhone, loadState, streak, syncWithAccount, type LeadState } from './progress';

const FN = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/lead-auth`;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** "+237" for CM, or '' if unknown. */
export function dialCode(country: string | null | undefined) {
  try {
    return country ? `+${getCountryCallingCode(country as CountryCode)}` : '';
  } catch {
    return '';
  }
}

/** Turn what the person typed into +E.164, using their country when they left out the code. */
export function toE164(input: string, country: string | null | undefined): string | null {
  const raw = input.replace(/[^\d+]/g, '');
  if (!raw) return null;
  const p = raw.startsWith('+')
    ? parsePhoneNumberFromString(raw)
    : parsePhoneNumberFromString(raw, (country || undefined) as CountryCode | undefined);
  if (!p || !p.isPossible()) return null;
  return p.number;
}

type AuthResult = { ok: true } | { ok: false; error: string; left?: number };

async function callFn(body: Record<string, unknown>, token?: string) {
  const res = await fetch(FN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${token ?? ANON}` },
    body: JSON.stringify(body),
  });
  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {}
  return { status: res.status, data };
}

async function useToken(tokenHash: string): Promise<boolean> {
  const supabase = createClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'email' });
  return !error;
}

export async function registerWithPhone(p: { phone: string; pin: string; name: string; lang: string; country: string | null }): Promise<AuthResult> {
  try {
    const { status, data } = await callFn({ action: 'register', ...p });
    if (status === 200 && typeof data.token_hash === 'string') return (await useToken(data.token_hash)) ? { ok: true } : { ok: false, error: 'server' };
    return { ok: false, error: String(data.error ?? 'server') };
  } catch {
    return { ok: false, error: 'server' };
  }
}

export async function signInWithPhone(phone: string, pin: string): Promise<AuthResult> {
  try {
    const { status, data } = await callFn({ action: 'login', phone, pin });
    if (status === 200 && typeof data.token_hash === 'string') return (await useToken(data.token_hash)) ? { ok: true } : { ok: false, error: 'server' };
    return { ok: false, error: String(data.error ?? 'server'), left: typeof data.left === 'number' ? data.left : undefined };
  } catch {
    return { ok: false, error: 'server' };
  }
}

async function token() {
  const { data } = await createClient().auth.getSession();
  return data.session?.access_token;
}

export async function accountInfo(): Promise<{ phone: string | null; email: string | null } | null> {
  const tk = await token();
  if (!tk) return null;
  try {
    const { status, data } = await callFn({ action: 'me' }, tk);
    if (status !== 200) return { phone: null, email: null };
    return { phone: (data.phone as string) ?? null, email: (data.email as string) ?? null };
  } catch {
    return { phone: null, email: null };
  }
}

export async function setPin(pin: string, phone?: string): Promise<AuthResult> {
  const tk = await token();
  if (!tk) return { ok: false, error: 'auth' };
  const { status, data } = await callFn({ action: 'set_pin', pin, phone }, tk);
  return status === 200 ? { ok: true } : { ok: false, error: String(data.error ?? 'server') };
}

export async function setBackupEmail(email: string): Promise<AuthResult> {
  const tk = await token();
  if (!tk) return { ok: false, error: 'auth' };
  const { status, data } = await callFn({ action: 'set_email', email }, tk);
  if (status !== 200) return { ok: false, error: String(data.error ?? 'server') };
  // A sign-in link to the new address proves it is theirs and confirms it.
  await createClient().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/lead/me` },
  });
  return { ok: true };
}

export async function emailSignInLink(email: string) {
  const { error } = await createClient().auth.signInWithOtp({
    email: email.trim(),
    options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/lead/settings?newpin=1` },
  });
  return !error;
}

/** Sign out completely: save what is on this phone to the account, stop this person's reminders
 *  here, end the session and clear the phone, so the next person starts clean or logs in.
 *  Returns false, changing nothing, when the progress could not be saved (no internet). */
export async function signOut(): Promise<boolean> {
  const r = await syncWithAccount(loadState());
  if (r.signedIn && !r.saved) return false;
  const supabase = createClient();
  if (r.signedIn) {
    try {
      const reg = await navigator.serviceWorker?.getRegistration('/');
      const sub = await reg?.pushManager?.getSubscription();
      if (sub) {
        await supabase.from('lead_push_subs').delete().eq('endpoint', sub.endpoint);
        await sub.unsubscribe();
        const { data: left } = await supabase.from('lead_push_subs').select('endpoint').limit(1);
        if (left && !left.length && r.state.owner) {
          await supabase.from('lead_profiles').update({ remind_on: false }).eq('user_id', r.state.owner);
        }
      }
    } catch {
      /* reminders are optional */
    }
  }
  // This phone only: the person stays signed in on their other devices.
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
  // If the server could not be reached the session cookie can survive, so remove it here too.
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (/^sb-.*-auth-token(\.\d+)?$/.test(name)) document.cookie = `${name}=; path=/; max-age=0`;
  });
  clearPhone();
  return true;
}

// ------------------------------------------------------------ badges

export const BADGES = ['first', 'streak3', 'streak7', 'doer', 'path1', 'path2', 'path3', 'all'] as const;
export type BadgeId = (typeof BADGES)[number];

/** Longest run of consecutive calendar days with a lesson. */
function bestStreak(s: LeadState) {
  const days = Array.from(new Set(Object.values(s.done).map((r) => r.at.slice(0, 10)))).sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    const t = Date.parse(d + 'T00:00:00Z') / 86400000;
    run = prev !== null && t - prev === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return Math.max(best, streak(s));
}

export function earnedBadges(s: LeadState): Record<BadgeId, boolean> {
  const done = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i).every((d) => s.done[d]);
  const acted = Object.values(s.done).filter((r) => r.acted).length;
  const best = bestStreak(s);
  return {
    first: !!s.done[1],
    streak3: best >= 3,
    streak7: best >= 7,
    doer: acted >= 5,
    path1: done(1, 7),
    path2: done(8, 14),
    path3: done(15, 21),
    all: done(1, 21),
  };
}

export const actedCount = (s: LeadState) => Object.values(s.done).filter((r) => r.acted).length;
export const ACTED = ACTED_XP;

// ------------------------------------------------------------ push reminders

export const VAPID_PUBLIC = 'BOQcbA8Bwrjv99aH5DoimLXfh8at6mDIUjBSebEq1R-gXfbQXLrZxTCttfYadDwhtpuK8rI2boPudC_7805jSig';

function b64ToBytes(b64: string) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const s = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

export type PushSupport = 'ok' | 'ios-install' | 'unsupported';
export function pushSupport(): PushSupport {
  if (typeof window === 'undefined') return 'unsupported';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    return ios && !standalone ? 'ios-install' : 'unsupported';
  }
  return 'ok';
}

export async function registerSW() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register('/lead/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}

/** Ask permission, subscribe this device and save the reminder time. */
export async function enableReminders(hour: number): Promise<'ok' | 'denied' | 'auth' | 'error'> {
  const supabase = createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return 'auth';
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return 'denied';
  const reg = await registerSW();
  if (!reg) return 'error';
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) });
  const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  const { error: e1 } = await supabase
    .from('lead_push_subs')
    .upsert({ user_id: u.user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: 'endpoint' });
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { error: e2 } = await supabase.from('lead_profiles').update({ remind_on: true, remind_hour: hour, tz }).eq('user_id', u.user.id);
  return e1 || e2 ? 'error' : 'ok';
}

export async function disableReminders() {
  const supabase = createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  await supabase.from('lead_profiles').update({ remind_on: false }).eq('user_id', u.user.id);
  try {
    const reg = await navigator.serviceWorker.getRegistration('/');
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await supabase.from('lead_push_subs').delete().eq('endpoint', sub.endpoint);
      await sub.unsubscribe();
    }
  } catch {}
}

export async function reminderSettings(): Promise<{ on: boolean; hour: number }> {
  const supabase = createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { on: false, hour: 19 };
  const { data } = await supabase.from('lead_profiles').select('remind_on, remind_hour').eq('user_id', u.user.id).maybeSingle();
  return { on: !!data?.remind_on, hour: data?.remind_hour ?? 19 };
}
