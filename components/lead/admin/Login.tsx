'use client';

import { useState } from 'react';
import { adminClient } from '@/lib/lead/adminClient';

export default function Login({ denied, onLogout }: { denied: string | null; onLogout: () => void }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const back = () => `${window.location.origin}/lead/admin`;

  const google = async () => {
    const { error } = await adminClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: back(), queryParams: { prompt: 'select_account' } },
    });
    if (error) setMsg({ text: 'Google sign-in could not start. Use the email link.' });
  };
  const link = async () => {
    setBusy(true);
    const { error } = await adminClient().auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: back() } });
    setBusy(false);
    setMsg(error ? { text: 'Could not send the link. Check the email address.' } : { text: 'Check your email and tap the link.', ok: true });
  };

  return (
    <div className="mx-auto max-w-sm px-5 pt-16">
      <div className="rounded-3xl border-2 border-[#EFE6DD] bg-white p-6">
        <h1 className="text-2xl font-black">Equip2Lead Admin</h1>
        {denied !== null ? (
          <>
            <p className="mt-3 font-bold text-[#6B5A4E]">{denied || 'This account'} is not the admin account.</p>
            <button onClick={onLogout} className="mt-5 w-full rounded-2xl bg-[#D9480F] py-3 font-black text-white">
              Use another account
            </button>
          </>
        ) : (
          <>
            <button onClick={google} className="mt-5 w-full rounded-2xl bg-[#D9480F] py-3 font-black text-white">
              Continue with Google
            </button>
            <p className="my-4 text-center text-sm font-bold text-[#8A7B70]">or get a link by email</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                link();
              }}
            >
              <label className="block text-sm font-extrabold text-[#6B5A4E]">
                Admin email
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border-2 border-[#EFE6DD] px-3 py-2.5 text-base font-bold outline-none focus:border-[#D9480F]"
                />
              </label>
              <button disabled={busy} className="mt-3 w-full rounded-2xl border-2 border-[#EFE6DD] py-3 font-black text-[#D9480F] disabled:opacity-60">
                Send link
              </button>
            </form>
            {msg && <p className={`mt-3 text-sm font-bold ${msg.ok ? 'text-[#2B8A3E]' : 'text-[#C92A2A]'}`} role="status">{msg.text}</p>}
          </>
        )}
      </div>
    </div>
  );
}
