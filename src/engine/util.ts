import * as THREE from 'three';
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (p: number) => { p = clamp(p); return p * p * (3 - 2 * p); };
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
export const outExpo = (p: number) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(p)));
export const inCubic = (p: number) => Math.pow(clamp(p), 3);
export const outBack = (p: number) => { p = clamp(p) - 1; return 1 + 2.2 * p * p * p + 1.2 * p * p; };
/** Attack at a, decays over d seconds. */
export const hit = (t: number, a: number, d = 1) => (t < a ? 0 : Math.exp((-(t - a) * 4) / d));
/** Seeded so every render of the film is identical. */
export function rng(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
export type Key = { t: number; p: [number, number, number]; l: [number, number, number]; roll?: number; fov?: number };
/** Time-aware cubic Hermite through camera keys: continuous velocity, no stops at keys. */
export function sampleKeys(keys: Key[], t: number) {
  const row = (k: Key) => [...k.p, ...k.l, k.roll ?? 0, k.fov ?? 42];
  if (t <= keys[0].t) return row(keys[0]);
  const n = keys.length - 1;
  if (t >= keys[n].t) return row(keys[n]);
  let i = 0; while (t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], h = b.t - a.t, u = (t - a.t) / h;
  const A = row(a), B = row(b), P = i > 0 ? row(keys[i - 1]) : A, Q = i + 1 < n ? row(keys[i + 2]) : B;
  const hp = i > 0 ? b.t - keys[i - 1].t : h, hq = i + 1 < n ? keys[i + 2].t - a.t : h;
  const u2 = u * u, u3 = u2 * u;
  return A.map((v, j) => {
    const m0 = i > 0 ? ((B[j] - P[j]) / hp) * h : 0, m1 = i + 1 < n ? ((Q[j] - v) / hq) * h : 0;
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * B[j] + (u3 - u2) * m1;
  });
}
export const NOISE = /* glsl */ `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vnoise(p)*.55+vnoise(p*2.1)*.3+vnoise(p*4.3)*.15;}`;
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
