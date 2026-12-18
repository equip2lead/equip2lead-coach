'use client';

// "Want a reminder tomorrow?" — shown to signed-in people whose daily reminder is off.
// One tap asks for notification permission and saves the time. "Not now" hides it for 3 days.
import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { art } from '@/lib/lead/art';
import { enableReminders, reminderSettings } from '@/lib/lead/account';

const SNOOZE_KEY = 'e2l-remind-snooze';
const HOURS = [6, 7, 8, 12, 17, 18, 19, 20, 21];

function snoozed() {
  try {
    const until = Number(localStorage.getItem(SNOOZE_KEY) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

function supported() {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
}

export default function RemindCard({ lang, className = '' }: { lang: Lang; className?: string }) {
  const s = ta(lang);
  const [show, setShow] = useState(false);
  const [hour, setHour] = useState(19);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null);

  useEffect(() => {
    if (!supported() || snoozed()) return;
    if (Notification.permission === 'denied') return;
    reminderSettings()
      .then((r) => {
        if (!r.on) {
          setHour(r.hour || 19);
          setShow(true);
        }
      })
      .catch(() => {});
  }, []);

  if (!show) return null;

  const turnOn = async () => {
    setBusy(true);
    setMsg(null);
    const r = await enableReminders(hour).catch(() => 'error' as const);
    setBusy(false);
    if (r === 'ok') {
      setMsg({ t: s.remindSaved, ok: true });
      setTimeout(() => setShow(false), 2200);
    } else setMsg({ t: r === 'denied' ? s.remindBlocked : r === 'auth' ? s.remindNeedsSignIn : s.serverError });
  };

  const later = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + 3 * 24 * 3600 * 1000));
    } catch {}
    setShow(false);
  };

  return (
    <div className={`rounded-3xl border-2 border-[#FFE1C7] bg-[#FFF7EF] p-4 text-left ${className}`}>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art.zuri()} alt="" className="h-14 w-[60px] shrink-0 object-contain" />
        <div>
          <p className="text-[17px] font-black leading-tight">🔔 {s.remindAsk}</p>
          <p className="mt-1 text-[14px] font-semibold leading-snug text-[#6B5A4E]">{s.remindAskBody}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <label className="text-[14px] font-extrabold text-[#6B5A4E]" htmlFor="remind-hour">
          {s.remindMeAt}
        </label>
        <select
          id="remind-hour"
          value={hour}
          onChange={(e) => setHour(Number(e.target.value))}
          className="min-h-[44px] rounded-xl border-2 border-[#EFE6DD] bg-white px-3 font-extrabold"
        >
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {String(h).padStart(2, '0')}:00
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={turnOn}
        className="mt-3 block w-full rounded-2xl px-5 py-3.5 font-extrabold text-white disabled:opacity-60"
        style={{ background: '#F76707', boxShadow: '0 4px 0 #C2540A' }}
      >
        {busy ? '…' : s.remindOn}
      </button>
      {msg && <p className={`mt-2 text-sm font-extrabold ${msg.ok ? 'text-[#0B7A5E]' : 'text-[#B42318]'}`}>{msg.t}</p>}
      <button type="button" onClick={later} className="mt-2 w-full py-1 text-[14px] font-extrabold text-[#8A7B70]">
        {s.notNow}
      </button>
    </div>
  );
}
