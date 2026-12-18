// Small shared helpers for the animated lessons.
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
/** 0 → 1 from `at` over `dur` seconds */
export const ramp = (t: number, at: number, dur = 0.6) => ease(clamp((t - at) / dur));
/** pop-in with a little overshoot: 0 → 1.15 → 1 */
export const pop = (t: number, at: number) => {
  const x = clamp((t - at) / 0.45);
  return x === 0 ? 0 : x < 0.6 ? (x / 0.6) * 1.15 : 1.15 - 0.15 * ((x - 0.6) / 0.4);
};
/** visible between `a` and `b` (fades in/out over `f` seconds) */
export const between = (t: number, a: number, b: number, f = 0.7) => ramp(t, a - f / 2, f) * (1 - ramp(t, b - f / 2, f));

export const FONT = 'Nunito, system-ui, sans-serif';
export const ZURI = '/lead/art/scenes/p1d2/zuri.webp';

export function Chip({ text, x, y, s = 1, fill = '#F76707', size = 15, o = 1, rot = 0 }: { text: string; x: number; y: number; s?: number; fill?: string; size?: number; o?: number; rot?: number }) {
  if (s <= 0 || o <= 0) return null;
  const w = Math.max(54, text.length * size * 0.6 + 22);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-w / 2 + 2} y={-size + 2} width={w} height={size * 2} rx={size * 0.5} fill="#000" opacity="0.18" />
      <rect x={-w / 2} y={-size} width={w} height={size * 2} rx={size * 0.5} fill={fill} />
      <text y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight="800" fill="#fff" fontFamily={FONT}>{text}</text>
    </g>
  );
}

/** a red line drawn across a chip of the same text and size */
export function Strike({ text, x, y, size = 15, p }: { text: string; x: number; y: number; size?: number; p: number }) {
  if (p <= 0) return null;
  const half = Math.max(54, text.length * size * 0.6 + 22) / 2;
  return <line x1={x - half} y1={y} x2={x - half + 2 * half * p} y2={y} stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />;
}

export function Glow({ id }: { id: string }) {
  return (
    <radialGradient id={id} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFE58F" stopOpacity="0.95" />
      <stop offset="100%" stopColor="#FFE58F" stopOpacity="0" />
    </radialGradient>
  );
}

export function Zuri({ t, at, x, y, size = 104 }: { t: number; at: number; x: number; y: number; size?: number }) {
  const s = pop(t, at);
  if (s === 0) return null;
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 4) * 4}) scale(${s})`}>
      <image href={ZURI} x={-size / 2} y={-size * 0.48} width={size} height={size * 0.95} />
    </g>
  );
}

export function Confetti({ t, at, x, y }: { t: number; at: number; x: number; y: number }) {
  const p = t - at;
  if (p <= 0 || p > 2.4) return null;
  return (
    <g>
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const r = 30 + 150 * clamp(p / 1.8);
        const cx = x + Math.cos(a) * r;
        const cy = y + Math.sin(a) * r * 0.7 + p * 20;
        return <rect key={i} x={cx} y={cy} width="8" height="12" rx="2" fill={['#F76707', '#FFD15C', '#1A7F43', '#6741D9'][i % 4]} opacity={1 - clamp((p - 1.4) / 0.8)} transform={`rotate(${t * 120 + i * 20},${cx},${cy})`} />;
      })}
    </g>
  );
}

/** preload a scene's pictures so nothing pops in late */
export function preload(srcs: string[]) {
  if (typeof window === 'undefined') return;
  srcs.forEach((src) => {
    const i = new Image();
    i.src = src;
  });
}

/** a cut-out person standing on the bottom edge: centre x, height H, natural size w×h */
export function Fig({ href, w, h, x, H, s = 1, o = 1, y = 380 }: { href: string; w: number; h: number; x: number; H: number; s?: number; o?: number; y?: number }) {
  if (s <= 0 || o <= 0.01) return null;
  const W = (w / h) * H;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <image href={href} x={-W / 2} y={-H} width={W} height={H} />
    </g>
  );
}

/** a background picture that fills the frame */
export function Bg({ href, o = 1 }: { href: string; o?: number }) {
  if (o <= 0.01) return null;
  return <image href={href} x="0" y="0" width="740" height="380" preserveAspectRatio="xMidYMid slice" opacity={o} />;
}

/** falling rain */
export function Rain({ t, o = 1 }: { t: number; o?: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {Array.from({ length: 40 }, (_, i) => {
        const x = (i * 97 + t * 260) % 800 - 30;
        const y = (i * 53 + t * 700) % 420 - 20;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 22} stroke="#CFE3F5" strokeWidth="2" opacity="0.6" />;
      })}
    </g>
  );
}

/** a full-screen picture with a slow camera move (zoom from z0 to z1 between a and b, around fx,fy) */
export function Shot({ href, t, a, b, o = 1, z0 = 1, z1 = 1.07, fx = 370, fy = 190 }: { href: string; t: number; a: number; b: number; o?: number; z0?: number; z1?: number; fx?: number; fy?: number }) {
  if (o <= 0.01) return null;
  const k = clamp((t - a) / Math.max(1, b - a));
  const z = z0 + (z1 - z0) * k;
  return (
    <g opacity={o} transform={`translate(${fx},${fy}) scale(${z}) translate(${-fx},${-fy})`}>
      <image href={href} x="0" y="0" width="740" height="380" preserveAspectRatio="xMidYMid slice" />
    </g>
  );
}

/** a soft dark band at the top or bottom so labels stay readable on a full picture */
export function Band({ at = 'bottom', o = 1 }: { at?: 'top' | 'bottom'; o?: number }) {
  if (o <= 0.01) return null;
  const id = `band-${at}`;
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id={id} x1="0" y1={at === 'top' ? '0' : '1'} x2="0" y2={at === 'top' ? '1' : '0'}>
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y={at === 'top' ? 0 : 250} width="740" height="130" fill={`url(#${id})`} />
    </g>
  );
}
