'use client';

import { useState } from 'react';
import { COUNTRIES, LANGS, flag, t, type Lang } from '@/lib/lead/i18n';
import { Baobab, Button } from './ui';

export default function Onboarding({
  onDone,
}: {
  onDone: (v: { lang: Lang; country: string; name: string }) => void;
}) {
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<Lang>('en');
  const [country, setCountry] = useState('');
  const [name, setName] = useState('');
  const s = t(lang);

  return (
    <div className="flex min-h-screen flex-col px-6 pb-8 pt-10">
      <div className="mb-8 flex items-center gap-3">
        <Baobab size={44} />
        <div>
          <div className="text-xl font-extrabold text-[#2B211C]">Equip2Lead</div>
          <div className="text-sm font-semibold text-[#F97316]">{s.appName}</div>
        </div>
      </div>

      <div className="mb-6 flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-2 flex-1 rounded-full ${i <= step ? 'bg-[#F97316]' : 'bg-[#F1E6DC]'}`} />
        ))}
      </div>

      {step === 0 && (
        <section className="flex flex-1 flex-col">
          <h1 className="mb-5 text-2xl font-extrabold">{s.chooseLang}</h1>
          <div className="space-y-3">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`flex w-full items-center justify-between rounded-2xl border-2 bg-white px-5 py-4 text-left text-lg font-bold transition ${
                  lang === l.code ? 'border-[#F97316] shadow-[0_3px_0_#F97316]' : 'border-[#F1E6DC] shadow-[0_3px_0_#F1E6DC]'
                }`}
              >
                <span>{l.label}</span>
                <span className="text-base font-semibold text-[#8A7B70]">{l.hello}!</span>
              </button>
            ))}
          </div>
          <div className="mt-auto pt-8">
            <Button onClick={() => setStep(1)}>{s.next}</Button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="flex flex-1 flex-col">
          <h1 className="mb-5 text-2xl font-extrabold">{s.chooseCountry}</h1>
          <div className="grid max-h-[55vh] grid-cols-1 gap-2 overflow-y-auto pr-1">
            {COUNTRIES.map((c) => (
              <button
                key={c.code}
                onClick={() => setCountry(c.code)}
                className={`flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left font-semibold transition ${
                  country === c.code ? 'border-[#F97316] bg-[#FFF1E6]' : 'border-[#F1E6DC]'
                }`}
              >
                <span className="text-2xl leading-none">{flag(c.code)}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-auto space-y-2 pt-6">
            <Button onClick={() => setStep(2)} disabled={!country}>
              {s.next}
            </Button>
            <Button variant="ghost" onClick={() => setStep(0)}>
              {s.back}
            </Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <form
          className="flex flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            onDone({ lang, country, name: name.trim() });
          }}
        >
          <h1 className="mb-5 text-2xl font-extrabold">{s.yourName}</h1>
          <input
            autoFocus
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder={s.namePlaceholder}
            className="w-full rounded-2xl border-2 border-[#F1E6DC] bg-white px-5 py-4 text-lg font-semibold text-[#2B211C] outline-none placeholder:text-[#C2B4A8] focus:border-[#F97316]"
          />
          <div className="mt-auto space-y-2 pt-8">
            <Button type="submit">{s.start}</Button>
            <Button variant="ghost" onClick={() => setStep(1)}>
              {s.back}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
