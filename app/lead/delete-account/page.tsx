'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Baobab } from '@/components/lead/ui';
import type { Lang } from '@/lib/lead/i18n';
import { loadState } from '@/lib/lead/progress';

// Public "delete my account" page for the Equip2Lead app (required by Google Play Data safety).

const UPDATED = '15 December 2026';
const CONTACT = 'equip2lead@gmail.com';
const MAIL = (s: string) => `mailto:${CONTACT}?subject=${encodeURIComponent(s)}`;

type Section = { h: string; p?: string; list?: string[] };
const TEXT: Record<Lang, { title: string; intro: string; updated: string; back: string; btn: string; subject: string; sections: Section[] }> = {
  en: {
    title: 'Delete your account',
    intro: 'You can ask us to delete your Equip2Lead app account (by Equip2Lead, Dr. Denis Ekobena) and all its data at any time. It is free.',
    updated: `Last updated: ${UPDATED}`,
    back: 'Back',
    btn: 'Email us to delete my account',
    subject: 'Delete my Equip2Lead app account',
    sections: [
      { h: 'How to ask', list: [`Send an email to ${CONTACT} with the subject "Delete my account".`, 'Include the WhatsApp number you signed in with (or your backup email), so we can find your account.', 'We confirm by email or WhatsApp, then delete everything within 30 days.'] },
      { h: 'What we delete', list: ['Your account: name, WhatsApp number, backup email, PIN, country and language.', 'Your progress: completed days, notes, reflections, actions and badges.', 'Your circle memberships and reminder settings.'] },
      { h: 'What we may keep', p: 'Anonymous usage counts (for example "a lesson was finished") that cannot be linked to you. We keep nothing else.' },
      { h: 'Only on this phone?', p: 'If you never made an account, your progress lives only on your phone. Clear the app’s data or uninstall it to remove it.' },
    ],
  },
  fr: {
    title: 'Supprimer votre compte',
    intro: 'Vous pouvez nous demander de supprimer votre compte de l’application Equip2Lead (Equip2Lead, Dr Denis Ekobena) et toutes ses données, à tout moment et gratuitement.',
    updated: 'Mise à jour : 15 décembre 2026',
    back: 'Retour',
    btn: 'Écrire pour supprimer mon compte',
    subject: 'Supprimer mon compte Equip2Lead',
    sections: [
      { h: 'Comment faire', list: [`Envoyez un e-mail à ${CONTACT} avec l’objet « Supprimer mon compte ».`, 'Indiquez le numéro WhatsApp utilisé pour vous connecter (ou votre e-mail de secours).', 'Nous confirmons par e-mail ou WhatsApp, puis supprimons tout sous 30 jours.'] },
      { h: 'Ce que nous supprimons', list: ['Votre compte : nom, numéro WhatsApp, e-mail de secours, code PIN, pays et langue.', 'Votre progression : jours terminés, notes, réflexions, actions et badges.', 'Vos cercles et vos réglages de rappel.'] },
      { h: 'Ce que nous pouvons garder', p: 'Des comptages anonymes (par exemple « une leçon a été terminée ») qui ne peuvent pas être reliés à vous. Rien d’autre.' },
      { h: 'Seulement sur ce téléphone ?', p: 'Si vous n’avez jamais créé de compte, votre progression est seulement sur votre téléphone. Effacez les données de l’application ou désinstallez-la.' },
    ],
  },
  es: {
    title: 'Eliminar tu cuenta',
    intro: 'Puedes pedirnos eliminar tu cuenta de la app Equip2Lead (Equip2Lead, Dr. Denis Ekobena) y todos sus datos en cualquier momento, gratis.',
    updated: 'Actualizado: 15 de diciembre de 2026',
    back: 'Volver',
    btn: 'Escribir para eliminar mi cuenta',
    subject: 'Eliminar mi cuenta de Equip2Lead',
    sections: [
      { h: 'Cómo pedirlo', list: [`Envía un correo a ${CONTACT} con el asunto "Eliminar mi cuenta".`, 'Incluye el número de WhatsApp con el que entras (o tu correo de respaldo).', 'Confirmamos por correo o WhatsApp y eliminamos todo en 30 días.'] },
      { h: 'Qué eliminamos', list: ['Tu cuenta: nombre, número de WhatsApp, correo de respaldo, PIN, país e idioma.', 'Tu progreso: días completados, notas, reflexiones, acciones e insignias.', 'Tus círculos y ajustes de recordatorio.'] },
      { h: 'Qué podemos guardar', p: 'Conteos anónimos (por ejemplo "se terminó una lección") que no se pueden vincular contigo. Nada más.' },
      { h: '¿Solo en este teléfono?', p: 'Si nunca creaste una cuenta, tu progreso está solo en tu teléfono. Borra los datos de la app o desinstálala.' },
    ],
  },
};

export default function DeleteAccount() {
  const [lang, setLang] = useState<Lang>('en');
  useEffect(() => {
    let l = loadState().lang as Lang | null;
    if (!l) {
      try {
        const saved = localStorage.getItem('e2l-landing-lang');
        if (saved === 'en' || saved === 'fr' || saved === 'es') l = saved;
      } catch {}
    }
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'fr' || q === 'es') l = q;
    setLang(l ?? 'en');
  }, []);
  const T = TEXT[lang];
  return (
    <main className="mx-auto max-w-2xl px-5 pb-16 pt-6">
      <div className="flex items-center justify-between">
        <button onClick={() => history.length > 1 ? history.back() : (location.href = '/')} className="min-h-[44px] font-extrabold text-[#8A7B70]">
          ‹ {T.back}
        </button>
        <div className="flex gap-1 text-sm font-black">
          {(['en', 'fr', 'es'] as Lang[]).map((l) => (
            <button key={l} onClick={() => setLang(l)} className="rounded-full px-3 py-1" style={lang === l ? { background: '#F76707', color: '#fff' } : { color: '#8A7B70' }}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Baobab size={44} />
        <h1 className="text-3xl font-extrabold">{T.title}</h1>
      </div>
      <p className="mt-4 text-lg font-bold leading-relaxed">{T.intro}</p>
      <p className="mt-2 text-sm font-bold text-[#AFA69C]">{T.updated}</p>
      <a href={MAIL(T.subject)} className="mt-5 flex min-h-[52px] items-center justify-center rounded-2xl bg-[#E03131] px-5 text-center text-lg font-black text-white shadow-[0_4px_0_#A61E1E]">
        {T.btn}
      </a>
      {T.sections.map((s) => (
        <section key={s.h} className="mt-7">
          <h2 className="text-lg font-black text-[#F76707]">{s.h}</h2>
          {s.p && <p className="mt-1.5 leading-relaxed text-[#4A3F38]">{s.p}</p>}
          {s.list && (
            <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-[#4A3F38]">
              {s.list.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <p className="mt-10 rounded-2xl bg-[#FFF4E6] p-4 font-bold">
        {CONTACT} · <Link href="/lead/privacy" className="underline">{lang === 'fr' ? 'Confidentialité' : lang === 'es' ? 'Privacidad' : 'Privacy'}</Link> · <Link href="/" className="underline">equip2lead.app</Link>
      </p>
    </main>
  );
}
