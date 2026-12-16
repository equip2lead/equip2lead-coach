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
