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
import p2d11 from '@/lib/lead/scenes/p2d11.cues.json';
import p2d12 from '@/lib/lead/scenes/p2d12.cues.json';
import p2d13 from '@/lib/lead/scenes/p2d13.cues.json';
import p2d14 from '@/lib/lead/scenes/p2d14.cues.json';
import p3d15 from '@/lib/lead/scenes/p3d15.cues.json';
import p3d16 from '@/lib/lead/scenes/p3d16.cues.json';
import p3d17 from '@/lib/lead/scenes/p3d17.cues.json';
import p3d18 from '@/lib/lead/scenes/p3d18.cues.json';
import p3d19 from '@/lib/lead/scenes/p3d19.cues.json';
import p3d20 from '@/lib/lead/scenes/p3d20.cues.json';
import p3d21 from '@/lib/lead/scenes/p3d21.cues.json';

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
  11: { Scene: dynamic(() => import('./ServeScene'), { ssr: false }), cues: p2d11 },
  12: { Scene: dynamic(() => import('./DelegateScene'), { ssr: false }), cues: p2d12 },
  13: { Scene: dynamic(() => import('./ConflictScene'), { ssr: false }), cues: p2d13 },
  14: { Scene: dynamic(() => import('./TeamScene'), { ssr: false }), cues: p2d14 },
  15: { Scene: dynamic(() => import('./MultiplyScene'), { ssr: false }), cues: p3d15 },
  16: { Scene: dynamic(() => import('./PotentialScene'), { ssr: false }), cues: p3d16 },
  17: { Scene: dynamic(() => import('./CoachScene'), { ssr: false }), cues: p3d17 },
  18: { Scene: dynamic(() => import('./FeedbackScene'), { ssr: false }), cues: p3d18 },
  19: { Scene: dynamic(() => import('./MentorScene'), { ssr: false }), cues: p3d19 },
  20: { Scene: dynamic(() => import('./EmpowerScene'), { ssr: false }), cues: p3d20 },
  21: { Scene: dynamic(() => import('./LegacyScene'), { ssr: false }), cues: p3d21 },
};

export function sceneFor(day: number, lang: string) {
  const e = SCENES[day];
  const c = e?.cues[lang];
  return e && c ? { Scene: e.Scene, cues: c.cues } : null;
}
