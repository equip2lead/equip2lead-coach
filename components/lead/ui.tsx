'use client';

import type { ReactNode } from 'react';

export const PATH_COLORS = ['#F97316', '#0E9F8E', '#7C3AED'];
export const GOLD = '#F5B700';

/** Renders **bold** inside lesson text. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <strong key={i} className="font-bold text-[#2B211C]">
            {p}
          </strong>
        ) : (
          <span key={i}>{p.replace(/\*/g, '')}</span>
        )
      )}
    </>
  );
}

export function Button({
  children,
  onClick,
  disabled,
  variant = 'primary',
  color = PATH_COLORS[0],
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'ghost' | 'outline';
  color?: string;
  type?: 'button' | 'submit';
}) {
  const base =
    'w-full rounded-2xl px-5 py-4 text-base font-bold tracking-wide transition active:translate-y-[2px] disabled:opacity-40 disabled:active:translate-y-0';
  if (variant === 'ghost')
    return (
      <button type={type} onClick={onClick} disabled={disabled} className={`${base} text-[#8A7B70]`}>
        {children}
      </button>
    );
  if (variant === 'outline')
    return (
      <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`${base} border-2 border-[#EADFD5] bg-white text-[#2B211C] shadow-[0_3px_0_#EADFD5]`}
      >
        {children}
      </button>
    );
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} text-white`}
      style={{ background: color, boxShadow: `0 4px 0 ${shade(color)}` }}
    >
      {children}
    </button>
  );
}

/** A darker version of a hex colour, for the 3D button edge. */
export function shade(hex: string, f = 0.78) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border-2 border-[#F1E6DC] bg-white p-5 shadow-[0_3px_0_#F1E6DC] ${className}`}>
      {children}
    </div>
  );
}

/** The baobab mark used across the app. */
// "Rising Baobab" mark from the V3 design: baobab inside an open sunrise ring.
const CROWN =
  'M8 31 C10 25 17 23 23 25 C25 19 33 16 39 18 C43 12 56 12 60 18 C66 16 74 19 77 25 C83 23 90 25 92 31 C86 33 80 32 76 31 C70 33 64 31 60 30 C54 32 46 32 40 30 C34 32 28 33 23 31 C16 33 11 33 8 31 Z';
const BRANCHES: [string, number][] = [
  ['M44 42 C40 36 32 34 20 33', 4.6],
  ['M46 41 C43 34 38 29 30 25', 4],
  ['M50 40 C49 33 48 28 47 22', 4],
  ['M54 41 C57 34 62 29 70 25', 4],
  ['M56 42 C60 36 68 34 80 33', 4.6],
];
const TRUNK = 'M38 80 C35 70 35 60 38 52 C40 47 42 44 43 40 L57 40 C58 44 60 47 62 52 C65 60 65 70 62 80 Z';

export function Baobab({
  size = 40,
  ring = '#F76707',
  crown = '#2B8A3E',
  trunk = '#5C3317',
  label,
}: {
  size?: number;
  ring?: string;
  crown?: string;
  trunk?: string;
  label?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle cx="50" cy="50" r="46" fill="none" stroke={ring} strokeWidth="4.2" strokeLinecap="round" strokeDasharray="248 41" transform="rotate(70 50 50)" />
      <g transform="translate(10,6) scale(0.8)">
        <path d={CROWN} fill={crown} />
        {BRANCHES.map(([d, w]) => (
          <path key={d} d={d} stroke={trunk} strokeWidth={w} strokeLinecap="round" fill="none" />
        ))}
        <path d={TRUNK} fill={trunk} />
      </g>
    </svg>
  );
}

/** The weaver bird guide from the V3 design. */
export function WeaverBird({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round((size * 40) / 56)} viewBox="-30 -22 56 40" aria-hidden>
      <path d="M12 4 L22 11 L13 9 Z" fill="#E67700" />
      <ellipse cx="0" cy="0" rx="14" ry="11" fill="#FAB005" />
      <path d="M-4 -2 Q6 -10 14 2 Q6 6 -4 -2Z" fill="#E67700" />
      <circle cx="-11" cy="-9" r="8" fill="#FAB005" />
      <path d="M-19 -12 Q-12 -18 -6 -10 Q-10 -4 -18 -6 Z" fill="#2D1B0E" />
      <circle cx="-12" cy="-10" r="2.2" fill="#FFFFFF" />
      <circle cx="-12.5" cy="-10" r="1.1" fill="#000000" />
      <path d="M-19 -8 L-27 -6 L-19 -4 Z" fill="#E8590C" />
      <path d="M-3 10 v5 M3 10 v5" stroke="#E8590C" strokeWidth="1.6" />
    </svg>
  );
}


/** The learner's baobab at one of five stages: 0 seed, 1 sprout, 2 sapling, 3 young tree, 4 baobab. */
export function GrowingBaobab({ stage, size = 120 }: { stage: number; size?: number }) {
  const ground = <ellipse cx="60" cy="104" rx="40" ry="7" fill="#8B5A2B" opacity=".3" />;
  let tree: ReactNode = null;
  if (stage <= 0) tree = <ellipse cx="60" cy="99" rx="8" ry="5.5" fill="#8B5A2B" />;
  else if (stage === 1)
    tree = (
      <>
        <path d="M60 104 V80" stroke="#2B8A3E" strokeWidth="3.4" />
        <path d="M60 86 Q46 76 41 86 Q51 93 60 86Z M60 80 Q73 68 79 78 Q69 88 60 80Z" fill="#51CF66" />
      </>
    );
  else if (stage === 2)
    tree = (
      <>
        <path d="M56 104 Q57 80 60 58 Q63 80 64 104Z" fill="#8B5A2B" />
        <path d="M60 64 Q40 48 31 60 Q45 70 60 64Z M60 58 Q78 40 90 52 Q76 64 60 58Z M60 56 Q55 36 64 33 Q67 47 60 56Z" fill="#40C057" />
      </>
    );
  else {
    const s = stage === 3 ? 0.68 : 1.05;
    tree = (
      <g transform={`translate(${60 - 50 * s},${104 - 80 * s}) scale(${s})`}>
        <path d={CROWN} fill="#2B8A3E" />
        <path d={CROWN} fill="#51CF66" opacity=".55" transform="translate(6 -2) scale(.88)" />
        {BRANCHES.map(([d, w]) => (
          <path key={d} d={d} stroke="#8B5A2B" strokeWidth={w} strokeLinecap="round" fill="none" />
        ))}
        <path d={TRUNK} fill="#8B5A2B" />
      </g>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 120 110" aria-hidden>
      {ground}
      {tree}
    </svg>
  );
}
