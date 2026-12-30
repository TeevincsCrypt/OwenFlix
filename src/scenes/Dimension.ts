import * as THREE from 'three';
import { World, Ctx } from '../engine/World';
import { chrome, obsidian, liquidGlass, energyPath, C } from '../engine/materials';
import { Type3D } from '../engine/type';
import { Mark } from '../engine/mark';
import { Morph, dust, sampleObject } from '../engine/particles';
import { hit, inCubic, lerp, outBack, outExpo, ramp, rng, smooth, v3, Key } from '../engine/util';

/** 00-26s. A seed becomes the mark; the mark's debris becomes a world; the camera flies through it. */
export class Dimension extends World {
  keys: Key[] = [
    { t: 0, p: [0, 0, 78], l: [0, 0, 0] }, { t: 3.4, p: [0, 0.4, 34], l: [0, 0, 0] }, { t: 5.7, p: [2.2, 0.8, 10.5], l: [0, 0, 0], roll: 0.08 },
    { t: 6.7, p: [-1.2, -1.6, 25], l: [0, 0, 0], roll: -0.03 }, { t: 9, p: [4.5, 1.2, 23], l: [0, 0, 0] }, { t: 10.4, p: [1, 0.6, 19], l: [0, 0, -14] },
    { t: 12.4, p: [0, 0, 6], l: [0, 0, -40] }, { t: 14, p: [0, 0, -16], l: [0, 0, -60], roll: 0.12 }, { t: 15.6, p: [2.5, -1.5, -58], l: [0, 0, -120], roll: -0.2 },
    { t: 17, p: [0, 0, -86], l: [0, 0, -130] }, { t: 18.5, p: [0, 0, -95], l: [0, 0, -135] }, { t: 19.7, p: [-2, 1.5, -132], l: [0, 0, -190], roll: 0.3 },
    { t: 21, p: [0, 0, -168], l: [0, 0, -210] }, { t: 22.6, p: [0, 0, -178], l: [0, 0, -220] }, { t: 24.2, p: [0, 0, -214], l: [0, 0, -262], roll: 0.1 },
    { t: 26.8, p: [0, 0, -252], l: [0, 0, -270], roll: 0.5 },
  ];
  seed; seedMat; core; logo = new THREE.Group(); mark; word; morph; everything; money; world; ring = new THREE.Group(); shock;
  gates: { o: THREE.Object3D; i: number }[] = []; drift: { o: THREE.Object3D; y: number; s: number; r: number }[] = [];
  arch = new THREE.Group(); crystals: { m: THREE.Mesh; home: THREE.Vector3; r: number }[] = []; portal; portalMat; key; paths: THREE.ShaderMaterial[] = [];
  constructor(ctx: Ctx) {
    super(ctx, 0.0085, [0, 0, -1], 0.42);
    const s = this.scene, R = rng(11);
    this.seedMat = liquidGlass(ctx.cube, { wobble: 1.7, freq: 0.42 }); this.timed.push(this.seedMat.uniforms.uTime);
    this.seed = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, ctx.q > 0.5 ? 40 : 22), this.seedMat); s.add(this.seed);
    this.core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 3), new THREE.MeshBasicMaterial({ color: C.accent.clone().multiplyScalar(3) })); s.add(this.core);
    this.key = new THREE.PointLight(C.accent, 0, 0, 1.2); this.key.position.set(0, 5, 14); s.add(this.key);

    this.mark = new Mark(15.4); this.mark.position.y = 1.9; this.word = new Type3D(['MONICA'], 13.2, { depth: 1.4 }); this.word.position.y = -4.2; this.logo.add(this.mark, this.word); s.add(this.logo);
    this.shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 128), new THREE.MeshBasicMaterial({ color: C.accent.clone().multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.add(this.shock);

    // Architecture: monoliths, impossible stairs, orbital rings.
    s.add(this.arch); const dark = obsidian(0.18), bright = chrome(0.08);
    const slab = new THREE.BoxGeometry(1, 1, 1), N = ctx.q > 0.5 ? 150 : 80;
    const inst = new THREE.InstancedMesh(slab, dark, N), M = new THREE.Matrix4(), e = new THREE.Euler();
    for (let i = 0; i < N; i++) {
      const a = R() * Math.PI * 2, r = 20 + Math.pow(R(), 1.6) * 90, h = 14 + R() * 70;
      e.set((R() - 0.5) * 0.25 + (R() < 0.2 ? Math.PI / 2 : 0), Math.round(R() * 4) * (Math.PI / 8), (R() < 0.25 ? Math.PI / 4 : 0));
      // Push each slab outward until its long axis clears the flight corridor.
      const qt = new THREE.Quaternion().setFromEuler(e), ax = v3(0, h / 2, 0).applyQuaternion(qt), at = v3(Math.cos(a) * r, Math.sin(a) * r * 1.15, -20 - R() * 300);
      const clear = () => { let m = 1e9; for (let k = -4; k <= 4; k++) m = Math.min(m, Math.hypot(at.x + (ax.x * k) / 4, at.y + (ax.y * k) / 4)); return m; };
      while (clear() < 25) { at.x *= 1.12; at.y *= 1.12; }
      M.compose(at, qt, v3(3 + R() * 8, h, 3 + R() * 9)); inst.setMatrixAt(i, M);
    }
    inst.frustumCulled = false; this.arch.add(inst);
    for (let k = 0; k < 7; k++) { // Penrose-like stairs that wind around the flight line
      const st = new THREE.InstancedMesh(slab, k % 2 ? bright : dark, 26), a0 = R() * 6;
      for (let i = 0; i < 26; i++) { const a = a0 + i * 0.13, r = 16 + k * 0.6; e.set(0, 0, a); M.compose(v3(Math.cos(a) * r, Math.sin(a) * r, -34 - k * 33 - i * 0.75), new THREE.Quaternion().setFromEuler(e), v3(4.2, 0.5, 1.5)); st.setMatrixAt(i, M); }
      st.frustumCulled = false; this.arch.add(st);
    }
    // Gates: square frames, each twisted a little further than the last.
    const frame = new THREE.Shape(); frame.moveTo(-9, -9); frame.lineTo(9, -9); frame.lineTo(9, 9); frame.lineTo(-9, 9); frame.closePath();
    const hole = new THREE.Path(); hole.moveTo(-8.1, -8.1); hole.lineTo(-8.1, 8.1); hole.lineTo(8.1, 8.1); hole.lineTo(8.1, -8.1); hole.closePath(); frame.holes.push(hole);
    const fg = new THREE.ExtrudeGeometry(frame, { depth: 1.1, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
    const edge = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1, color: 0xffffff });
    for (let i = 0; i < 17; i++) { const g = new THREE.Mesh(fg, i % 4 === 2 ? edge : bright); g.position.z = -46 - i * 12.5; g.scale.set(1.45, 1.45, 1); this.arch.add(g); this.gates.push({ o: g, i }); }
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(42 + i * 9, 0.9 + i * 0.3, 12, 120), bright); m.position.set((R() - 0.5) * 30, (R() - 0.5) * 30, -90 - i * 55); this.arch.add(m); this.drift.push({ o: m, y: m.position.y, s: 0.12 + i * 0.03, r: 1 }); }
    const glass = liquidGlass(ctx.cube, { alpha: 0.32 });
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(5 + R() * 7, 0.35, 5 + R() * 7), glass), sd = i % 2 ? 1 : -1; m.position.set(sd * (9 + R() * 11), (R() - 0.5) * 24, -40 - i * 14); this.arch.add(m); this.drift.push({ o: m, y: m.position.y, s: 0.3 + R() * 0.3, r: 0 }); }
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.25 + R() * 0.7), i % 3 ? bright : glass), a = R() * 6.28, r = 2.6 + R() * 3.4; m.scale.y = 2.2; m.position.set(Math.cos(a) * r, Math.sin(a) * r, -48 - i * 7.6 - R() * 4); if ([-128, -210].some((z) => m.position.z > z - 4 && m.position.z < z + 44)) continue; this.arch.add(m); this.drift.push({ o: m, y: m.position.y, s: 0.5 + R(), r: 2 }); }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28, pts = [...Array(9)].map((_, k) => v3(Math.cos(a + k * 0.45) * (7 + 5 * R()), Math.sin(a + k * 0.45) * (7 + 5 * R()), -20 - k * 31));
      const m = energyPath(i % 3 ? C.primary : C.accent, { speed: 0.5, packets: 5, base: 0.25 }); this.timed.push(m.uniforms.uTime); this.paths.push(m);
      s.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.07, 5), m));
    }
    this.everything = new Type3D(['EVERYTHING', 'MOVES.'], 30, { justify: true, gap: 0.2, seed: 2, depth: 2 }); this.everything.position.z = -36;
    this.money = new Type3D(['YOUR', 'MONEY.'], 19, { justify: true, gap: 0.2, seed: 3, depth: 2 }); this.money.position.z = -128;
    this.world = new Type3D(['YOUR', 'WORLD.'], 19, { justify: true, gap: 0.2, seed: 4, depth: 2 }); this.world.position.z = -210;
    s.add(this.everything, this.money, this.world);
    const cg = [new THREE.OctahedronGeometry(1.5), new THREE.TetrahedronGeometry(1.8), new THREE.IcosahedronGeometry(1.4), new THREE.BoxGeometry(2, 2, 2)], cm = liquidGlass(ctx.cube); cm.uniforms.uGlow.value = 0.12;
    this.world.letters.forEach((l, i) => { const m = new THREE.Mesh(cg[i % 4], cm); m.visible = false; s.add(m); this.crystals.push({ m, home: v3(l.home.x + 1.4, l.home.y + 1.4, -210), r: l.r[0] }); });

    // Logo debris lands on the architecture it is "building".
    const n = ctx.q > 0.5 ? 26000 : 9000, from = sampleObject(this.logo, n), to = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const g = Math.floor(R() * 17), sd = Math.floor(R() * 4), k = (R() - 0.5) * 24.6; const x = sd < 2 ? k : sd === 2 ? 12.4 : -12.4, y = sd < 2 ? (sd ? 12.4 : -12.4) : k, a = g * 0.16; to.set([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), -46 - g * 12.5 + R()], i * 3); }
    this.morph = new Morph(from, to, 1.1); this.morph.u.uSwirl.value = 0.9; s.add(this.morph);
    const d = dust(ctx.q > 0.5 ? 5000 : 1800, [90, 90, 330], [0, 0, -120], 0.8); s.add(d);
    this.timed.push(this.morph.u.uTime, d.u.uTime); this.pointy.push(this.morph.u.uPx, d.u.uPx);

    this.portalMat = liquidGlass(ctx.cube, { wobble: 0.7, freq: 0.7 }); this.timed.push(this.portalMat.uniforms.uTime);
    this.portal = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.75, 32, 140), this.portalMat); this.portal.position.z = -268; s.add(this.portal);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.9, 64), new THREE.MeshBasicMaterial({ color: C.primary.clone().multiplyScalar(0.8), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })); this.portal.add(disc);
    this.spot(this.seed, 3, 2.5, 6, 'The first signal'); this.spot(this.logo, 6, 6.4, 9.2, 'Monica'); this.spot(this.portal, 6, 21, 26, 'Enter the exchange');
  }
  update(t: number, time: number) {
    this.sky.uniforms.uK.value = ramp(t, 9.5, 13); this.scene.environmentIntensity = 1.5;
    const born = ramp(t, 2.6, 5.2), pop = ramp(t, 5.75, 6.15), beat = 0.5 + 0.5 * Math.sin(t * 5.2 - 1.2);
    const fadeIn = ramp(t, 0.6, 2.2);
    this.core.visible = t < 6.1; this.core.scale.setScalar(Math.max(0.001, fadeIn * (0.75 + beat * 0.55) * lerp(1.8, 1, born) + pop * 5));
    this.seed.visible = t > 2.4 && t < 6.15; this.seed.scale.setScalar(Math.max(0.001, outBack(born) * (1 - 0.35 * ramp(t, 5.2, 5.75)) + pop * 1.6));
    this.seed.rotation.set(time * 0.4, time * 0.7, 0); this.seedMat.uniforms.uGlow.value = 0.1 + beat * 0.25 + pop * 4 + this.hotspots[0].heat * 1.5;
    this.seedMat.uniforms.uWob.value = 1.5 + ramp(t, 5, 6) * 3;
    this.logo.visible = t > 5.95 && t < 10.9;
    if (this.logo.visible) { const dis = ramp(t, 8.7, 10.6), gl = hit(t, 6, 0.7) * 1.2 + this.hotspots[1].heat * 0.5; this.mark.unfurl((t - 5.9) / 1.15); this.word.pose(outExpo((t - 6.5) / 1.1), 0, 'rise'); this.mark.setDissolve(dis); this.word.setDissolve(dis); this.mark.setGlow(gl); this.word.setGlow(gl); this.logo.rotation.y = lerp(-0.75, 0.16, ramp(t, 5.9, 9.2)); }
    this.scene.environmentRotation.set(0, t * 0.22 + ramp(t, 6, 9) * 2.4, 0);
    const sh = outExpo((t - 6) / 1.6); this.shock.visible = t > 6 && t < 7.8; this.shock.scale.setScalar(0.1 + sh * 42); (this.shock.material as THREE.MeshBasicMaterial).opacity = 1 - sh;
    this.key.intensity = 30 * ramp(t, 5.8, 6.2);
    this.morph.visible = t > 8.6 && t < 24; this.morph.u.uP.value = Math.max(0, (t - 8.7) / 4); this.morph.u.uGain.value = ramp(t, 8.6, 9.4) * (1 - 0.8 * ramp(t, 13, 16));
    const build = ramp(t, 10, 13.2); this.arch.visible = t > 9.8;
    this.arch.scale.set(lerp(2.6, 1, build), lerp(2.6, 1, build), 1); this.arch.rotation.z = (1 - build) * 1.2;
    for (const f of this.paths) f.uniforms.uFill.value = ramp(t, 11, 15);
    for (const g of this.gates) { const wave = Math.max(0, 1 - Math.abs(g.o.position.z - this.camera.position.z + 26) / 26); g.o.rotation.z = g.i * 0.16 + time * 0.1 * (g.i % 2 ? 1 : -1) * 0.6 + wave * 0.35; g.o.scale.set(1.45 + this.pulse * 0.17, 1.45 + this.pulse * 0.17, 1); }
    for (const d of this.drift) { d.o.position.y = d.y + Math.sin(time * d.s + d.y) * 1.2; if (d.r === 1) { d.o.rotation.x = Math.sin(time * d.s) * 0.35; d.o.rotation.y = Math.cos(time * d.s * 0.8) * 0.35; } if (d.r === 2) d.o.rotation.set(time * d.s, time * d.s * 0.6, 0); }
    this.everything.pose((t - 10.3) / 1.5, (t - 12.9) / 1.15, 'fly', 'part');
    this.money.pose((t - 15.9) / 1.2, (t - 18.35) / 1.3, 'rise', 'scatter');
    const mo = ramp(t, 22.2, 23.0);
    this.world.pose((t - 20) / 1.1, 0); this.world.visible &&= t < 23; this.world.setDissolve(mo);
    this.crystals.forEach((c) => { const a = ramp(t, 22.2 + c.r * 0.3, 23 + c.r * 0.3), f = inCubic((t - 22.8) / 2.6); c.m.visible = a > 0.01 && t > 20; c.m.scale.setScalar(Math.max(0.001, outBack(a) * 0.95)); c.m.position.set(c.home.x * (1 + f * 1.6), c.home.y * (1 + f * 1.6), c.home.z - f * 20); c.m.rotation.set(time * 1.4 + c.r * 9, time + c.r * 5, 0); });
    this.portal.visible = t > 18; this.portal.scale.setScalar(Math.max(0.01, smooth((t - 21) / 2.5) * (1 + this.hotspots[2].heat * 0.15))); this.portal.rotation.z = time * 0.3;
    this.portalMat.uniforms.uGlow.value = 0.1 + ramp(t, 23, 25.5) * 0.5 + this.hotspots[2].heat;
  }
}
