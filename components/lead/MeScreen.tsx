'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PhoneInput, PinBoxes } from '@/components/lead/AccountInputs';
import {
  accountInfo,
  actedCount,
  BADGES,
  disableReminders,
  earnedBadges,
  enableReminders,
  pushSupport,
  reminderSettings,
  setBackupEmail,
  setPin,
  signOut,
  toE164,
  type BadgeId,
} from '@/lib/lead/account';
import { art } from '@/lib/lead/art';
import { createClient } from '@/lib/supabase/client';
import { setVoiceOn, voiceOn, voiceReady } from '@/lib/lead/voice';
import { streakLabel, flag, LANGS, SOON, t as tBase, type Lang } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { baobabStage, loadState, clearPhone, saveState, streak, syncWithAccount, totalXp, type LeadState } from '@/lib/lead/progress';

const ORANGE = '#F76707';
const BADGE_COLOR: Record<BadgeId, string> = {
  first: '#F76707',
  streak3: '#FA5252',
  streak7: '#E8590C',
  doer: '#12B886',
  path1: '#F76707',
  path2: '#12B886',
  path3: '#7048E8',
  all: '#C9A227',
};

function BadgeIcon({ id, on }: { id: BadgeId; on: boolean }) {
  const fill = on ? '#FFFFFF' : '#BDB3A8';
  const glyph: Record<BadgeId, JSX.Element> = {
    first: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill={fill} />,
    streak3: <path d="M12 3c3 3.6 5 6.2 4.2 9.6C15.6 15.9 13.9 18 12 18s-3.6-2.1-4.2-5.4C7.4 10.8 8.6 9.6 9.4 8.6c.2 1.8 1 2.4 1.5 2.1C10.6 8.4 11 5.6 12 3z" fill={fill} />,
    streak7: <path d="M12 2.5c3.5 4 5.6 7 4.7 10.9C16 16.8 14.2 19.5 12 19.5S8 16.8 7.3 13.4C6.8 10.9 8.2 9.4 9.1 8.3c.3 2.1 1.1 2.7 1.7 2.4C10.4 8 11 5.2 12 2.5z" fill={fill} />,
    doer: <path d="M5 12.5l4.5 4.5L19 7.5" stroke={fill} strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
    path1: <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="900" fill={fill} fontFamily="Nunito, sans-serif">1</text>,
    path2: <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="900" fill={fill} fontFamily="Nunito, sans-serif">2</text>,
    path3: <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="900" fill={fill} fontFamily="Nunito, sans-serif">3</text>,
    all: <path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3z" fill={fill} />,
  };
  return (
    <span
      className="flex h-16 w-16 items-center justify-center rounded-full"
      style={{ background: on ? BADGE_COLOR[id] : '#F1ECE6', boxShadow: `0 4px 0 ${on ? 'rgba(0,0,0,0.18)' : '#DDD5CC'}` }}
    >
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden>
        {glyph[id]}
      </svg>
    </span>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border-2 border-[#EFE6DD] bg-white p-5 ${className}`} style={{ boxShadow: '0 4px 0 #EFE6DD' }}>
      {children}
    </section>
  );
}

function Btn({ children, onClick, ghost, disabled }: { children: React.ReactNode; onClick?: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl px-4 py-3 text-[15px] font-black uppercase tracking-wider disabled:opacity-60"
      style={ghost ? { border: '2px solid #EFE6DD', color: ORANGE, boxShadow: '0 3px 0 #EFE6DD' } : { background: ORANGE, color: '#fff', boxShadow: '0 4px 0 #C2540A' }}
    >
      {children}
    </button>
  );
}

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };

export default function MeScreen({ mode }: { mode: 'me' | 'settings' }) {
  const [state, setState] = useState<LeadState | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [voice, setVoice] = useState(true);
  useEffect(() => setVoice(voiceOn()), []);
  const [info, setInfo] = useState<{ phone: string | null; email: string | null } | null>(null);
  const [remind, setRemind] = useState<{ on: boolean; hour: number }>({ on: false, hour: 19 });
  const [remindMsg, setRemindMsg] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [emailMsg, setEmailMsg] = useState<{ t: string; ok?: boolean } | null>(null);
  const [pinOpen, setPinOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<string | null>(null);
  const [pinMsg, setPinMsg] = useState<{ t: string; ok?: boolean } | null>(null);
  const [install, setInstall] = useState<BIP | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [outMsg, setOutMsg] = useState<string | null>(null);
  const [askClear, setAskClear] = useState(false);

  useEffect(() => {
    const s = loadState();
    if (!s.lang) {
      window.location.replace('/lead');
      return;
    }
    setState(s);
    if (new URLSearchParams(window.location.search).get('newpin') === '1') setPinOpen(true);
    syncWithAccount(s).then(async ({ state: merged, signedIn }) => {
      setSignedIn(signedIn);
      if (signedIn) createClient().rpc('is_admin').then(({ data }) => setIsAdmin(!!data), () => {});
      if (signedIn) {
        setState(merged);
        setInfo(await accountInfo());
        setRemind(await reminderSettings());
      }
    });
    setStandalone(window.matchMedia?.('(display-mode: standalone)').matches);
    const onBip = (e: Event) => {
      e.preventDefault();
      setInstall(e as BIP);
    };
    window.addEventListener('beforeinstallprompt', onBip);
    return () => window.removeEventListener('beforeinstallprompt', onBip);
  }, []);

  if (!state || !state.lang) return null;
  const s = ta(state.lang);
  const earned = earnedBadges(state);
  const daysDone = Object.keys(state.done).length;
  const support = pushSupport();

  const setLang = (lang: Lang) => {
    const next = { ...state, lang };
    saveState(next);
    setState(next);
    syncWithAccount(next);
  };

  const toggleRemind = async (on: boolean, hour = remind.hour) => {
    setRemindMsg(null);
    if (!on) {
      await disableReminders();
      setRemind({ on: false, hour });
      return;
    }
    if (!signedIn) return setRemindMsg(s.remindNeedsSignIn);
    setBusy(true);
    const r = await enableReminders(hour);
    setBusy(false);
    if (r === 'ok') {
      setRemind({ on: true, hour });
      setRemindMsg(s.remindSaved);
    } else setRemindMsg(r === 'denied' ? s.remindBlocked : r === 'auth' ? s.remindNeedsSignIn : s.serverError);
  };

  const saveEmail = async () => {
    setBusy(true);
    const r = await setBackupEmail(email);
    setBusy(false);
    if (r.ok) {
      setEmailMsg({ t: s.emailSaved, ok: true });
      setInfo((i) => ({ phone: i?.phone ?? null, email }));
    } else setEmailMsg({ t: r.error === 'exists' ? s.emailTaken : s.serverError });
  };

  const savePin = async () => {
    if (!/^\d{4}$/.test(newPin)) return setPinMsg({ t: s.badPin });
    let e164: string | undefined;
    if (!info?.phone) {
      const p = toE164(newPhone, phoneCountry ?? state.country);
      if (!p) return setPinMsg({ t: s.badPhone });
      e164 = p;
    }
    setBusy(true);
    const r = await setPin(newPin, e164);
    setBusy(false);
    if (r.ok) {
      setPinMsg({ t: s.pinSaved, ok: true });
      setNewPin('');
      if (e164) setInfo((i) => ({ email: i?.email ?? null, phone: e164! }));
    } else setPinMsg({ t: r.error === 'exists' ? s.exists : s.serverError });
  };

  return (
    <main className="space-y-5 px-5 pb-6 pt-6">
      {mode === 'settings' && (
        <>
          <Link href="/lead/me" className="inline-flex min-h-[44px] items-center gap-1 font-extrabold text-[#8A7B70]">
            <span aria-hidden className="text-xl">‹</span> {s.me}
          </Link>
          <h1 className="text-3xl font-black">{s.settings}</h1>
        </>
      )}
      {mode === 'me' && (
      <>
      {/* Profile */}
      <header className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={baobabStage(state) === 0 ? art.zuri() : art.baobab(baobabStage(state))}
          alt=""
          className="h-20 w-20 rounded-full bg-[#FFF4E6] object-contain p-1"
        />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-black">{state.name || s.me}</h1>
          <p className="text-[15px] font-bold text-[#8A7B70]">
            {state.country ? flag(state.country) : ''} {LANGS.find((l) => l.code === state.lang)?.label}
          </p>
        </div>
        <Link
          href="/lead/settings"
          aria-label={s.settings}
          title={s.settings}
          className="ml-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#EFE6DD] text-[#8A7B70] active:bg-[#F4EEE8]"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="3.2" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </svg>
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-3">
        {[
          ['🔥', streak(state), '#F76707', streakLabel(state.lang, streak(state))],
          ['⭐', totalXp(state), '#C9A227', tBase(state.lang).xp],
          ['📅', `${daysDone}/21`, '#2F9E44', s.daysDone],
          ['✅', actedCount(state), '#12B886', s.actions],
        ].map(([icon, v, c, label]) => (
          <div key={String(label)} className="rounded-2xl border-2 border-[#EFE6DD] px-4 py-3">
            <div className="text-xl font-black" style={{ color: String(c) }}>
              {icon} {v}
            </div>
            <div className="text-[13px] font-extrabold text-[#8A7B70]">{label}</div>
          </div>
        ))}
      </div>
      <p className="-mt-2 text-center text-[12px] font-bold text-[#8A7B70]">{s.freezeNote}</p>

      {/* My journey */}
      <Link href="/lead/journey" className="block">
        <Card className="flex items-center gap-4">
          <span className="text-3xl" aria-hidden>📖</span>
          <div className="flex-1">
            <h2 className="text-lg font-black">{s.journey}</h2>
            <p className="text-[13px] font-bold text-[#8A7B70]">{s.journeyOf(Object.keys(state.done).length)}</p>
          </div>
          <span className="text-2xl font-black text-[#F76707]" aria-hidden>›</span>
        </Card>
      </Link>

      {/* Badges */}
      <Card>
        <h2 className="mb-4 text-lg font-black">{s.badgesTitle}</h2>
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {BADGES.map((id) => (
            <div key={id} className="flex flex-col items-center text-center" title={s.badgeHow[id]}>
              <BadgeIcon id={id} on={earned[id]} />
              <span className={`mt-2 text-[11px] font-extrabold leading-tight ${earned[id] ? 'text-[#2D1B0E]' : 'text-[#AFA69C]'}`}>
                {s.badgeNames[id]}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Certificate */}
      <Card className="flex items-center gap-4">
        <span className="text-3xl" aria-hidden>
          📜
        </span>
        <div className="flex-1">
          <h2 className="text-lg font-black">{s.certificate}</h2>
          {!earned.all && <p className="text-[13px] font-bold text-[#8A7B70]">{s.certificateLocked}</p>}
        </div>
        {earned.all && (
          <Link href="/lead/certificate" className="rounded-xl px-4 py-2 text-sm font-black text-white" style={{ background: ORANGE }}>
            ›
          </Link>
        )}
      </Card>

      {/* Not signed in: one clear call to save progress */}
      {signedIn === false && (
        <Card className="flex items-center gap-4">
          <span className="text-3xl" aria-hidden>🔒</span>
          <div className="flex-1">
            <h2 className="text-lg font-black">{s.saveTitle}</h2>
            <p className="text-[13px] font-bold text-[#8A7B70]">{s.notSignedIn}</p>
          </div>
          <Link href="/lead/signin" className="rounded-xl px-4 py-2 text-sm font-black text-white" style={{ background: ORANGE }}>
            ›
          </Link>
        </Card>
      )}
      </>
      )}

      {mode === 'settings' && (
      <>
      {/* Zuri's voice (shown once recordings exist for this language) */}
      {voiceReady(state.lang) && (
        <Card className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lead/art/zuri.webp" alt="" className="h-12 w-12 object-contain" />
          <div className="flex-1">
            <h2 className="text-lg font-black">{s.zuriVoice}</h2>
            <p className="text-[13px] font-bold text-[#8A7B70]">{s.zuriVoiceBody}</p>
          </div>
          <button
            role="switch"
            aria-checked={voice}
            aria-label={s.zuriVoice}
            onClick={() => {
              setVoiceOn(!voice);
              setVoice(!voice);
            }}
            className="relative h-8 w-14 rounded-full transition-colors"
            style={{ background: voice ? ORANGE : '#DDD5CC' }}
          >
            <span className="absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all" style={{ left: voice ? 28 : 4 }} />
          </button>
        </Card>
      )}

      {/* Reminders */}
      <Card>
        <h2 className="text-lg font-black">{s.reminders}</h2>
        <p className="mt-1 text-[14px] font-semibold leading-snug text-[#6B5A4E]">{s.remindersBody}</p>
        {support === 'ios-install' ? (
          <p className="mt-3 rounded-2xl bg-[#FFF4E6] px-4 py-3 text-sm font-extrabold text-[#C2540A]">{s.remindIos}</p>
        ) : support === 'unsupported' ? (
          <p className="mt-3 rounded-2xl bg-[#FFF4E6] px-4 py-3 text-sm font-extrabold text-[#C2540A]">{s.remindUnsupported}</p>
        ) : (
          <div className="mt-4 space-y-3">
            <label className="flex items-center justify-between gap-3 text-[15px] font-extrabold">
              {s.remindAt}
              <select
                value={remind.hour}
                onChange={(e) => {
                  const h = Number(e.target.value);
                  setRemind((r) => ({ ...r, hour: h }));
                  if (remind.on) toggleRemind(true, h);
                }}
                className="rounded-xl border-2 border-[#EFE6DD] bg-white px-3 py-2 font-extrabold"
              >
                {Array.from({ length: 17 }, (_, i) => i + 6).map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </label>
            {remind.on ? (
              <Btn ghost onClick={() => toggleRemind(false)}>
                {s.remindOff}
              </Btn>
            ) : (
              <Btn onClick={() => toggleRemind(true)} disabled={busy}>
                {s.remindOn}
              </Btn>
            )}
          </div>
        )}
        {remindMsg && <p className="mt-3 text-sm font-extrabold text-[#0B7A5E]">{remindMsg}</p>}
      </Card>

      {/* Install */}
      {!standalone && (install || support === 'ios-install') && (
        <Card className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lead/icon-192.png" alt="" className="h-14 w-14 rounded-2xl" />
          <div className="flex-1">
            <h2 className="text-base font-black">{s.install}</h2>
            <p className="text-[13px] font-bold text-[#8A7B70]">{install ? s.installBody : s.remindIos}</p>
          </div>
          {install && (
            <button onClick={() => install.prompt()} className="rounded-xl px-4 py-2 text-sm font-black text-white" style={{ background: ORANGE }}>
              {s.installBtn}
            </button>
          )}
        </Card>
      )}

      {/* Account */}
      <Card>
        <h2 className="text-lg font-black">{s.account}</h2>
        {signedIn === false && (
          <div className="mt-3 space-y-3">
            <p className="text-[14px] font-semibold text-[#6B5A4E]">{s.notSignedIn}</p>
            <Link
              href="/lead/signin"
              className="block rounded-2xl px-4 py-3 text-center text-[15px] font-black uppercase tracking-wider text-white"
              style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}
            >
              {s.saveTitle}
            </Link>
            <Link href="/lead/signin?mode=signin" className="block text-center text-[15px] font-extrabold" style={{ color: ORANGE }}>
              {s.haveAccount}
            </Link>
            <div className="border-t-2 border-[#F4EEE8] pt-4 text-center">
              <p className="text-[14px] font-bold text-[#8A7B70]">{askClear ? s.startOverAsk : s.notYou}</p>
              {askClear ? (
                <div className="mt-2 flex gap-2">
                  <Btn ghost onClick={() => setAskClear(false)}>{s.cancel}</Btn>
                  <Btn
                    onClick={() => {
                      clearPhone();
                      window.location.replace('/');
                    }}
                  >
                    {s.startOverYes}
                  </Btn>
                </div>
              ) : (
                <button onClick={() => setAskClear(true)} className="min-h-[44px] text-[15px] font-extrabold" style={{ color: ORANGE }}>
                  {s.startOver}
                </button>
              )}
            </div>
          </div>
        )}
        {signedIn && (
          <div className="mt-3 space-y-4">
            <p className="text-[14px] font-bold text-[#6B5A4E]">
              {s.signedInAs}: <b className="text-[#2D1B0E]">{info?.phone || info?.email || '…'}</b>
            </p>

            {/* Backup email */}
            <div>
              <div className="mb-1.5 text-sm font-extrabold text-[#6B5A4E]">{s.backupEmail}</div>
              {info?.email ? (
                <p className="text-[15px] font-bold">{info.email}</p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={s.emailPlaceholder}
                    className="min-w-0 flex-1 rounded-2xl border-2 border-[#EFE6DD] px-3 py-2.5 font-bold outline-none focus:border-[#F76707]"
                  />
                  <button onClick={saveEmail} disabled={busy || !email} className="rounded-2xl px-4 font-black text-white disabled:opacity-50" style={{ background: ORANGE }}>
                    {s.save}
                  </button>
                </div>
              )}
              {emailMsg && <p className={`mt-2 text-sm font-extrabold ${emailMsg.ok ? 'text-[#0B7A5E]' : 'text-[#C92A2A]'}`}>{emailMsg.t}</p>}
            </div>

            {/* PIN */}
            {!pinOpen ? (
              <Btn ghost onClick={() => setPinOpen(true)}>
                {info?.phone ? s.changePin : s.addPhone}
              </Btn>
            ) : (
              <div className="space-y-3 rounded-2xl bg-[#FFF8F0] p-4">
                {!info?.phone && <PhoneInput country={phoneCountry ?? state.country} onCountry={setPhoneCountry} value={newPhone} onChange={setNewPhone} label={s.phone} />}
                <PinBoxes value={newPin} onChange={setNewPin} label={s.pin} />
                <Btn onClick={savePin} disabled={busy}>
                  {s.save}
                </Btn>
                {pinMsg && <p className={`text-sm font-extrabold ${pinMsg.ok ? 'text-[#0B7A5E]' : 'text-[#C92A2A]'}`}>{pinMsg.t}</p>}
              </div>
            )}

            <div className="space-y-2 border-t-2 border-[#F4EEE8] pt-4">
              <Btn
                ghost
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setOutMsg(null);
                  const ok = await signOut();
                  if (ok) window.location.replace('/');
                  else {
                    setBusy(false);
                    setOutMsg(s.signOutFailed);
                  }
                }}
              >
                {busy ? '…' : s.signOut}
              </Btn>
              <p className={`text-center text-[13px] font-bold ${outMsg ? 'text-[#C92A2A]' : 'text-[#8A7B70]'}`} role="status">
                {outMsg ?? s.signOutNote}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Language */}
      <div className="flex items-center justify-center gap-2 text-sm">
        <span className="font-extrabold text-[#8A7B70]">{s.language}:</span>
        {LANGS.filter((l) => l.ready || l.code === state.lang).map((l) => (
          <button
            key={l.code}
            onClick={() => l.ready && setLang(l.code)}
            disabled={!l.ready && state.lang !== l.code}
            title={l.ready ? l.label : `${l.label}: ${SOON[state.lang ?? 'en']}`}
            className="rounded-full px-3 py-1 font-black disabled:opacity-50"
            style={state.lang === l.code ? { background: ORANGE, color: '#fff' } : { color: '#2D1B0E', border: '2px solid #EFE6DD' }}
          >
            {l.code.toUpperCase()}
            {!l.ready && <span className="ml-1 text-[10px] font-extrabold uppercase">· {SOON[state.lang ?? 'en']}</span>}
          </button>
        ))}
      </div>

      </>
      )}

      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[14px] font-extrabold text-[#8A7B70]">
        <Link href="/lead/partners" className="underline underline-offset-4">
          {s.partners}
        </Link>
        <Link href="/lead/privacy" className="underline underline-offset-4">
          {s.privacy}
        </Link>
        <Link href="/lead/terms" className="underline underline-offset-4">
          {s.terms}
        </Link>
        {mode === 'settings' && (
          <Link href="/lead/delete-account" className="underline underline-offset-4">
            {state.lang === 'fr' ? 'Supprimer mon compte' : state.lang === 'es' ? 'Eliminar mi cuenta' : 'Delete my account'}
          </Link>
        )}
        {isAdmin && (
          <Link href="/lead/admin" className="text-[#F76707] underline underline-offset-4">
            Admin
          </Link>
        )}
      </div>
    </main>
  );
}

