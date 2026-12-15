'use client';

import { useMemo, useRef } from 'react';
import { getCountries } from 'libphonenumber-js/min';
import { dialCode } from '@/lib/lead/account';
import { flag, SUGGESTED_COUNTRIES } from '@/lib/lead/i18n';

export function PinBoxes({ value, onChange, label, autoFocus }: { value: string; onChange: (v: string) => void; label: string; autoFocus?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-extrabold text-[#6B5A4E]">{label}</span>
      <div className="relative" onClick={() => ref.current?.focus()}>
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={4}
          autoFocus={autoFocus}
          aria-label={label}
          className="absolute inset-0 h-full w-full opacity-0"
        />
        <div className="flex gap-3" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-2xl font-black"
              style={{ borderColor: value.length === i ? '#F76707' : '#EFE6DD', boxShadow: '0 3px 0 #EFE6DD' }}
            >
              {value[i] ? '•' : ''}
            </span>
          ))}
        </div>
      </div>
    </label>
  );
}

/** Phone number with a tappable country code, so any number (any country) can be used on any phone. */
export function PhoneInput({
  country,
  value,
  onChange,
  onCountry,
  label,
  hint,
}: {
  country: string | null;
  value: string;
  onChange: (v: string) => void;
  onCountry?: (c: string) => void;
  label: string;
  hint?: string;
}) {
  const options = useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([typeof navigator !== 'undefined' ? navigator.language : 'en'], { type: 'region' });
    } catch {}
    const all = getCountries().map((c) => ({ c, n: names?.of(c) ?? c }));
    all.sort((a, b) => a.n.localeCompare(b.n));
    const top = SUGGESTED_COUNTRIES.map((c) => all.find((x) => x.c === c)).filter(Boolean) as { c: string; n: string }[];
    return [...top, ...all.filter((x) => !SUGGESTED_COUNTRIES.includes(x.c))];
  }, []);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-extrabold text-[#6B5A4E]">{label}</span>
      <div className="flex items-center overflow-hidden rounded-2xl border-2 border-[#EFE6DD] bg-white focus-within:border-[#F76707]">
        <span className="relative flex items-center gap-1 border-r-2 border-[#EFE6DD] px-3 py-3.5 text-base font-extrabold">
          {country ? flag(country) : '🌍'} {dialCode(country) || '+'}
          {onCountry && <span className="text-xs text-[#AFA69C]">▾</span>}
          {onCountry && (
            <select
              aria-label="Country code"
              value={country ?? ''}
              onChange={(e) => onCountry(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              {options.map((o, i) => (
                <option key={o.c + i} value={o.c}>
                  {o.n} ({dialCode(o.c)})
                </option>
              ))}
            </select>
          )}
        </span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          inputMode="tel"
          autoComplete="tel"
          className="min-w-0 flex-1 px-3 py-3.5 text-lg font-bold outline-none"
          placeholder="6 70 00 00 00"
        />
      </div>
      {hint && <span className="mt-1.5 block text-[13px] font-semibold text-[#8A7B70]">{hint}</span>}
    </label>
  );
}
