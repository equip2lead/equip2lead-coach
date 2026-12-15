'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Baobab } from '@/components/lead/ui';
import type { Lang } from '@/lib/lead/i18n';
import { loadState } from '@/lib/lead/progress';

// Terms of use for Lead in 21 (equip2lead.app). Plain language, EN/FR/ES.

const UPDATED = '14 December 2026';
const CONTACT = 'equip2lead@gmail.com';

type Section = { h: string; p?: string; list?: string[] };
const TEXT: Record<Lang, { title: string; intro: string; updated: string; back: string; sections: Section[] }> = {
  en: {
    title: 'Terms of use',
    intro: 'The Equip2Lead app is a free leadership app by Equip2Lead (Dr. Denis Ekobena). By using it you agree to these simple terms.',
    updated: `Last updated: ${UPDATED}`,
    back: 'Back',
    sections: [
      { h: 'Free to use', p: 'The app is free. There are no ads and no payments inside it. We may add new features, paths or partner plans over time.' },
      { h: 'Your account', list: ['Keep your PIN private. You are responsible for what happens with your account.', 'Give a real WhatsApp number that belongs to you.', 'You can stop using the app and ask us to delete your data at any time (see Privacy).'] },
      { h: 'Using the app well', list: ['Use the app for your own learning and for learning with others.', 'In Circles, use names that are respectful. Do not use the app to harass, mislead or harm anyone.', 'Do not try to break, overload or copy the app or its content.'] },
      { h: 'Our content', p: 'Lessons, audio, pictures, Zuri and the characters belong to Equip2Lead. You may share your progress picture and invite others, but you may not resell or republish the lessons. Videos in the Leaders tab belong to their owners and are shown through YouTube.' },
      { h: 'Learning, not professional advice', p: 'Lessons are for personal and leadership growth. They are not legal, medical, financial or psychological advice. If you are in danger or in crisis, please contact local help services.' },
      { h: 'Organisations', p: 'Plans added by partner organisations are their responsibility. We review them before they appear, and we may remove any plan that breaks these terms.' },
      { h: 'Availability', p: 'We work to keep the app running and your progress safe, but we cannot promise it will always be available or error-free. We may suspend accounts that break these terms.' },
      { h: 'Changes and contact', p: `If these terms change, we will update this page and the date at the top. Questions: ${CONTACT}.` },
    ],
  },
  fr: {
    title: 'Conditions d’utilisation',
    intro: 'L’application Equip2Lead est une application gratuite de leadership d’Equip2Lead (Dr Denis Ekobena). En l’utilisant, vous acceptez ces conditions simples.',
    updated: 'Mise à jour : 14 décembre 2026',
    back: 'Retour',
    sections: [
      { h: 'Gratuit', p: 'L’application est gratuite. Il n’y a ni publicité ni paiement. Nous pouvons ajouter de nouvelles fonctions, parcours ou plans de partenaires.' },
      { h: 'Votre compte', list: ['Gardez votre code PIN secret. Vous êtes responsable de ce qui se passe avec votre compte.', 'Utilisez un vrai numéro WhatsApp qui vous appartient.', 'Vous pouvez arrêter et demander la suppression de vos données à tout moment (voir Confidentialité).'] },
      { h: 'Bien utiliser l’application', list: ['Utilisez l’application pour apprendre, seul ou avec d’autres.', 'Dans les Cercles, utilisez des noms respectueux. N’utilisez pas l’application pour harceler, tromper ou nuire.', 'N’essayez pas de casser, surcharger ou copier l’application ou son contenu.'] },
      { h: 'Notre contenu', p: 'Les leçons, audios, images, Zuri et les personnages appartiennent à Equip2Lead. Vous pouvez partager votre image de progression et inviter d’autres personnes, mais pas revendre ni republier les leçons. Les vidéos de l’onglet Leaders appartiennent à leurs auteurs et sont diffusées via YouTube.' },
      { h: 'Apprentissage, pas conseil professionnel', p: 'Les leçons servent à la croissance personnelle et au leadership. Elles ne sont pas un avis juridique, médical, financier ou psychologique. En cas de danger ou de crise, contactez les services d’aide locaux.' },
      { h: 'Organisations', p: 'Les plans ajoutés par des organisations partenaires relèvent de leur responsabilité. Nous les examinons avant publication et pouvons retirer tout plan qui ne respecte pas ces conditions.' },
      { h: 'Disponibilité', p: 'Nous faisons de notre mieux pour que l’application fonctionne et que votre progression soit protégée, sans pouvoir garantir une disponibilité totale. Nous pouvons suspendre les comptes qui ne respectent pas ces conditions.' },
      { h: 'Modifications et contact', p: `Si ces conditions changent, nous mettrons cette page et la date à jour. Questions : ${CONTACT}.` },
    ],
  },
  es: {
    title: 'Condiciones de uso',
    intro: 'La app Equip2Lead es una aplicación gratuita de liderazgo. Al usarla aceptas estas condiciones sencillas.',
    updated: 'Actualizado: 14 de diciembre de 2026',
    back: 'Volver',
    sections: [
      { h: 'Gratis', p: 'La aplicación es gratuita, sin anuncios ni pagos.' },
      { h: 'Tu cuenta', p: 'Mantén tu PIN en privado y usa un número de WhatsApp propio.' },
      { h: 'Buen uso', p: 'Usa nombres respetuosos en los Círculos y no uses la aplicación para dañar a nadie.' },
      { h: 'Contenido', p: 'Las lecciones, audios, imágenes y personajes pertenecen a Equip2Lead. Los vídeos pertenecen a sus autores.' },
      { h: 'No es asesoramiento profesional', p: 'Las lecciones no son consejo legal, médico, financiero ni psicológico. En caso de crisis, busca ayuda local.' },
      { h: 'Contacto', p: `Preguntas: ${CONTACT}.` },
    ],
  },
};

export default function Terms() {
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
