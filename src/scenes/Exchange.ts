import * as THREE from 'three';
import { World, Ctx } from '../engine/World';
import { chrome, obsidian, liquidGlass, energyPath, C } from '../engine/materials';
import { Type3D } from '../engine/type';
import { Morph, dust, sampleObject } from '../engine/particles';
import { hit, lerp, outBack, ramp, rng, v3, Key } from '../engine/util';

function coin(label: string, w: number, rim: THREE.Material) {
  const g = new THREE.Group();
  const p = [[0, -0.2], [1.95, -0.2], [2.02, -0.36], [2.4, -0.36], [2.48, -0.28], [2.48, 0.28], [2.4, 0.36], [2.02, 0.36], [1.95, 0.2], [0, 0.2]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(p, 96), rim); m.geometry.rotateX(Math.PI / 2); g.add(m);
  const reeds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.05, 0.5), rim, 90), M = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.983; M.makeRotationZ(a); M.setPosition(Math.cos(a) * 2.49, Math.sin(a) * 2.49, 0); reeds.setMatrixAt(i, M); } g.add(reeds);
  const faces = [0, 1].map((i) => { const t = new Type3D([label], w, { depth: 0.7 }); t.position.z = i ? -0.24 : 0.24; t.rotation.y = i ? Math.PI : 0; g.add(t); return t; });
  return { g, faces };
}

/** 26-43s. USDT enters a machine the size of a cathedral and leaves as naira, nothing taken. */
export class Exchange extends World {
  keys: Key[] = [
    { t: 24.8, p: [0, 9, 78], l: [0, 0, 0], roll: -0.4 }, { t: 26.6, p: [0, 6, 58], l: [0, 0, 0] }, { t: 28.4, p: [-7, 5, 44], l: [-6, 1, 0], roll: 0.06 },
    { t: 30, p: [-13, 1, 42], l: [-9, -1, 14], roll: 0.12 }, { t: 31.4, p: [-3, -1, 38], l: [0, -1, 11] }, { t: 33, p: [8, 0, 27], l: [0, -1.2, 0], roll: -0.05 },
    { t: 34.6, p: [17, 1.5, 23], l: [0, -2, 0] }, { t: 37, p: [12, 1, 28], l: [0, -2.4, 0] }, { t: 39.6, p: [-6, 0.6, 30], l: [0, -2.4, 0] },
    { t: 41.4, p: [-3, 1, 28], l: [0, -1, 0] }, { t: 43.6, p: [0, 0.4, 20], l: [0, 1, 0] },
  ];
  ribs: THREE.InstancedMesh[] = []; gyro: THREE.Group[] = []; usdt; naira; curve; tunnel: THREE.Mesh[] = []; path; trail; burst; clouds: { g: THREE.Group; m: THREE.ShaderMaterial }[] = [];
  rig = new THREE.Group(); tTitle; tZero1; tZero2; fine; ball; ballMat; light; feeRings: THREE.Mesh[] = [];
  constructor(ctx: Ctx) {
    super(ctx, 0.008, [0, 0, -1], 0.4);
    const s = this.scene, R = rng(21), bright = chrome(0.1), dark = obsidian(0.2), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    // Chamber: counter-rotating rings of curved blades.
    for (let r = 0; r < 9; r++) {
      const m = new THREE.InstancedMesh(new THREE.BoxGeometry(3.2, 10, 1.1), r % 3 === 1 ? bright : dark, 34);
      for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.983, rad = 34 + (i % 2) * 3; e.set(0, 0, a + 0.5); q.setFromEuler(e); M.compose(v3(Math.cos(a) * rad, Math.sin(a) * rad, 0), q, v3(1, 1, 5 + (i % 3) * 3)); m.setMatrixAt(i, M); }
      m.position.z = 56 - r * 16; m.frustumCulled = false; s.add(m); this.ribs.push(m);
    }
    // Transformation structure.
    [5.2, 6.5, 7.9].forEach((r, i) => {
      const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.2 + i * 0.05, 16, 140), bright));
      const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.9, 0.9), i === 1 ? dark : bright, 18);
      for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.983; e.set(0, 0, a); q.setFromEuler(e); M.compose(v3(Math.cos(a) * r, Math.sin(a) * r, 0), q, v3(1, 1, 1)); teeth.setMatrixAt(k, M); }
      g.add(teeth); s.add(g); this.gyro.push(g);
    });
    this.usdt = coin('USDT', 3.2, chrome(0.2, 0xf4faf6)); this.naira = coin('₦', 2.9, chrome(0.2, 0x35c95c)); s.add(this.usdt.g, this.naira.g);
    // Two energy formations, one per currency.
    [['USDT', -17, C.white, 5.2], ['₦', 17, C.primary, 4]].forEach(([l, x, col, w], i) => {
      const g = new THREE.Group(); g.position.set(x as number, 5, -12);
      const mt = liquidGlass(ctx.cube, { wobble: 1.6, freq: 0.4, alpha: 0.22 }); mt.uniforms.uGlow.value = i ? 0.22 : 0.02; this.timed.push(mt.uniforms.uTime);
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(5.6, ctx.q > 0.5 ? 26 : 14), mt)); g.add(new Type3D([l as string], w as number, { depth: 1 }));
      const n = ctx.q > 0.5 ? 3500 : 1300, a = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) { const th = R() * 6.983, rr = 7 + Math.pow(R(), 2) * 5, y = (R() - 0.5) * (12 - rr) * 0.7; a.set([Math.cos(th) * rr, y, Math.sin(th) * rr], k * 3); }
      const p = new Morph(a, a, 0.9, 30 + i); p.u.uA.value = p.u.uB.value = col; p.rotation.z = i ? -0.5 : 0.5; g.add(p); this.timed.push(p.u.uTime); this.pointy.push(p.u.uPx);
      s.add(g); this.clouds.push({ g, m: mt });
    });
    this.curve = new THREE.CatmullRomCurve3([v3(-17, 5, -12), v3(-20, 3, 2), v3(-14, -1, 14), v3(-5, -2.5, 19), v3(3, -1.5, 14), v3(3, 0, 6), v3(0, 0, 0)]);
    this.path = energyPath(C.accent, { speed: 0.9, packets: 7, base: 0.3 }); this.timed.push(this.path.uniforms.uTime); s.add(new THREE.Mesh(new THREE.TubeGeometry(this.curve, 200, 0.09, 6), this.path));
    for (let i = 0; i < 20; i++) { const u = 0.1 + (i / 20) * 0.74, sq = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.11, 4, i % 2 ? 6 : 4), i % 3 ? bright : dark.clone()); sq.position.copy(this.curve.getPointAt(u)); sq.lookAt(this.curve.getPointAt(u + 0.01)); sq.userData = { u, q: sq.quaternion.clone() }; s.add(sq); this.tunnel.push(sq); }
    const n = ctx.q > 0.5 ? 14000 : 5000, from = sampleObject(this.usdt.g, n, 4), to = sampleObject(this.naira.g, n, 5); this.burst = new Morph(from, to, 0.75, 8); this.burst.u.uSwirl.value = 0.45; s.add(this.burst); this.timed.push(this.burst.u.uTime); this.pointy.push(this.burst.u.uPx);
    const tn = 1200, z = new Float32Array(tn * 3).map(() => (R() - 0.5) * 1.6); this.trail = new Morph(z, z, 0.6, 12); s.add(this.trail); this.timed.push(this.trail.u.uTime); this.pointy.push(this.trail.u.uPx);
    // Text rides a rig that shares the camera's azimuth, so it stays readable while the chamber turns behind it.
    this.tTitle = new Type3D(['USDT', 'TO NAIRA.'], 15.4, { justify: false, gap: 0.24, seed: 5 }); this.tZero1 = new Type3D(['ZERO', 'CONVERSION', 'FEES.'], 15.6, { gap: 0.24, seed: 6 }); this.tZero2 = new Type3D(['ZERO', 'BANK', 'WITHDRAWAL', 'FEES.'], 14.4, { gap: 0.2, seed: 9 });
    this.fine = new Type3D(['BLOCKCHAIN NETWORK FEES APPLY'], 12, { depth: 0.3 }); this.fine.position.set(0, -12.1, 4);
    for (const x of [this.tTitle, this.tZero1, this.tZero2]) x.position.set(0, -7.9, 4);
    this.rig.add(this.tTitle, this.tZero1, this.tZero2, this.fine); s.add(this.rig);
    this.ballMat = liquidGlass(ctx.cube, { wobble: 0.5, freq: 0.7 }); this.timed.push(this.ballMat.uniforms.uTime); this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 30), this.ballMat); s.add(this.ball);
    this.light = new THREE.PointLight(C.accent, 0, 0, 1.1); s.add(this.light);
    const d = dust(ctx.q > 0.5 ? 3000 : 1000, [70, 70, 130], [0, 0, 0], 0.7, 9); s.add(d); this.timed.push(d.u.uTime); this.pointy.push(d.u.uPx);
    this.spot(this.clouds[0].g, 7, 26, 31, 'USDT'); this.spot(this.clouds[1].g, 7, 26, 31, 'Nigerian naira'); this.spot(this.gyro[0], 6, 31, 41.5, '0% conversion fee. 0% bank withdrawal fee.');
  }
  update(t: number, time: number) {
    this.scene.environmentIntensity = 1.6;
    const X = 34.1, u = ramp(t, 27.9, 32.8), at = this.curve.getPointAt(u), fast = ramp(t, 32, X) - ramp(t, X, 36.2), heat = this.hotspots[2].heat;
    this.ribs.forEach((r, i) => { r.rotation.z = (i % 2 ? 1 : -1) * (time * 0.05 + ramp(t, 30, 36) * 1.1); });
    this.scene.environmentRotation.set(0, t * 0.35, 0);
    const spin = time * 0.8 + ramp(t, 31, 36.5) * 16;
    const settle = ramp(t, 34.2, 36.6), face = Math.atan2(this.camera.position.x, this.camera.position.z);
    this.gyro.forEach((g, i) => { g.rotation.set(lerp(spin * (0.5 - i * 0.13) + i, Math.sin(time * 0.6 + i * 2) * 0.42, settle), lerp(spin * (0.34 + i * 0.12) + i * 2, face + Math.cos(time * 0.5 + i * 2) * 0.42, settle), time * (i % 2 ? 0.5 : -0.35) * settle); g.scale.setScalar(1 + hit(t, X, 0.8) * 0.18 + (heat + this.pulse) * 0.06); });
    const land = ramp(t, 41.4, 43.2), y = lerp(0, 3.4, ramp(t, 35.2, 37)), pos = t < 32.8 ? at : v3(0, y, 0);
    this.gyro.forEach((g) => (g.position.y = y));
    const rot = u * 14 + time * 0.6 + fast * 12;
    for (const [c, on] of [[this.usdt, t > 27.6 && t < X], [this.naira, t >= X && t < 42.9]] as const) { c.g.visible = on; c.g.position.copy(pos); }
    this.usdt.g.scale.setScalar(ramp(t, 27.6, 28.3) * 1.25 * (1 + 0.3 * ramp(t, 31, 32.6)) || 0.001); this.usdt.g.rotation.set(0.15, rot, 0.1);
    this.naira.g.scale.setScalar(outBack((t - X) / 0.8) * (1 - land * 0.7) * 1.62 || 0.001); this.naira.g.rotation.set(0.1, face + (1 - ramp(t, X, 36.4)) * 15 + Math.sin(time * 0.9) * 0.4, 0.06);
    const glow = hit(t, X, 1.1); this.usdt.faces.forEach((f) => f.setGlow(fast * 1.5)); this.naira.faces.forEach((f) => f.setGlow(glow * 3 + 0.25));
    this.burst.visible = t > 33 && t < 37; this.burst.position.copy(pos); this.burst.u.uP.value = ramp(t, 33, 36.2); this.burst.u.uGain.value = ramp(t, 33, 33.8) * (1 - ramp(t, 35.6, 37)) * 1.2; this.burst.rotation.y = rot * 0.2; this.burst.scale.setScalar(1.6);
    this.trail.visible = t > 27.6 && t < 33; this.trail.position.copy(this.curve.getPointAt(Math.max(0, u - 0.02)));
    this.path.uniforms.uFill.value = ramp(t, 27.4, 31.6); this.path.uniforms.uGain.value = 1 - ramp(t, 33.5, 35.5);
    this.tunnel.forEach((r, i) => { const near = Math.exp(-Math.pow((r.userData.u - u) * 13, 2)), on = ramp(t, 26.4 + i * 0.05, 27.6 + i * 0.05) * (1 - ramp(t, 31 + i * 0.03, 31.9 + i * 0.03)); r.visible = on > 0.01; r.quaternion.copy(r.userData.q); r.rotateZ(i * 0.3 + time * 0.3 + near * 1.6); r.scale.setScalar(on * (1 + near * 0.35) || 0.001); });
    this.clouds.forEach((c, i) => { const p = i ? glow * 0.3 : -0.35 * ramp(t, 27.4, 28.6); c.g.scale.setScalar(1 + p + this.hotspots[i].heat * 0.12); c.g.children[2].rotation.y = time * 0.25; c.g.position.y = 5 + Math.sin(time * 0.6 + i * 2); c.g.visible = t < 41; if (this.wide) c.g.scale.multiplyScalar(Math.max(0.001, 1 - ramp(t, 30.6, 31.7))); const k = c.g.children[1]; k.rotation.y = Math.atan2(this.camera.position.x - c.g.position.x, this.camera.position.z - c.g.position.z); });
    this.rig.rotation.y = face;
    // Landscape film: coin on the left, words on the right, and the lens shifted so the pair sits centred.
    for (const x of [this.tTitle, this.tZero1, this.tZero2]) x.position.set(this.wide ? 14.8 : 0, this.wide ? y : -7.9, 4); this.fine.position.set(this.wide ? 14.8 : 0, this.wide ? y - 7.2 : -12.1, 4);
    if (this.wide) { const k = ramp(t, 30.2, 31.8) - ramp(t, 41.6, 42.8), c = this.camera, p = v3(Math.cos(face) * 6.9, y, -Math.sin(face) * 6.9).project(c); c.projectionMatrix.elements[8] += p.x * k; c.projectionMatrix.elements[9] += p.y * k; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
    this.tTitle.pose((t - 31.7) / 1.0, (t - 34.5) / 0.7, 'rise', 'fall'); this.tZero1.pose((t - 35.1) / 0.8, (t - 37.7) / 0.6, 'slam', 'fall'); this.tZero2.pose((t - 38.2) / 0.8, (t - 41.5) / 0.8, 'slam', 'scatter');
    this.tZero1.setGlow(hit(t, 35.4, 0.7)); this.tZero2.setGlow(hit(t, 38.5, 0.7)); this.fine.pose((t - 35.9) / 0.6, (t - 41.4) / 0.5);
    this.ball.visible = t > 41.4; this.ball.position.copy(pos).lerp(this.camera.position, land * 0.55); this.ball.scale.setScalar(outBack(ramp(t, 41.4, 42.4)) * (1 + land * 1.4) || 0.001); this.ball.rotation.y = time; this.ballMat.uniforms.uGlow.value = 0.05 + land * 0.12;
    this.light.position.copy(pos).add(v3(0, 1, 6)); this.light.intensity = 14 + glow * 160;
  }
}
