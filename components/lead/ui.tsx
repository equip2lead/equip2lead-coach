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
// Baobab silhouette: swollen trunk, short stubby branches, wide flat crown.
const BAOBAB_CROWN =
  'M8 25c-3.2-.4-4.6-3.8-2.4-6 .3-3.3 3.8-5 6.6-3.6 1.6-3.4 6-4.4 8.8-2 2-3 6.6-3.5 9.2-1 2.6-2.5 7.2-2 9.2 1 2.8-2.4 7.2-1.4 8.8 2 2.8-1.4 6.3.3 6.6 3.6 2.2 2.2.8 5.6-2.4 6-1.6 2.6-5.2 3.2-7.4 1.4-2.2 1.8-5.6 1.6-7.4-.4-2 2-5.4 2-7.4 0-1.8 2-5.2 2.2-7.4.4-2.2 1.8-5.8 1.2-7.4-1.4z';
const BAOBAB_TRUNK =
  'M25 27.5c2 1.4 3.8 2.4 4.6 4.2l.6-4.6c.2-.9 1.4-1.1 1.8-.1.6 1.6 1 3.4 1.2 4.6.3-1.4.8-3 1.5-4.4.4-.9 1.6-.6 1.7.3l.4 4.3c.9-1.7 2.7-2.8 4.6-4.1.8-.5 1.6.4 1.1 1.2-1.5 2.4-3.1 4.6-3.6 7.4-.6 3.6.1 9.2 1.6 14.6.3 1.1-.5 2.1-1.6 2.1H27.6c-1.1 0-1.9-1-1.6-2.1 1.5-5.4 2.2-11 1.6-14.6-.5-2.8-2.1-5-3.6-7.4-.5-.8.3-1.7 1-1.3z';

export function Baobab({ size = 40, color = '#F97316' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="31" fill={color} />
      <path d={BAOBAB_CROWN} fill="#fff" transform="translate(0 2)" />
      <path d={BAOBAB_TRUNK} fill="#fff" transform="translate(0 2)" />
    </svg>
  );
}

/** Large painted-style baobab at sunrise, for the landing page. */
export function BaobabScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 260" className={className} role="img" aria-label="Baobab tree at sunrise">
      <defs>
        <linearGradient id="e2l-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE8D1" />
          <stop offset="1" stopColor="#FFF8F1" />
        </linearGradient>
        <linearGradient id="e2l-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9A5B34" />
          <stop offset=".55" stopColor="#B8743F" />
          <stop offset="1" stopColor="#7E4626" />
        </linearGradient>
      </defs>
      <rect width="360" height="260" rx="28" fill="url(#e2l-sky)" />
      <circle cx="292" cy="78" r="40" fill="#FDBA74" />
      <circle cx="292" cy="78" r="26" fill="#FB923C" />
      {/* hills */}
      <path d="M0 210c50-26 110-30 170-14s120 12 190-12v76H0z" fill="#FCD9A8" />
      <path d="M0 226c70-18 140-14 200 0s110 8 160-6v40H0z" fill="#F5B700" opacity=".55" />
      {/* the tree, scaled up from the logo shapes */}
      <g transform="translate(77 50) scale(3.2)">
        <path d={BAOBAB_TRUNK} fill="url(#e2l-trunk)" />
        <path d={BAOBAB_CROWN} fill="#2F9E44" />
        <path d={BAOBAB_CROWN} fill="#51CF66" transform="translate(4 -1.5) scale(.86)" opacity=".7" />
      </g>
      <ellipse cx="180" cy="219" rx="78" ry="7" fill="#7E4626" opacity=".2" />
      {/* small people under the tree: leading together */}
      <g fill="#2B211C">
        <circle cx="112" cy="207" r="5" /><rect x="107.5" y="213" width="10" height="19" rx="5" />
        <circle cx="250" cy="205" r="5" fill="#0E9F8E" /><rect x="245.5" y="211" width="10" height="21" rx="5" fill="#0E9F8E" />
        <circle cx="267" cy="212" r="4" fill="#7C3AED" /><rect x="263.5" y="217" width="8" height="15" rx="4" fill="#7C3AED" />
      </g>
      {/* birds */}
      <path d="M60 60q6-6 12 0q6-6 12 0M92 44q5-5 10 0q5-5 10 0" stroke="#2B211C" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
