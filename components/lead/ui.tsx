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
export function Baobab({ size = 40, color = '#F97316' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="31" fill={color} />
      <path
        d="M14 26c3-7 10-10 18-10s15 3 18 10c-3 2-7 3-11 2 1 3-1 5-4 5h-6c-3 0-5-2-4-5-4 1-8 0-11-2z"
        fill="#fff"
      />
      <path d="M28 33h8l2 17c.2 2-1 3-3 3h-6c-2 0-3.2-1-3-3z" fill="#fff" />
      <path d="M22 53h20" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
