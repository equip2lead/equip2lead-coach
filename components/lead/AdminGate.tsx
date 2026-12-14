'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase/client';

// Shows its children only to an admin account. Others get an email sign-in link.
export default function AdminGate({ title, back, children }: { title: string; back: string; children: ReactNode }) {
  const [who, setWho] = useState<'loading' | 'out' | 'denied' | 'admin'>('loading');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState(false);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return setWho('out');
      const { data: ok } = await sb.rpc('is_admin');
      setWho(ok ? 'admin' : 'denied');
    })().catch(() => setWho('out'));
  }, []);

  if (who === 'loading') return null;
  if (who === 'admin') return <>{children}</>;
  return (
    <div className="px-5 pt-10">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      {who === 'denied' ? (
        <p className="mt-3 font-bold text-[#8A7B70]">This account is not an admin.</p>
      ) : sent ? (
        <p className="mt-3 font-bold text-[#2F9E44]">Check your email and tap the link.</p>
      ) : (
        <>
          <p className="mt-3 font-bold text-[#8A7B70]">Sign in with your admin email. We will send you a link.</p>
          <input
            className="mt-3 w-full rounded-xl border-2 border-[#EFE6DD] px-3 py-2 font-bold outline-none focus:border-[#F76707]"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <button
            className="mt-4 w-full rounded-2xl bg-[#F76707] py-3 font-black uppercase tracking-wider text-white"
            onClick={async () => {
              const { error } = await createClient().auth.signInWithOtp({
                email: email.trim(),
                options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}${back}` },
              });
              if (error) setErr(true);
              else setSent(true);
            }}
          >
            Send link
          </button>
          {err && <p className="mt-3 font-bold text-[#E03131]">Could not send the link.</p>}
        </>
      )}
    </div>
  );
}
