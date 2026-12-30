import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import fontJson from './font.json';
import { BRAND } from '../brand';
import { dissolvable, C } from './materials';
import { clamp, inCubic, outBack, rng, smooth } from './util';

const font = new FontLoader().parse(fontJson as never);
const cache = new Map<string, THREE.BufferGeometry>();
let logoShapes: THREE.Shape[] | null = null;
export async function loadLogo() {
  if (!BRAND.logoSvg) return;
  const d = await new SVGLoader().loadAsync(BRAND.logoSvg);
  logoShapes = d.paths.flatMap((p) => SVGLoader.createShapes(p));
}
function extrude(shapes: THREE.Shape[], unit = 1) {
  const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.22 * unit, bevelEnabled: true, bevelThickness: 0.03 * unit, bevelSize: 0.016 * unit, bevelSegments: 4, curveSegments: 10 });
  return g;
}
function glyph(ch: string) {
  let g = cache.get(ch);
  if (!g) { g = extrude(font.generateShapes(ch, 1)); g.translate(0, 0, -0.11); cache.set(ch, g); }
  return g;
}
const adv = (ch: string) => (fontJson.glyphs as Record<string, { ha: number }>)[ch].ha / 1000;

export type Letter = { mesh: THREE.Mesh; home: THREE.Vector3; r: [number, number, number, number]; line: number; k: number };

/** Words as physical objects: satin faces for legibility, violet-lit chrome sides. */
export class Type3D extends THREE.Group {
  letters: Letter[] = [];
  face = dissolvable(new THREE.MeshStandardMaterial({ metalness: 0.75, roughness: 0.24, color: 0xffffff, emissive: 0xf1eaff, emissiveIntensity: 0.62 }));
  side = dissolvable(new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16, color: C.lilac, emissive: C.violet, emissiveIntensity: 0.35 }));
  constructor(lines: string[], width: number, o: { gap?: number; justify?: boolean; seed?: number; logo?: boolean; depth?: number } = {}) {
    super();
    const R = rng(o.seed ?? 7), track = -0.035;
    if (o.logo && logoShapes) {
      const g = extrude(logoShapes, 40); g.computeBoundingBox();
      const b = g.boundingBox!, s = width / (b.max.x - b.min.x); g.center(); g.scale(s, -s, s);
      const m = new THREE.Mesh(g, [this.face, this.side]); this.add(m);
      // SVG y points down; the flip reverses winding, so render both sides.
      this.face.side = this.side.side = THREE.DoubleSide;
      this.letters.push({ mesh: m, home: new THREE.Vector3(), r: [R(), R(), R(), R()], line: 0, k: 0 });
      return;
    }
    const widths = lines.map((l) => [...l].reduce((a, c) => a + adv(c) + track, -track)), max = Math.max(...widths);
    let y = 0; const total = lines.reduce((a, l) => a + l.length, 0); let k = 0;
    lines.forEach((l, li) => {
      const s = (width / (o.justify ? widths[li] : max)); let x = -(widths[li] * s) / 2;
      y -= 0.72 * s;
      for (const c of l) {
        if (c !== ' ') {
          const m = new THREE.Mesh(glyph(c), [this.face, this.side]); m.scale.set(s, s, s * (o.depth ?? 1));
          const home = new THREE.Vector3(x, y, 0); m.position.copy(home); this.add(m);
          this.letters.push({ mesh: m, home, r: [R(), R(), R(), R()], line: li, k: k / total });
        }
        k++; x += (adv(c) + track) * s;
      }
      y -= (o.gap ?? 0.26) * s;
    });
    const mid = y / 2 + 0.05; this.letters.forEach((l) => { l.home.y -= mid; l.mesh.position.y -= mid; });
  }
  /** a: 0->1 assembles, b: 0->1 destroys. */
  pose(a: number, b = 0, style: 'rise' | 'fly' | 'slam' = 'rise', out: 'scatter' | 'part' | 'fall' = 'scatter') {
    this.visible = a > 0.001 && b < 0.999;
    if (!this.visible) return;
    for (const l of this.letters) {
      const p = clamp(a * 1.6 - l.k * 0.6), e = style === 'slam' ? outBack(p) : 1 - Math.pow(1 - p, 4), i = 1 - e, m = l.mesh, [r0, r1, r2, r3] = l.r;
      m.position.copy(l.home); m.rotation.set(0, 0, 0);
      const w = l.mesh.scale.x || 1;
      if (style === 'rise') { m.position.y -= i * w * 2.2; m.rotation.x = -i * 1.7; }
      if (style === 'fly') { m.position.x += (r0 - 0.5) * i * w * 9; m.position.y += (r1 - 0.5) * i * w * 9; m.position.z -= i * (20 + r2 * 60); m.rotation.set(i * r1 * 5, i * r2 * 5, i * r3 * 3); }
      if (style === 'slam') { m.position.z += i * w * 6; m.rotation.y = i * 1.4; }
      m.visible = p > 0.002;
      if (b > 0) {
        const q = inCubic(clamp(b * 1.35 - r3 * 0.35));
        if (out === 'scatter') { m.position.x += (l.home.x * 1.4 + (r0 - 0.5) * w * 10) * q; m.position.y += (l.home.y * 2 + (r1 - 0.5) * w * 10) * q; m.position.z += (r2 - 0.2) * w * 9 * q; m.rotation.set(q * (r0 - 0.5) * 9, q * (r1 - 0.5) * 9, q * (r2 - 0.5) * 6); }
        if (out === 'part') { m.position.y += (l.line === 0 ? 1 : -1) * w * 5 * smooth(b); m.rotation.x = (l.line === 0 ? -1 : 1) * smooth(b) * 1.1; }
        if (out === 'fall') { m.position.y -= w * 3 * q; m.rotation.x = q * 1.8; m.position.z -= w * 3 * q; }
      }
    }
  }
  setDissolve(v: number) { this.face.dis.value = this.side.dis.value = v; }
  setGlow(v: number) { this.face.emissiveIntensity = 0.62 + v; this.side.emissiveIntensity = 0.35 + v; }
}
