'use client';

import { useEffect, useState } from 'react';
import type { Lang } from '@/lib/lead/i18n';

// Holiday greeting on the home screen for everyone, until 3 January 2027. Can be closed.
const END = new Date('2027-01-03T00:00:00+01:00').getTime();
const KEY = 'e2l-holiday-2026';
const T: Record<Lang, { title: string; body: string; btn: string; invite: string }> = {
  en: { title: '🎄 Happy holidays!', body: 'Thank you for starting your leadership journey with us. Help us equip more leaders: share the app with a friend.', btn: 'Share with a friend', invite: 'Happy holidays! 🎄 I am learning to lead, 5 minutes a day, free, on Equip2Lead. Join me:' },
  fr: { title: '🎄 Joyeuses fêtes !', body: 'Merci d’avoir commencé votre parcours de leadership avec nous. Aidez-nous à former plus de leaders : partagez l’app avec un ami.', btn: 'Partager avec un ami', invite: 'Joyeuses fêtes ! 🎄 J’apprends à diriger, 5 minutes par jour, gratuitement, sur Equip2Lead. Rejoins-moi :' },
  es: { title: '🎄 ¡Felices fiestas!', body: 'Gracias por comenzar su camino de liderazgo con nosotros. Ayúdenos a formar más líderes: comparta la app con un amigo.', btn: 'Compartir con un amigo', invite: '¡Felices fiestas! 🎄 Estoy aprendiendo a liderar, 5 minutos al día, gratis, en Equip2Lead. Únete:' },
};

export default function HolidayBanner({ lang }: { lang: Lang }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let closed = false;
    try {
      closed = localStorage.getItem(KEY) === '1';
    } catch {}
    setShow(!closed && Date.now() < END);
  }, []);
  if (!show) return null;
  const s = T[lang] ?? T.en;
  const close = () => {
    setShow(false);
    try {
      localStorage.setItem(KEY, '1');
    } catch {}
  };
  const share = async () => {
    const url = `${window.location.origin}/`;
    const nav = navigator as Navigator;
    if (nav.share) {
      try {
        await nav.share({ text: s.invite, url });
        return;
      } catch {
        return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${s.invite} ${url}`)}`, '_blank');
  };
  return (
    <div className="relative mb-4 overflow-hidden rounded-3xl p-5 text-white" style={{ background: 'linear-gradient(140deg,#1A7F43 0%,#0B5A2E 100%)', boxShadow: '0 5px 0 #08401F' }}>
      <button type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full text-white/80 active:bg-white/10">
        ✕
      </button>
      <p className="pr-8 text-xl font-black">{s.title}</p>
      <p className="mt-1 text-[15px] font-semibold leading-snug text-white/90">{s.body}</p>
      <button type="button" onClick={share} className="mt-3 min-h-[44px] rounded-2xl bg-white px-4 py-2 text-[15px] font-black text-[#1A7F43] active:bg-[#E9F7EE]">
        💚 {s.btn}
      </button>
    </div>
  );
}
