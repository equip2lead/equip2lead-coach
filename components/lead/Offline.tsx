'use client';

import { useEffect, useState } from 'react';

const MSG = {
  en: 'You are offline. Lessons you opened before still work.',
  fr: 'Vous êtes hors ligne. Les leçons déjà ouvertes fonctionnent toujours.',
  es: 'Estás sin conexión. Las lecciones que ya abriste siguen funcionando.',
};

// Registers the service worker (offline lessons + reminders) on every Lead in 21 page,
// and shows a small note while the phone has no connection.
export default function Offline() {
  const [offline, setOffline] = useState(false);
  const [lang, setLang] = useState<keyof typeof MSG>('en');
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/lead/sw.js', { scope: '/' }).catch(() => {});
    try {
      const l = JSON.parse(localStorage.getItem('e2l-lead-v1') || '{}').lang;
      if (l === 'fr' || l === 'es') setLang(l);
    } catch {}
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-[60] bg-[#2D1B0E] px-4 py-2 text-center text-[13px] font-extrabold text-white">
      📶 {MSG[lang]}
    </div>
  );
}

/** Saves files for offline use (skipped when the person turned on data saving). */
export function prefetchForOffline(urls: (string | null | undefined)[]) {
  try {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const list = urls.filter(Boolean) as string[];
    if (!list.length) return;
    navigator.serviceWorker?.ready.then((reg) => reg.active?.postMessage({ type: 'prefetch', urls: list })).catch(() => {});
  } catch {}
}
