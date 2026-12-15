'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Baobab } from '@/components/lead/ui';
import type { Lang } from '@/lib/lead/i18n';
import { ta } from '@/lib/lead/i18n-app';
import { loadState } from '@/lib/lead/progress';
import { createClient } from '@/lib/supabase/client';

const ORANGE = '#F76707';
const LANG_LABEL: Record<Lang, string> = { en: 'English', fr: 'Français', es: 'Español' };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-extrabold text-[#6B5A4E]">{label}</span>
      {children}
    </label>
  );
}
const input = 'w-full rounded-2xl border-2 border-[#EFE6DD] bg-white px-4 py-3 text-[16px] font-bold outline-none focus:border-[#F76707]';

export default function Partners() {
  const [lang, setLang] = useState<Lang>('en');
  const [f, setF] = useState({ org_name: '', contact_name: '', email: '', phone: '', country: '', website: '', audience: '', plan_title: '', plan_summary: '', days: 7, lang: 'en' as Lang });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let l = loadState().lang as Lang | null;
    if (!l) {
      try {
        const saved = localStorage.getItem('e2l-landing-lang');
        if (saved === 'en' || saved === 'fr' || saved === 'es') l = saved;
      } catch {}
    }
    setLang(l ?? 'en');
    setF((x) => ({ ...x, lang: l ?? 'en' }));
  }, []);
  const s = ta(lang);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: k === 'days' ? Number(e.target.value) : e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(false);
    if (f.org_name.trim().length < 2 || f.contact_name.trim().length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) || f.plan_title.trim().length < 2 || f.plan_summary.trim().length < 10) {
      return setErr(true);
    }
    setBusy(true);
    const { error } = await createClient()
      .from('lead_partner_applications')
      .insert({
        ...f,
        org_name: f.org_name.trim(),
        contact_name: f.contact_name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim() || null,
        country: f.country.trim() || null,
        website: f.website.trim() || null,
        audience: f.audience.trim() || null,
        plan_title: f.plan_title.trim(),
        plan_summary: f.plan_summary.trim(),
      });
    setBusy(false);
    if (error) return setErr(true);
    setSent(true);
    window.scrollTo({ top: 0 });
  };

  return (
    <main className="min-h-screen bg-white px-5 pb-16 pt-6">
      <div className="mx-auto max-w-xl">
        <Link href="/lead/welcome" className="flex items-center gap-2 text-[18px] font-black" style={{ color: ORANGE }}>
          <Baobab size={34} /> Equip2Lead
        </Link>
        <h1 className="mt-6 text-[30px] font-black leading-tight">{s.pTitle}</h1>
        <p className="mt-3 text-[16px] font-semibold leading-relaxed text-[#6B5A4E]">{s.pBody}</p>

        {sent ? (
          <div className="mt-8 rounded-3xl bg-[#E6FCF5] p-6 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lead/art/zuri.webp" alt="" className="mx-auto h-28 w-auto" />
            <p className="mt-3 text-lg font-black text-[#0B7A5E]">{s.pThanks}</p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4">
            <Field label={`${s.pOrg} *`}>
              <input className={input} value={f.org_name} onChange={set('org_name')} maxLength={120} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`${s.pContact} *`}>
                <input className={input} value={f.contact_name} onChange={set('contact_name')} maxLength={120} />
              </Field>
              <Field label={`${s.pEmail} *`}>
                <input className={input} type="email" value={f.email} onChange={set('email')} maxLength={200} />
              </Field>
              <Field label={s.pPhone}>
                <input className={input} type="tel" value={f.phone} onChange={set('phone')} maxLength={30} />
              </Field>
              <Field label={s.pCountry}>
                <input className={input} value={f.country} onChange={set('country')} maxLength={60} />
              </Field>
            </div>
            <Field label={s.pWebsite}>
              <input className={input} value={f.website} onChange={set('website')} maxLength={200} />
            </Field>
            <Field label={s.pAudience}>
              <input className={input} value={f.audience} onChange={set('audience')} maxLength={500} />
            </Field>
            <Field label={`${s.pPlanTitle} *`}>
              <input className={input} value={f.plan_title} onChange={set('plan_title')} maxLength={120} />
            </Field>
            <Field label={`${s.pPlanSummary} *`}>
              <textarea className={`${input} min-h-[120px]`} value={f.plan_summary} onChange={set('plan_summary')} maxLength={2000} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={s.pDays}>
                <select className={input} value={f.days} onChange={set('days')}>
                  {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={s.pLang}>
                <select className={input} value={f.lang} onChange={set('lang')}>
                  {(['en', 'fr', 'es'] as Lang[]).map((l) => (
                    <option key={l} value={l}>
                      {LANG_LABEL[l]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {err && <p className="rounded-2xl bg-[#FFF0F0] px-4 py-3 text-sm font-extrabold text-[#C92A2A]">{s.pError}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-2xl px-5 py-4 text-[17px] font-black uppercase tracking-wider text-white disabled:opacity-60"
              style={{ background: ORANGE, boxShadow: '0 4px 0 #C2540A' }}
            >
              {busy ? '…' : s.pSend}
            </button>
            <p className="text-center text-[13px] font-bold text-[#AFA69C]">
              <Link href="/lead/privacy" className="underline underline-offset-4">🔒 {ta(lang).privacy}</Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
