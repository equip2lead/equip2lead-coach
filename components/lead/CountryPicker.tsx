'use client';

import { useMemo, useState } from 'react';
import {
  COUNTRY_CODES,
  SUGGESTED_COUNTRIES,
  countryName,
  flag,
  plain,
  type Lang,
  type Strings,
} from '@/lib/lead/i18n';

const OTHER_LANGS: Lang[] = ['en', 'fr', 'es'];

export default function CountryPicker({
  lang,
  s,
  value,
  onChange,
}: {
  lang: Lang;
  s: Strings;
  value: string;
  onChange: (code: string) => void;
}) {
  const [q, setQ] = useState('');

  // Each country with its name in the chosen language, plus a search key that
  // also holds the English, French and Spanish names ("Cameroon", "Cameroun", "Camerún").
  const all = useMemo(() => {
    const collator = new Intl.Collator(lang);
    return COUNTRY_CODES.map((code) => ({
      code,
      name: countryName(code, lang),
      key: plain([code, ...OTHER_LANGS.map((l) => countryName(code, l))].join(' ')),
    })).sort((a, b) => collator.compare(a.name, b.name));
  }, [lang]);

  const query = plain(q.trim());
  const matches = query ? all.filter((c) => c.key.includes(query)) : all;
  const suggested = query ? [] : SUGGESTED_COUNTRIES.map((code) => all.find((c) => c.code === code)!).filter(Boolean);

  const row = (c: { code: string; name: string }, k: string) => (
    <button
      key={k}
      type="button"
      onClick={() => onChange(c.code)}
      className={`flex w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3 text-left font-semibold transition ${
        value === c.code ? 'border-[#F97316] bg-[#FFF1E6]' : 'border-[#F1E6DC]'
      }`}
    >
      <span className="text-2xl leading-none">{flag(c.code)}</span>
      <span className="flex-1">{c.name}</span>
      {value === c.code && <span className="text-[#F97316]">✓</span>}
    </button>
  );

  const label = (text: string) => (
    <div className="px-1 pb-1 pt-3 text-xs font-extrabold uppercase tracking-wider text-[#B9AA9D]">{text}</div>
  );

  return (
    <div className="flex flex-col">
      <div className="relative mb-2">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#B9AA9D]" aria-hidden>
          🔍
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={s.searchCountry}
          aria-label={s.searchCountry}
          className="w-full rounded-2xl border-2 border-[#F1E6DC] bg-white py-3.5 pl-11 pr-4 text-base font-semibold text-[#2B211C] outline-none placeholder:text-[#C2B4A8] focus:border-[#F97316]"
        />
      </div>

      {value && !query && (
        <div className="mb-1 rounded-2xl bg-[#FFF1E6] px-4 py-2 text-sm font-bold text-[#C2410C]">
          {flag(value)} {countryName(value, lang)}
        </div>
      )}

      <div className="max-h-[48vh] space-y-2 overflow-y-auto pr-1">
        {suggested.length > 0 && (
          <>
            {label(s.suggested)}
            {suggested.map((c) => row(c, 's-' + c.code))}
            {label(s.allCountries)}
          </>
        )}
        {matches.map((c) => row(c, c.code))}
        {matches.length === 0 && <p className="px-1 py-6 text-center font-semibold text-[#8A7B70]">{s.noCountry}</p>}
      </div>
    </div>
  );
}
