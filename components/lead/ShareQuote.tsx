'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/lead/i18n';
import { makeQuoteCard, quoteShareText, shareOrDownload, takeaway } from '@/lib/lead/shareCard';

const L: Record<Lang, { share: string; busy: string; saved: string }> = {
  en: { share: 'Share on my status', busy: 'Preparing…', saved: 'Picture saved — post it on your status' },
  fr: { share: 'Partager sur mon statut', busy: 'Préparation…', saved: 'Image enregistrée — publiez-la sur votre statut' },
  es: { share: 'Compartir en mi estado', busy: 'Preparando…', saved: 'Imagen guardada: publícala en tu estado' },
};

/** A small button that turns the day's takeaway (or proverb) into a Status picture and opens the share sheet. */
export default function ShareQuote({ lang, day, kind, text, color, light = false }: { lang: Lang; day: number; kind: 'seed' | 'proverb'; text: string; color: string; light?: boolean }) {
  const s = L[lang] ?? L.en;
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const go = async () => {
    setBusy(true);
    setMsg('');
    let words = text, origin: string | null = null;
    if (kind === 'seed') words = takeaway(text);
    else {
      const m = text.match(/^(.*?)\s*\(([^()]{3,60})\)\s*\.?$/);
      words = (m ? m[1] : text).trim();
      origin = m ? m[2] : null;
    }
    const blob = await makeQuoteCard({ lang, day, kind, text: words, origin, color }).catch(() => null);
    setBusy(false);
    if (!blob) return;
    const r = await shareOrDownload(blob, `equip2lead-day-${day}.png`, `${quoteShareText(lang)} ${window.location.origin}/`);
    if (r === 'downloaded') setMsg(s.saved);
  };
  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={go}
        disabled={busy}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-[14px] font-black disabled:opacity-60 ${light ? 'bg-white/20 text-white active:bg-white/30' : 'border-2 bg-white active:bg-[#FFF4E6]'}`}
        style={light ? undefined : { borderColor: color, color }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
        </svg>
        {busy ? s.busy : s.share}
      </button>
      {msg && <p className={`mt-2 text-[13px] font-bold ${light ? 'text-white/90' : 'text-[#6B5A4E]'}`}>{msg}</p>}
    </div>
  );
}
