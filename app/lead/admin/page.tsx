'use client';

import { useEffect, useState } from 'react';
import { adminClient } from '@/lib/lead/adminClient';
import Login from '@/components/lead/admin/Login';
import People from '@/components/lead/admin/People';
import { Numbers, Organisations } from '@/components/lead/admin/Numbers';
import Videos from '@/components/lead/admin/Videos';
import Questions from '@/components/lead/admin/Questions';

// The admin area (equip2lead.app/admin). Nothing in the learner app links here.
// The database and the lead-auth function check the super admin role again on every request.

const TABS = [
  ['people', 'People'],
  ['numbers', 'Numbers'],
  ['orgs', 'Organisations'],
  ['videos', 'Videos'], ['questions', 'Questions'],
] as const;
type Tab = (typeof TABS)[number][0];

export default function Admin() {
  const [who, setWho] = useState<'loading' | 'out' | 'denied' | 'admin'>('loading');
  const [email, setEmail] = useState('');
  const [tab, setTab] = useState<Tab>('people');

  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get('tab');
    if (TABS.some(([t]) => t === want)) setTab(want as Tab);
    const sb = adminClient();
    const check = async () => {
      const { data } = await sb.auth.getSession();
      if (!data.session) return setWho('out');
      setEmail(data.session.user.email ?? '');
      const { data: ok, error } = await sb.rpc('is_super_admin');
      setWho(error ? 'out' : ok ? 'admin' : 'denied');
    };
    check().catch(() => setWho('out'));
    const { data: sub } = sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') setTimeout(() => check().catch(() => {}), 0);
      if (event === 'SIGNED_OUT') setWho('out');
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await adminClient().auth.signOut({ scope: 'local' }).catch(() => {});
    try {
      localStorage.removeItem('e2l-admin-auth');
    } catch {}
    setWho('out');
  };

  if (who === 'loading') return <p className="p-10 text-center font-bold text-[#8A7B70]">Loading…</p>;
  if (who !== 'admin') return <Login denied={who === 'denied' ? email : null} onLogout={logout} />;

  return (
    <>
      <header className="sticky top-0 z-20 border-b-2 border-[#EFE6DD] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <div className="font-black">
            Equip2Lead <span className="rounded-md bg-[#2D1B0E] px-2 py-0.5 text-xs uppercase tracking-wider text-white">Admin</span>
          </div>
          <div className="flex items-center gap-3 text-sm font-bold text-[#6B5A4E]">
            <span className="hidden sm:inline">{email}</span>
            <button onClick={logout} className="min-h-[40px] rounded-xl border-2 border-[#EFE6DD] px-3 font-extrabold">
              Log out
            </button>
          </div>
          <nav className="flex w-full gap-1 overflow-x-auto" aria-label="Admin sections">
            {TABS.map(([t, label]) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                aria-current={tab === t ? 'page' : undefined}
                className="min-h-[40px] shrink-0 rounded-xl px-4 text-sm font-black"
                style={tab === t ? { background: '#D9480F', color: '#fff' } : { color: '#6B5A4E' }}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className={`mx-auto px-4 py-6 ${tab === 'people' ? 'max-w-6xl' : 'max-w-3xl'}`}>
        {tab === 'people' && <People />}
        {tab === 'numbers' && <Numbers />}
        {tab === 'orgs' && <Organisations />}
        {tab === 'videos' && <Videos />}
        {tab === 'questions' && <Questions />}
      </main>
    </>
  );
}
