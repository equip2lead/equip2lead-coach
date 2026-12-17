'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PhoneInput, PinBoxes } from '@/components/lead/AccountInputs';
import { art } from '@/lib/lead/art';
import { emailSignInLink, registerWithPhone, signInWithPhone, toE164 } from '@/lib/lead/account';
import { ta } from '@/lib/lead/i18n-app';
import { t, type Lang } from '@/lib/lead/i18n';
import { trackEvent } from '@/lib/lead/track';
import { loadState, syncWithAccount, type LeadState } from '@/lib/lead/progress';

type Mode = 'create' | 'signin' | 'forgot';

export default function SignIn() {
  const [state, setState] = useState<LeadState | null>(null);
  const [mode, setMode] = useState<Mode>('create');
  const [phoneCountry, setPhoneCountry] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  /** Nobody is set up on this phone yet: log in, or create an account right here (we also ask the name). */
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    const s = loadState();
    const isNew = !s.lang;
    if (isNew) {
      // Logged out or a new phone: show the login, in the language picked on the landing page.
      let lang: Lang = navigator.language.slice(0, 2) === 'fr' ? 'fr' : 'en';
      try {
        const saved = localStorage.getItem('e2l-landing-lang');
        if (saved === 'en' || saved === 'fr' || saved === 'es') lang = saved;
      } catch {}
      setState({ ...s, lang });
    } else setState(s);
    setFresh(isNew);
    if (isNew || new URLSearchParams(window.location.search).get('mode') === 'signin') setMode('signin');
  }, []);
  if (!state) return null;
  const s = ta(state.lang);

  const done = async () => {
    await syncWithAccount(loadState());
    const next = new URLSearchParams(window.location.search).get('next');
    // They came from a circle invite: bring them back to it with the code filled in.
    try {
      const j = localStorage.getItem('e2l-join');
      if (j) {
        localStorage.removeItem('e2l-join');
        window.location.href = `/lead/circle?join=${encodeURIComponent(j)}`;
        return;
      }
    } catch {}
    window.location.href = next && next.startsWith('/lead') ? next : '/lead/me';
  };

  const submit = async () => {
    setMsg(null);
    const e164 = toE164(phone, phoneCountry ?? state.country ?? 'CM');
    if (!e164) return setMsg({ text: s.badPhone });
    if (!/^\d{4}$/.test(pin)) return setMsg({ text: s.badPin });
    if (mode === 'create' && pin !== pin2) return setMsg({ text: s.pinMismatch });
    const country = state.country ?? (fresh ? phoneCountry ?? 'CM' : null);
    setBusy(true);
    const r =
      mode === 'create'
        ? await registerWithPhone({ phone: e164, pin, name: state.name || name.trim(), lang: state.lang ?? 'en', country })
        : await signInWithPhone(e164, pin);
    setBusy(false);
    if (r.ok) {
      if (mode === 'create') trackEvent('signup', { lang: state.lang, country });
      return done();
    }
    const map: Record<string, string> = {
      exists: s.exists,
      not_found: s.notFound,
      locked: s.locked,
      invalid: s.badPhone,
      wrong_pin: s.wrongPin(r.left ?? 0),
    };
    setMsg({ text: map[r.error] ?? s.serverError });
    if (r.error === 'exists') setMode('signin');
    if (r.error === 'not_found') setMode('create');
  };

  const sendLink = async () => {
    setBusy(true);
    const ok = await emailSignInLink(email);
    setBusy(false);
    setMsg(ok ? { text: s.linkSent, ok: true } : { text: s.serverError });
  };

  return (
    <main className="px-5 pb-10 pt-6">
      <Link href={fresh ? '/' : '/lead/me'} className="text-sm font-extrabold text-[#8A7B70]">
        ‹ {s.back}
      </Link>
      <div className="mt-4 flex flex-col items-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={art.zuri()} alt="" className="h-28 w-auto" />
        <h1 className="mt-3 text-[26px] font-black leading-tight">{mode === 'signin' ? s.welcomeBack : mode === 'forgot' ? s.forgotPin : fresh ? s.create : s.saveTitle}</h1>
        {mode !== 'forgot' && <p className="mt-2 text-[15px] font-semibold leading-snug text-[#6B5A4E]">{mode === 'signin' ? s.signInBody : s.saveBody}</p>}
        {mode === 'forgot' && <p className="mt-2 text-[15px] font-semibold leading-snug text-[#6B5A4E]">{s.forgotBody}</p>}
      </div>

      <div className="mt-6 space-y-5">
        {mode !== 'forgot' ? (
          <>
            {mode === 'create' && fresh && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-extrabold text-[#6B5A4E]">{t(state.lang ?? 'en').yourName}</span>
                <input
                  value={name}
                  maxLength={40}
                  autoComplete="name"
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t(state.lang ?? 'en').namePlaceholder}
                  className="w-full rounded-2xl border-2 border-[#EFE6DD] px-4 py-3.5 text-lg font-bold outline-none focus:border-[#F76707]"
                />
              </label>
            )}
            <PhoneInput country={phoneCountry ?? state.country ?? 'CM'} onCountry={setPhoneCountry} value={phone} onChange={setPhone} label={s.phone} hint={s.phoneHint} />
            <PinBoxes value={pin} onChange={setPin} label={s.pin} />
            {mode === 'create' && <PinBoxes value={pin2} onChange={setPin2} label={s.pinAgain} />}
          </>
        ) : (
          <label className="block">
            <span className="mb-1.5 block text-sm font-extrabold text-[#6B5A4E]">{s.backupEmail}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={s.emailPlaceholder}
              className="w-full rounded-2xl border-2 border-[#EFE6DD] px-4 py-3.5 text-lg font-bold outline-none focus:border-[#F76707]"
            />
          </label>
        )}

        {msg && (
          <p className={`rounded-2xl px-4 py-3 text-sm font-extrabold ${msg.ok ? 'bg-[#E6FCF5] text-[#0B7A5E]' : 'bg-[#FFF0F0] text-[#C92A2A]'}`} role="status">
            {msg.text}
          </p>
        )}

        <button
          onClick={mode === 'forgot' ? sendLink : submit}
          disabled={busy}
          className="w-full rounded-2xl px-5 py-4 text-[17px] font-black uppercase tracking-wider text-white disabled:opacity-60"
          style={{ background: '#F76707', boxShadow: '0 4px 0 #C2540A' }}
        >
          {busy ? '…' : mode === 'create' ? s.create : mode === 'signin' ? s.signIn : s.sendLink}
        </button>

        <div className="flex flex-col items-center gap-3 pt-1 text-[15px] font-extrabold text-[#F76707]">
          {mode === 'create' && <button onClick={() => (setMode('signin'), setMsg(null))}>{s.haveAccount}</button>}
          {mode === 'signin' && <button onClick={() => (setMode('create'), setMsg(null))}>{s.newHere}</button>}
          {mode === 'signin' && <button onClick={() => (setMode('forgot'), setMsg(null))}>{s.forgotPin}</button>}
          {mode === 'forgot' && <button onClick={() => (setMode('signin'), setMsg(null))}>‹ {s.signIn}</button>}
          <Link href="/lead/privacy" className="text-[13px] font-bold text-[#AFA69C] underline underline-offset-4">
            🔒 {s.privacyNote}
          </Link>
        </div>
      </div>
    </main>
  );
}
