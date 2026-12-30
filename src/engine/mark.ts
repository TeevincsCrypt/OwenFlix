import * as THREE from 'three';
import { dissolvable } from './materials';
import { BRAND } from '../brand';
import { clamp, smooth } from './util';

/** Monica's folded-ribbon M as real geometry: one strip coiling front to back, white outside, lime inside. */
function ribbon() {
  // Centre line measured from the app icon (width = 1): foot, crest, valley, crest, foot.
  const r = 0.062, w = 0.145, pts: THREE.Vector3[] = [], seg = 40, bend = 32;
  const P = [[-0.428, -0.232], [-0.215, 0.165], [-0.02, -0.168], [0.238, 0.165], [0.428, -0.232]];
  for (let s = 0; s < 4; s++) {
    const [x0, y0] = P[s], [x1, y1] = P[s + 1], z = s % 2 ? -r : r, up = s % 2 ? -1 : 1, sx = (x1 - x0) * (s < 3 ? 0.78 : 1);
    for (let i = 0; i <= seg; i++) { const u = i / seg; pts.push(new THREE.Vector3(x0 + sx * u, y0 + (y1 - y0) * u, z)); }
    if (s < 3) for (let i = 1; i < bend; i++) { const a = (i / bend) * Math.PI; pts.push(new THREE.Vector3(x0 + sx + (x1 - x0 - sx) * (i / bend), y1 + up * Math.sin(a) * r * 1.35, z * Math.cos(a))); }
  }
  const n = pts.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); const L = len[n - 1];
  const K = 28, pos: number[] = [], white: number[] = [], lime: number[] = [], T = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
  const prevB = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < n; i++) {
    T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); B.copy(prevB).addScaledVector(T, -prevB.dot(T)).normalize(); N.crossVectors(B, T).normalize();
    const e = Math.min(len[i], L - len[i]), cap = e < w / 2 ? Math.sqrt(Math.max(0.0004, 1 - Math.pow(1 - e / (w / 2), 2))) : 1;
    for (let k = 0; k < K; k++) { const a = (k / K) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 0.42; const u = Math.sign(c) * Math.pow(Math.abs(c), q) * (w / 2) * cap, v = Math.sign(s) * Math.pow(Math.abs(s), 0.8) * 0.021 * Math.min(1, cap * 1.4); pos.push(pts[i].x + B.x * u + N.x * v, pts[i].y + B.y * u + N.y * v, pts[i].z + B.z * u + N.z * v); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + ((k + 1) % K), c = a + K, d = b + K; (k < K / 2 ? white : lime).push(a, b, c, b, d, c); }
  const mk = (idx: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  return { white: mk(white), lime: mk(lime) };
}
let geo: ReturnType<typeof ribbon> | null = null;

export class Mark extends THREE.Group {
  a = dissolvable(new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.05, roughness: 0.13, emissive: 0xe9fff0, emissiveIntensity: 0.3, side: THREE.DoubleSide }), 1.1);
  b = dissolvable(new THREE.MeshStandardMaterial({ color: BRAND.colors.accent, metalness: 0.05, roughness: 0.08, emissive: BRAND.colors.accent, emissiveIntensity: 0.34, side: THREE.DoubleSide }), 1.1);
  strips: THREE.Mesh[];
  constructor(width: number) {
    super(); geo ??= ribbon(); this.strips = [new THREE.Mesh(geo.white.clone(), this.a), new THREE.Mesh(geo.lime.clone(), this.b)];
    this.strips.forEach((m) => { m.scale.setScalar(width); this.add(m); });
  }
  /** Unfurls along its length. */
  unfurl(p: number) { p = smooth(clamp(p)); this.visible = p > 0.002; for (const m of this.strips) { const c = m.geometry.index!.count; m.geometry.setDrawRange(0, Math.floor((c * p) / 6) * 6); } }
  setDissolve(v: number) { this.a.dis.value = this.b.dis.value = v; }
  setGlow(v: number) { this.a.emissiveIntensity = 0.3 + v; this.b.emissiveIntensity = 0.34 + v; }
}
