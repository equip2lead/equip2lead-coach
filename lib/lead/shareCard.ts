'use client';

import type { Lang } from './i18n';

// Builds a 1080×1350 "progress picture" for WhatsApp Status / Instagram, then shares or downloads it.

const T: Record<Lang, { day: (d: number) => string; path: string; streak: (n: number) => string; of: (n: number) => string; tag: string }> = {
  en: { day: (d) => `Day ${d} complete!`, path: 'Path complete!', streak: (n) => `${n}-day streak`, of: (n) => `${n} of 21 days`, tag: 'Everyone can lead.' },
  fr: { day: (d) => `Jour ${d} terminé !`, path: 'Parcours terminé !', streak: (n) => `${n} jour${n > 1 ? 's' : ''} de suite`, of: (n) => `${n} jour${n > 1 ? 's' : ''} sur 21`, tag: 'Tout le monde peut diriger.' },
  es: { day: (d) => `¡Día ${d} completado!`, path: '¡Recorrido completado!', streak: (n) => `Racha de ${n} días`, of: (n) => `${n} de 21 días`, tag: 'Todos pueden liderar.' },
};

function img(src: string) {
  return new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
}
function pill(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export async function makeShareCard(o: {
  lang: Lang;
  day: number;
  daysDone: number;
  streak: number;
  name: string;
  stage: number;
  color: string;
}): Promise<Blob | null> {
  const t = T[o.lang];
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  if (!c) return null;
  try {
    await document.fonts?.ready;
  } catch {}
  const F = 'Nunito, system-ui, sans-serif';

  // background
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FFF6EC');
  g.addColorStop(1, '#FFE2C2');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const rg = c.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520);
  rg.addColorStop(0, 'rgba(255,255,255,0.95)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = rg;
  c.fillRect(0, 0, W, H);

  // brand
  try {
    const logo = await img('/lead/icon-192.png');
    c.drawImage(logo, 80, 70, 84, 84);
  } catch {}
  c.fillStyle = '#2D1B0E';
  c.font = `900 50px ${F}`;
  c.textBaseline = 'middle';
  c.fillText('Equip', 184, 113);
  const w1 = c.measureText('Equip').width;
  c.fillStyle = '#F76707';
  c.fillText('2', 184 + w1, 113);
  c.fillStyle = '#2D1B0E';
  c.fillText('Lead', 184 + w1 + c.measureText('2').width, 113);

  // title
  c.textAlign = 'center';
  c.fillStyle = o.color;
  c.font = `900 92px ${F}`;
  c.fillText(o.day % 7 === 0 ? t.path : t.day(o.day), W / 2, 270);
  if (o.name) {
    c.fillStyle = '#6B5A4E';
    c.font = `800 46px ${F}`;
    c.fillText(o.name, W / 2, 360);
  }

  // the baobab (white background art, blended on the glow)
  try {
    const art = await img(`/lead/art/complete-${Math.max(0, Math.min(4, o.stage))}.webp`);
    c.globalCompositeOperation = 'multiply';
    c.drawImage(art, (W - 700) / 2, 400, 700, 700);
    c.globalCompositeOperation = 'source-over';
  } catch {}

  // chips
  const chips = [`🔥 ${t.streak(o.streak)}`, `🌳 ${t.of(o.daysDone)}`];
  c.font = `900 42px ${F}`;
  const widths = chips.map((x) => c.measureText(x).width + 70);
  let x = (W - (widths[0] + widths[1] + 30)) / 2;
  chips.forEach((txt, i) => {
    c.fillStyle = '#FFFFFF';
    pill(c, x, 1110, widths[i], 92, 46);
    c.fill();
    c.fillStyle = '#2D1B0E';
    c.textAlign = 'left';
    c.fillText(txt, x + 35, 1157);
    x += widths[i] + 30;
  });

  // footer
  c.textAlign = 'center';
  c.fillStyle = '#2D1B0E';
  c.font = `900 44px ${F}`;
  c.fillText(t.tag, W / 2, 1260);
  c.fillStyle = '#D9480F';
  c.font = `900 40px ${F}`;
  c.fillText('equip2lead.app', W / 2, 1312);

  return new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));
}

/** Opens the phone's share sheet with the picture, or downloads it where sharing files isn't supported. */
export async function shareOrDownload(blob: Blob, filename: string, text: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([blob], filename, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], text });
      return 'shared';
    } catch {
      return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

// ── Quote card: the day's takeaway (or proverb) as a 1080×1920 picture for WhatsApp/Instagram Status ──

const Q: Record<Lang, { seed: string; proverb: string; day: (d: number) => string; join: string; text: string }> = {
  en: { seed: 'Seed for today', proverb: 'Proverb of the day', day: (d) => `Day ${d} of 21`, join: 'Free · 5 minutes a day', text: 'Today’s leadership lesson from Equip2Lead. Free, 5 minutes a day:' },
  fr: { seed: 'La graine du jour', proverb: 'Le proverbe du jour', day: (d) => `Jour ${d} sur 21`, join: 'Gratuit · 5 minutes par jour', text: 'La leçon de leadership du jour sur Equip2Lead. Gratuit, 5 minutes par jour :' },
  es: { seed: 'La semilla de hoy', proverb: 'El proverbio del día', day: (d) => `Día ${d} de 21`, join: 'Gratis · 5 minutos al día', text: 'La lección de liderazgo de hoy en Equip2Lead. Gratis, 5 minutos al día:' },
};

/** "So remember: X. Y. Ask yourself: …" → "X. Y." (the part worth sharing). */
export function takeaway(closing: string) {
  let s = closing.replace(/\*\*|__/g, '');
  s = s.split(/\s(?:Ask yourself|Demandez-vous|Pregúntese|Pregúntate)\b/)[0];
  s = s.replace(/^(So remember|Remember|Retenez ceci|Souvenez-vous|Recuerde|Recuerda)\s*:\s*/i, '');
  s = s.trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function wrap(c: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (c.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(v * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export async function makeQuoteCard(o: { lang: Lang; day: number; kind: 'seed' | 'proverb'; text: string; origin?: string | null; color: string }): Promise<Blob | null> {
  const t = Q[o.lang];
  const W = 1080, H = 1920;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  if (!c) return null;
  try {
    await document.fonts?.ready;
  } catch {}
  const F = 'Nunito, system-ui, sans-serif';

  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, o.color);
  g.addColorStop(1, shade(o.color, 0.62));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // soft circles
  c.fillStyle = 'rgba(255,255,255,0.07)';
  c.beginPath(); c.arc(W - 80, 260, 320, 0, 7); c.fill();
  c.beginPath(); c.arc(120, H - 220, 380, 0, 7); c.fill();

  // brand
  c.textBaseline = 'middle';
  try {
    const logo = await img('/lead/icon-192.png');
    c.drawImage(logo, 90, 130, 96, 96);
  } catch {}
  c.fillStyle = '#FFFFFF';
  c.font = `900 56px ${F}`;
  c.textAlign = 'left';
  c.fillText('Equip2Lead', 210, 180);

  // label pill
  const label = `${o.kind === 'seed' ? '🌱 ' + t.seed : '🌍 ' + t.proverb} · ${t.day(o.day)}`;
  c.font = `900 40px ${F}`;
  const lw = c.measureText(label).width + 70;
  c.fillStyle = 'rgba(255,255,255,0.2)';
  pill(c, 90, 330, lw, 84, 42);
  c.fill();
  c.fillStyle = '#FFFFFF';
  c.fillText(label, 125, 373);

  // the words: largest size that fits
  let size = 92, lines: string[] = [];
  for (; size >= 52; size -= 4) {
    c.font = `${o.kind === 'proverb' ? 'italic 800' : '900'} ${size}px ${o.kind === 'proverb' ? 'Georgia, serif' : F}`;
    lines = wrap(c, o.text, W - 200);
    if (lines.length * size * 1.25 < 900) break;
  }
  const lh = size * 1.25;
  let y = 560 + (900 - lines.length * lh) / 2;
  c.fillStyle = '#FFFFFF';
  for (const l of lines) {
    c.fillText(l, 100, y + lh / 2);
    y += lh;
  }
  if (o.origin) {
    c.font = `900 40px ${F}`;
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.fillText(`— ${o.origin}`, 100, y + 50);
  }

  // Zuri
  try {
    const z = await img('/lead/art/zuri.webp');
    c.drawImage(z, W - 330, H - 560, 240, 240 * (z.height / z.width));
  } catch {}

  // footer
  c.fillStyle = '#FFFFFF';
  pill(c, 90, H - 260, W - 180, 150, 40);
  c.fill();
  c.textAlign = 'center';
  c.fillStyle = '#D9480F';
  c.font = `900 60px ${F}`;
  c.fillText('equip2lead.app', W / 2, H - 205);
  c.fillStyle = '#6B5A4E';
  c.font = `800 36px ${F}`;
  c.fillText(t.join, W / 2, H - 148);

  return new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));
}

export function quoteShareText(lang: Lang) {
  return Q[lang].text;
}
