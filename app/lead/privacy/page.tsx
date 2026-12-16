'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Baobab } from '@/components/lead/ui';
import type { Lang } from '@/lib/lead/i18n';
import { loadState } from '@/lib/lead/progress';

// Privacy page for Lead in 21 (equip2lead.app). Plain language, EN/FR/ES.
// Draft written for Equip2Lead to review; it describes exactly what the app stores today.

const UPDATED = '16 December 2026';
const CONTACT = 'equip2lead@gmail.com';

type Section = { h: string; p?: string; list?: string[] };
const TEXT: Record<Lang, { title: string; intro: string; updated: string; back: string; sections: Section[] }> = {
  en: {
    title: 'Privacy',
    intro:
      'The Equip2Lead app is a free leadership app by Equip2Lead (Dr. Denis Ekobena). We keep as little about you as we can, we never sell it, and there are no ads.',
    updated: `Last updated: ${UPDATED}`,
    back: 'Back',
    sections: [
      {
        h: 'Without an account',
        p: 'You can use the app without signing up. Your name, progress and what you write are then kept only on your phone. If you clear your browser or change phone, they are lost. We only receive the anonymous counts described under “Counting visits”.',
      },
      {
        h: 'What we keep when you save your progress',
        list: [
          'Your WhatsApp number, used only to sign you in. We never send you WhatsApp messages.',
          'Your 4-digit PIN, stored scrambled (hashed), so nobody, not even us, can read it.',
          'A backup email, only if you add one.',
          'Your first name, country and language.',
          'The days you finish, your points, and the action and reflection you write at the end of each day.',
          'The Equip2Lead administrator can see your name, number, email, country and number of days done, to help you (for example with a forgotten PIN).',
        ],
      },
      {
        h: 'Daily reminders',
        p: 'If you turn reminders on, we keep the notification address your phone gives us, the hour you chose and your time zone. Turn them off at any time in Settings (⚙ on the Me page).',
      },
      {
        h: 'Circles',
        p: 'If you join a Circle, its members see your first name, your country flag, how many days you have done and your points. They do not see your number, email or what you write.',
      },
      {
        h: 'Videos and recordings',
        p: 'Videos in the Leaders tab are played by YouTube in its privacy-enhanced mode; YouTube may use cookies once you press play. If you record yourself saying your commitment, the recording stays on your phone: it is never uploaded.',
      },
      {
        h: 'Counting visits',
        p: 'We count visits and how many people start and finish lessons, so we can improve the app. Each count carries a random number for your phone, the lesson day, your language and the country you chose: never your name or number. We do not track you across other websites.',
      },
      {
        h: 'Organisations',
        p: 'If an organisation applies to add a plan, we keep the contact details it sends us to reply to the application.',
      },
      {
        h: 'Where your data is kept',
        p: 'The app runs on Vercel and stores data with Supabase. Both protect data in transit and at rest.',
      },
      {
        h: 'Young people',
        p: 'The app is for every age. If you are under 13, ask a parent or guardian before creating an account.',
      },
      {
        h: 'Your choices',
        list: [
          'Sign out at any time in Settings (⚙ on the Me page).',
          `To see or delete everything we keep about you, write to ${CONTACT} from your backup email, or send us your WhatsApp number. We delete it within 30 days.`,
        ],
      },
      {
        h: 'Changes',
        p: 'If we change how we use your data, we will update this page and the date at the top.',
      },
    ],
  },
  fr: {
    title: 'Confidentialité',
    intro:
      'L’application Equip2Lead est une application gratuite de leadership d’Equip2Lead (Dr Denis Ekobena). Nous gardons le moins possible d’informations sur vous, nous ne les vendons jamais et il n’y a pas de publicité.',
    updated: `Mise à jour : 16 décembre 2026`,
    back: 'Retour',
    sections: [
      {
        h: 'Sans compte',
        p: 'Vous pouvez utiliser l’application sans vous inscrire. Votre prénom, votre progression et ce que vous écrivez restent alors uniquement sur votre téléphone. Si vous videz votre navigateur ou changez de téléphone, tout est perdu. Nous recevons seulement les comptages anonymes décrits dans « Comptage des visites ».',
      },
      {
        h: 'Ce que nous gardons quand vous sauvegardez votre progression',
        list: [
          'Votre numéro WhatsApp, utilisé uniquement pour vous connecter. Nous ne vous envoyons jamais de messages WhatsApp.',
          'Votre code PIN à 4 chiffres, enregistré sous forme brouillée (hachée) : personne, même pas nous, ne peut le lire.',
          'Un e-mail de secours, seulement si vous en ajoutez un.',
          'Votre prénom, votre pays et votre langue.',
          'Les jours terminés, vos points, et l’action et la réflexion que vous écrivez à la fin de chaque jour.',
          'L’administrateur d’Equip2Lead peut voir votre prénom, votre numéro, votre e-mail, votre pays et le nombre de jours faits, pour vous aider (par exemple si vous oubliez votre code PIN).',
        ],
      },
      {
        h: 'Rappels quotidiens',
        p: 'Si vous activez les rappels, nous gardons l’adresse de notification fournie par votre téléphone, l’heure choisie et votre fuseau horaire. Désactivez-les à tout moment dans Réglages (⚙ sur la page Moi).',
      },
      {
        h: 'Cercles',
        p: 'Si vous rejoignez un Cercle, ses membres voient votre prénom, le drapeau de votre pays, le nombre de jours faits et vos points. Ils ne voient ni votre numéro, ni votre e-mail, ni ce que vous écrivez.',
      },
      {
        h: 'Vidéos et enregistrements',
        p: 'Les vidéos de l’onglet Leaders sont lues par YouTube en mode de confidentialité renforcée ; YouTube peut utiliser des cookies une fois que vous appuyez sur lecture. Si vous vous enregistrez en prononçant votre engagement, l’enregistrement reste sur votre téléphone : il n’est jamais envoyé.',
      },
      {
        h: 'Comptage des visites',
        p: 'Nous comptons les visites et le nombre de personnes qui commencent et terminent les leçons, pour améliorer l’application. Chaque comptage contient un numéro aléatoire pour votre téléphone, le jour de la leçon, votre langue et le pays choisi : jamais votre nom ni votre numéro. Nous ne vous suivons pas sur d’autres sites.',
      },
      {
        h: 'Organisations',
        p: 'Si une organisation propose un plan, nous gardons les coordonnées envoyées pour répondre à sa demande.',
      },
      {
        h: 'Où sont gardées vos données',
        p: 'L’application fonctionne sur Vercel et enregistre les données chez Supabase. Les deux protègent les données pendant le transfert et le stockage.',
      },
      {
        h: 'Les jeunes',
        p: 'L’application est pour tous les âges. Si vous avez moins de 13 ans, demandez l’accord d’un parent ou tuteur avant de créer un compte.',
      },
      {
        h: 'Vos choix',
        list: [
          'Déconnectez-vous à tout moment dans Réglages (⚙ sur la page Moi).',
          `Pour voir ou supprimer tout ce que nous gardons sur vous, écrivez à ${CONTACT} depuis votre e-mail de secours, ou envoyez-nous votre numéro WhatsApp. Nous supprimons tout sous 30 jours.`,
        ],
      },
      {
        h: 'Modifications',
        p: 'Si nous changeons l’usage de vos données, nous mettrons à jour cette page et la date en haut.',
      },
    ],
  },
  es: {
    title: 'Privacidad',
    intro:
      'La app Equip2Lead es una aplicación gratuita de liderazgo de Equip2Lead (Dr. Denis Ekobena). Guardamos lo mínimo sobre ti, nunca lo vendemos y no hay publicidad.',
    updated: `Actualizado: 16 de diciembre de 2026`,
    back: 'Volver',
    sections: [
      {
        h: 'Sin cuenta',
        p: 'Puedes usar la aplicación sin registrarte. Tu nombre, tu progreso y lo que escribes se guardan solo en tu teléfono. Solo recibimos los conteos anónimos descritos en «Conteo de visitas».',
      },
      {
        h: 'Lo que guardamos si guardas tu progreso',
        list: [
          'Tu número de WhatsApp, solo para iniciar sesión. Nunca te enviamos mensajes de WhatsApp.',
          'Tu PIN de 4 cifras, guardado cifrado (hash): nadie, ni nosotros, puede leerlo.',
          'Un correo de respaldo, solo si lo añades.',
          'Tu nombre, país e idioma.',
          'Los días completados, tus puntos y la acción y reflexión que escribes al final de cada día.',
          'El administrador de Equip2Lead puede ver tu nombre, número, correo, país y días completados, para ayudarte (por ejemplo, si olvidas tu PIN).',
        ],
      },
      { h: 'Recordatorios', p: 'Si activas los recordatorios, guardamos la dirección de notificación de tu teléfono, la hora elegida y tu zona horaria.' },
      { h: 'Círculos', p: 'Los miembros de tu Círculo ven tu nombre, la bandera de tu país, los días hechos y tus puntos; no ven tu número, correo ni lo que escribes.' },
      { h: 'Vídeos y grabaciones', p: 'Los vídeos se reproducen con YouTube en modo de privacidad mejorada. Si te grabas diciendo tu compromiso, la grabación se queda en tu teléfono.' },
      { h: 'Conteo de visitas', p: 'Contamos visitas y lecciones empezadas y terminadas para mejorar la aplicación. Cada conteo lleva un número aleatorio de tu teléfono, el día de la lección, tu idioma y el país elegido: nunca tu nombre ni tu número.' },
      { h: 'Dónde se guardan tus datos', p: 'La aplicación funciona en Vercel y guarda los datos en Supabase.' },
      { h: 'Jóvenes', p: 'Si tienes menos de 13 años, pide permiso a un padre, madre o tutor antes de crear una cuenta.' },
      { h: 'Tus opciones', list: [`Para ver o borrar tus datos, escribe a ${CONTACT}. Los borramos en 30 días.`] },
    ],
  },
};

export default function Privacy() {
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
        {CONTACT} · <Link href="/lead/terms" className="underline">{lang === 'fr' ? 'Conditions d’utilisation' : lang === 'es' ? 'Condiciones de uso' : 'Terms of use'}</Link> · <Link href="/lead/delete-account" className="underline">{lang === 'fr' ? 'Supprimer mon compte' : lang === 'es' ? 'Eliminar mi cuenta' : 'Delete my account'}</Link> · <Link href="/" className="underline">equip2lead.app</Link>
      </p>
    </main>
  );
}
