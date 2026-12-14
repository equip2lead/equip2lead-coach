'use client';

import { useEffect, useState } from 'react';
import { LANDING } from '@/lib/lead/landing';
import type { Lang } from '@/lib/lead/i18n';
import { trackEvent } from '@/lib/lead/track';

// "Install the app": uses the browser's own install prompt when it offers one (Android Chrome,
// desktop Chrome/Edge), otherwise shows the 3 steps (iPhone Safari needs Share → Add to Home Screen).

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export default function InstallButton({ lang, center = false, dark = '#2D1B0E' }: { lang: Lang; center?: boolean; dark?: string }) {
  const L = LANDING[lang];
  const [bip, setBip] = useState<BIP | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setStandalone(window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onBip = (e: Event) => {
      e.preventDefault();
      setBip(e as BIP);
    };
    const onInstalled = () => {
      setDone(true);
      trackEvent('install', { lang });
    };
    window.addEventListener('beforeinstallprompt', onBip);
    window.addEventListener('appinstalled', onInstalled);
    // A registered service worker helps browsers offer installation.
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/lead/sw.js', { scope: '/' }).catch(() => {});
    return () => {
      window.removeEventListener('beforeinstallprompt', onBip);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [lang]);

  if (standalone) return null;

  const click = async () => {
    if (bip) {
      await bip.prompt();
      const r = await bip.userChoice.catch(() => ({ outcome: 'dismissed' }));
      if (r.outcome === 'accepted') setDone(true);
      setBip(null);
    } else setOpen(true);
  };

  return (
    <div className={`flex flex-col gap-1.5 ${center ? 'items-center' : 'items-center lg:items-start'}`}>
      {done ? (
        <p className="rounded-xl bg-[#D3F9D8] px-4 py-3 font-black text-[#2B8A3E]">✓ {L.installed}</p>
      ) : (
        <button
          type="button"
          onClick={click}
          className="flex min-h-[56px] items-center gap-3 rounded-2xl px-5 text-left text-white transition-transform active:translate-y-[2px]"
          style={{ background: dark, boxShadow: '0 4px 0 #000' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lead/icon-192.png" alt="" className="h-9 w-9 rounded-xl" />
          <span className="flex flex-col leading-tight">
            <span className="text-[17px] font-black">{L.installApp}</span>
            <span className="text-[12px] font-extrabold opacity-75">{L.installSub}</span>
          </span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="ml-1">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
        </button>
      )}
      <span className="text-[12px] font-extrabold text-[#8A7B70]">{L.storesSoon}</span>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label={L.installTitle} className="w-full max-w-md rounded-t-3xl bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/lead/icon-192.png" alt="" className="h-12 w-12 rounded-2xl" />
              <h2 className="text-xl font-extrabold leading-tight text-[#2D1B0E]">{L.installTitle}</h2>
            </div>
            <ol className="mt-5 space-y-3">
              {(ios ? L.iosSteps : L.otherSteps).map((step, i) => (
                <li key={i} className="flex items-start gap-3 font-bold text-[#2D1B0E]">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F76707] text-sm font-black text-white">{i + 1}</span>
                  <span className="pt-0.5">
                    {step}
                    {ios && i === 0 && (
                      <svg className="ml-1.5 inline-block align-[-3px]" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1C7ED6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
                      </svg>
                    )}
                  </span>
                </li>
              ))}
            </ol>
            <button onClick={() => setOpen(false)} className="mt-6 w-full rounded-2xl border-2 border-[#EFE6DD] py-3 font-black uppercase tracking-wider text-[#6B5A4E]">
              {L.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
