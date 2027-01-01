import E from './edit.json';
/** Turns output time (what the viewer watches) into scene time, and gives the beat-locked camera violence for that instant. */
export const FILM = E.beats * E.beat;
const K = E.keys as [number, number, string][], HITS = E.hits as [number, number][];
const ease = (x: number, k: string) => (k === 'i' ? 0.45 * x + 0.55 * x * x : k === 'o' ? 1.55 * x - 0.55 * x * x : x);
export function sceneAt(u: number) { const b = Math.min(Math.max(u / E.beat, 0), E.beats); let i = 1; while (i < K.length - 1 && b >= K[i][0]) i++; const [a, s] = K[i - 1], [c, e, k] = K[i]; return s + (e - s) * ease((b - a) / (c - a), k); }
export type Punch = { zoom: number; x: number; y: number; roll: number; split: number; flash: number; blur: number; glitch: number };
export const REST: Punch = { zoom: 0, x: 0, y: 0, roll: 0, split: 0, flash: 0, blur: 0, glitch: 0 };
export function punchAt(u: number, calm = false): Punch {
  const b = u / E.beat, speed = (sceneAt(u + 0.01) - sceneAt(u - 0.01)) / 0.02, p = { ...REST, blur: Math.max(0, Math.min(1, (speed - 1.6) / 5)) * 0.07 }; if (calm) return { ...REST };
  // Every beat breathes, except the stillness right before the finale.
  if ((b >= 4 && b < 60) || (b >= 65 && b < 71)) p.zoom += (b < 60 ? 0.022 : 0.035) * Math.exp(-(b % 1) * 5);
  HITS.forEach(([h, s], n) => { const d = (b - h) * E.beat; if (d < 0 || d > 1.2) return; const e = Math.exp(-d * 8) * s, q = Math.exp(-d * 20) * s, w = u * 60, sg = n % 2 ? 1 : -1;
    p.zoom += e * 0.1; p.x += e * 0.02 * Math.sin(w * 1.13 + n); p.y += e * 0.02 * Math.cos(w * 0.97 + n * 2); p.roll += sg * e * 0.03; p.split += e; p.blur += q * 0.1; if (s >= 0.8) p.flash += q * 0.28; if (s >= 0.7 && d < 0.13) p.glitch = Math.max(p.glitch, s * (1 - d / 0.13)); });
  return p;
}
