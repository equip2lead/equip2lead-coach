'use client';

import { useEffect } from 'react';

// Shown instead of the browser's black "Application error" screen.
// Most crashes here come from an app update arriving while the app was open
// (old code asking for files that no longer exist): one reload fixes them.
export default function CrashScreen({ error, reset }: { error: Error & { digest?: string }; reset?: () => void }) {
  useEffect(() => {
    const KEY = 'e2l-crash-reload';
    try {
      const last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last > 30_000) {
        sessionStorage.setItem(KEY, String(Date.now()));
        window.location.reload();
      }
    } catch {
      /* storage blocked: show the screen */
    }
    console.error(error);
  }, [error]);

  const fr = typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('fr');
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', fontFamily: 'Nunito, system-ui, sans-serif', padding: 24 }}>
      <div style={{ maxWidth: 360, textAlign: 'center', color: '#2B211C' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/lead/art/zuri.webp" alt="" width={96} height={96} style={{ margin: '0 auto 12px' }} />
        <h1 style={{ fontSize: 22, fontWeight: 900, margin: '0 0 8px' }}>{fr ? 'Petit souci, on recharge' : 'Small hiccup, let’s reload'}</h1>
        <p style={{ fontSize: 16, color: '#6B5A4E', margin: '0 0 20px' }}>
          {fr ? 'L’application vient d’être mise à jour. Touchez le bouton pour continuer. Vos progrès sont gardés.' : 'The app was just updated. Tap the button to carry on. Your progress is safe.'}
        </p>
        <button
          onClick={() => (reset ? reset() : null, window.location.reload())}
          style={{ background: '#F76707', color: '#fff', border: 0, borderRadius: 16, padding: '14px 28px', fontSize: 17, fontWeight: 800, cursor: 'pointer' }}
        >
          {fr ? 'Recharger' : 'Reload'}
        </button>
      </div>
    </div>
  );
}
