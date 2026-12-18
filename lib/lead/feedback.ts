'use client';

import { createClient } from '@/lib/supabase/client';
import type { Lang } from './i18n';

// Questions and feedback from learners. Anyone can send (Day-1 guests too); signed-in
// people see their own messages and the answers in the app. Denis answers in the admin area.

export type FbKind = 'question' | 'feedback' | 'up' | 'down';
export type FbRow = { id: string; kind: FbKind; day: number | null; message: string | null; reply: string | null; reply_by: 'zuri' | 'team' | null; replied_at: string | null; created_at: string };

const SEEN_KEY = 'e2l-fb-seen';
const FN = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/lead-feedback`;

function device(): string | null {
  try {
    return localStorage.getItem('e2l-device');
  } catch {
    return null;
  }
}

/** Sends the message. For a question, waits for Zuri (a few seconds): `answer` is her reply, or null
 *  when the lessons don't cover it and the team will answer. */
export async function sendFeedback(p: { kind: FbKind; message?: string; day?: number | null; lang: Lang }): Promise<{ status: 'ok' | 'error'; answer: string | null }> {
  const sb = createClient();
  const { data } = await sb.auth.getSession().catch(() => ({ data: { session: null } }));
  const id = crypto.randomUUID();
  const { error } = await sb.from('lead_feedback').insert({
    id,
    user_id: data.session?.user.id ?? null,
    device: device(),
    day: p.day ?? null,
    lang: p.lang,
    kind: p.kind,
    message: p.message?.trim().slice(0, 2000) || null,
  });
  if (error) return { status: 'error', answer: null };
  const call = fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'new', id }) });
  if (p.kind !== 'question') {
    call.catch(() => {});
    return { status: 'ok', answer: null };
  }
  try {
    const res = await Promise.race([call, new Promise<null>((r) => setTimeout(() => r(null), 30000))]);
    const j = res && res.ok ? await res.json() : null;
    return { status: 'ok', answer: j?.answer ?? null };
  } catch {
    return { status: 'ok', answer: null };
  }
}

export async function myFeedback(): Promise<FbRow[] | null> {
  const sb = createClient();
  const { data: s } = await sb.auth.getSession();
  if (!s.session) return null;
  const { data, error } = await sb
    .from('lead_feedback')
    .select('id, kind, day, message, reply, reply_by, replied_at, created_at')
    .in('kind', ['question', 'feedback'])
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return [];
  return (data ?? []) as FbRow[];
}

/** answers newer than the last time the person opened "My questions" */
export function unseenAnswers(rows: FbRow[]): number {
  let seen = 0;
  try {
    seen = Number(localStorage.getItem(SEEN_KEY) || 0);
  } catch {}
  return rows.filter((r) => r.replied_at && new Date(r.replied_at).getTime() > seen).length;
}

export function markAnswersSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch {}
}
