// Animated lessons: drawings that move in time with the voice.
// Each scene is loaded only when its lesson opens.
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { SceneProps } from './types';
import p1d1 from '@/lib/lead/scenes/p1d1.cues.json';
import p1d2 from '@/lib/lead/scenes/p1d2.cues.json';
import p1d3 from '@/lib/lead/scenes/p1d3.cues.json';
import p1d4 from '@/lib/lead/scenes/p1d4.cues.json';
import p1d5 from '@/lib/lead/scenes/p1d5.cues.json';
import p1d6 from '@/lib/lead/scenes/p1d6.cues.json';
import p1d7 from '@/lib/lead/scenes/p1d7.cues.json';
import p2d8 from '@/lib/lead/scenes/p2d8.cues.json';
import p2d9 from '@/lib/lead/scenes/p2d9.cues.json';
import p2d10 from '@/lib/lead/scenes/p2d10.cues.json';

type Entry = { Scene: ComponentType<SceneProps>; cues: Record<string, { duration: number; cues: Record<string, number> }> };

const SCENES: Record<number, Entry> = {
  1: { Scene: dynamic(() => import('./DefinitionsScene'), { ssr: false }), cues: p1d1 },
  2: { Scene: dynamic(() => import('./StatueScene'), { ssr: false }), cues: p1d2 },
  3: { Scene: dynamic(() => import('./BalloonScene'), { ssr: false }), cues: p1d3 },
  4: { Scene: dynamic(() => import('./VisionScene'), { ssr: false }), cues: p1d4 },
  5: { Scene: dynamic(() => import('./IcebergScene'), { ssr: false }), cues: p1d5 },
  6: { Scene: dynamic(() => import('./DisciplineScene'), { ssr: false }), cues: p1d6 },
  7: { Scene: dynamic(() => import('./ResilienceScene'), { ssr: false }), cues: p1d7 },
  8: { Scene: dynamic(() => import('./ConnectScene'), { ssr: false }), cues: p2d8 },
  9: { Scene: dynamic(() => import('./TrustScene'), { ssr: false }), cues: p2d9 },
  10: { Scene: dynamic(() => import('./ListenScene'), { ssr: false }), cues: p2d10 },
};

export function sceneFor(day: number, lang: string) {
  const e = SCENES[day];
  const c = e?.cues[lang];
  return e && c ? { Scene: e.Scene, cues: c.cues } : null;
}
