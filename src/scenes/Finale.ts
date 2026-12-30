import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { World, Ctx } from '../engine/World';
import { BRAND } from '../brand';
import { chrome, obsidian, liquidGlass, C } from '../engine/materials';
import { Type3D } from '../engine/type';
import { Morph, dust, sampleObject } from '../engine/particles';
import { hit, lerp, outBack, outExpo, ramp, rng, v3, Key } from '../engine/util';

const W = 9.4, H = 19.4;
function roundRect(w: number, h: number, r: number) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }

/** 60-90s. The device, then the discovery that every world so far lives inside it, then the mark. */
export class Finale extends World {
  keys: Key[] = [
    { t: 58.8, p: [1, 5, 5.5], l: [0, 4, 0], roll: 0.5 }, { t: 60.8, p: [5, 7, 6.5], l: [0, 3, 0], roll: 0.35 }, { t: 63, p: [15, 3, 13], l: [0, 1, 0], roll: 0.1 }, { t: 65.8, p: [10, -1, 27], l: [0, 0, 0] },
    { t: 69, p: [-7, 1, 31], l: [0, 0, 0], roll: -0.03 }, { t: 72.5, p: [-3, 0.5, 32], l: [0, 0, 0] }, { t: 75, p: [0, 0, 19], l: [0, 0, 0] }, { t: 77, p: [2.5, 0.6, 15], l: [0, 0, -4] },
    { t: 80.6, p: [0, 0, 31.5], l: [0, 0, 0] }, { t: 82, p: [0, 0, 32], l: [0, 0, 0] }, { t: 84.4, p: [0, 0, 27], l: [0, -0.6, 0] }, { t: 90, p: [0, 0, 24.5], l: [0, -0.6, 0] },
  ];
  phone = new THREE.Group(); screenMat; panels: { g: THREE.Group; home: THREE.Vector3; i: number }[] = []; dio = new THREE.Group(); dioRings: THREE.Object3D[] = []; dioCoin; frontWord; morph; logo; tag; sub; body; rim; shock; halo; light; streaks; glassMat; tint;
  constructor(ctx: Ctx) {
    super(ctx, 0.006, [0, 0, -1], 0.1);
    const s = this.scene, R = rng(51); s.add(this.phone);
    this.rim = chrome(0.07); this.body = obsidian(0.12);
    const ring = roundRect(W + 0.9, H + 0.9, 1.9); ring.holes.push(roundRect(W, H, 1.45));
    this.phone.add(new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.9, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.13, bevelSegments: 5, curveSegments: 24 }).translate(0, 0, -0.45), this.rim));
    for (const [y, h] of [[4, 2.2], [1.2, 1.4]]) { const b = new THREE.Mesh(new RoundedBoxGeometry(0.25, h, 0.4, 3, 0.1), this.rim); b.position.set(W / 2 + 0.66, y, 0); this.phone.add(b); }
    const back = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(W, H, 1.45), 24), new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: 0.2, color: 0x241a38, side: THREE.BackSide })); back.position.z = -0.4; this.phone.add(back);
    // The screen cuts a stencil window; the universe behind only exists through it.
    const sg = new THREE.ShapeGeometry(roundRect(W, H, 1.45), 24), win = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0x030206, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp })); win.position.z = 0.3; win.renderOrder = -10; this.phone.add(win);
    this.screenMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uOn: { value: 0 }, uImg: { value: null as THREE.Texture | null }, uHas: { value: 0 }, uV: { value: C.violet }, uSize: { value: new THREE.Vector2(W, H) } },
      vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP;uniform float uTime,uOn,uHas;uniform sampler2D uImg;uniform vec3 uV;uniform vec2 uSize;void main(){vec2 u=vP/uSize+.5;
        float q=u.y+.12*sin(u.x*4.+uTime*.6)+.06*sin(u.x*9.-uTime*.8);float fold=pow(.5+.5*sin(q*13.+uTime*.35),7.);vec3 c=mix(vec3(.012,.008,.025),uV*.55,fold*.75)+vec3(.85,.75,1.)*pow(fold,9.)*.55;c*=.35+.65*smoothstep(1.05,.2,abs(u.y-.42)*1.5);
        if(uHas>.5)c=pow(texture2D(uImg,u).rgb,vec3(2.2));float wipe=smoothstep(uOn*1.3-.3,uOn*1.3,1.-u.y+.05*sin(u.x*12.+uTime));gl_FragColor=vec4(c+uV*3.*wipe*(1.-wipe),1.-wipe);}` });
    this.timed.push(this.screenMat.uniforms.uTime); const scr = new THREE.Mesh(sg, this.screenMat); scr.position.z = 0.34; scr.renderOrder = 5; this.phone.add(scr);
    if (BRAND.screen) new THREE.TextureLoader().load(BRAND.screen, (tx) => { this.screenMat.uniforms.uImg.value = tx; this.screenMat.uniforms.uHas.value = 1; this.frontWord.removeFromParent(); });
    const cover = new THREE.Mesh(sg, liquidGlass(ctx.cube, { alpha: 0.0 })); cover.position.z = 0.5; cover.renderOrder = 6; this.phone.add(cover);
    this.frontWord = new Type3D(['MONICA'], 7.2, { logo: true, depth: 1 }); this.frontWord.position.set(0, 0, 0.75); this.phone.add(this.frontWord);
    this.glassMat = liquidGlass(ctx.cube, { alpha: 0.28 }); this.tint = new THREE.MeshBasicMaterial({ color: C.violet.clone().multiplyScalar(0.16), transparent: true, opacity: 0.78 });
    // Statements, not imitation UI: real interface art belongs in BRAND.screen.
    ([['0%', 'CONVERSION FEE'], ['0%', 'BANK WITHDRAWAL FEE'], ['ELECTRICITY', ''], ['AIRTIME', ''], ['DATA', '']] as const).forEach(([a, b], i) => {
      const g = new THREE.Group(), big = i < 2, w = big ? 7.4 : 5.6, h = big ? 4 : 1.9;
      const slab = new THREE.ExtrudeGeometry(roundRect(w, h, big ? 0.7 : 0.55), { depth: 0.22, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -0.1);
      g.add(new THREE.Mesh(slab, this.glassMat)); g.add(Object.assign(new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w, h, big ? 0.7 : 0.55), 16).translate(0, 0, -0.12), this.tint), { renderOrder: -1 }));
      const t = new Type3D([a], big ? 3.6 : [0, 0, 4.4, 3.1, 2.1][i], { depth: 0.6 }); t.position.set(0, big ? 0.65 : 0, 0.42); g.add(t); if (b) { const c = new Type3D([b], 6, { depth: 0.6 }); c.position.set(0, -1.25, 0.35); g.add(c); }
      s.add(g); this.panels.push({ g, home: [v3(-4.2, 6.7, 5), v3(4.2, 3.0, 6.5), v3(-5, -2.8, 6), v3(4.6, -5.6, 5), v3(-3.4, -7, 7)][i], i });
    });
    // Diorama: earlier worlds rebuilt at model scale behind the glass.
    const st = <T extends THREE.Material>(m: T) => Object.assign(m, { stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 1 });
    const cr = st(chrome(0.1)), dk = st(obsidian(0.25)); dk.emissive = C.violet.clone(); dk.emissiveIntensity = 0.02; dk.color.set(0x17102a);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), n = 420, city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), dk, n), wn = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), st(new THREE.MeshBasicMaterial({ color: 0xffffff })), 1500), col = new THREE.Color();
    let wi = 0; for (let i = 0; i < n; i++) { const x = (R() - 0.5) * 30, z = -2 - R() * 30, h = 0.8 + Math.pow(R(), 2.5) * 6.5, w = 0.5 + R() * 0.6; M.compose(v3(x, -9.4, z), q.identity(), v3(w, h, w)); city.setMatrixAt(i, M); for (let k = 0; k < 4 && wi < 1500; k++) { M.compose(v3(x + (R() - 0.5) * w * 0.7, -9.3 + R() * h * 0.95, z + w / 2 + 0.01), q, v3(0.09, 0.05, 0.02)); wn.setMatrixAt(wi, M); wn.setColorAt(wi++, col.copy(R() < 0.45 ? C.violet : C.white).multiplyScalar(1 + R() * 2)); } } wn.count = wi;
    this.dio.add(city, wn);
    [2.6, 3.3, 4].forEach((r, i) => { const g = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12 + i * 0.03, 10, 80), cr); g.position.set(0, 1.2, -8); this.dio.add(g); this.dioRings.push(g); });
    this.dioCoin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.25, 48).rotateX(Math.PI / 2), st(new THREE.MeshStandardMaterial({ color: 0xb79bff, metalness: 1, roughness: 0.15, emissive: C.violet, emissiveIntensity: 0.6 }))); this.dioCoin.position.set(0, 1.2, -8); this.dio.add(this.dioCoin);
    const nn = new Type3D(['₦'], 1.3, { depth: 0.6 }); st(nn.face); st(nn.side); nn.position.z = 0.2; this.dioCoin.add(nn);
    for (let i = 0; i < 9; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.13, 4, 4), i % 2 ? cr : dk); g.position.set(0, 7.2, -5 - i * 3.2); g.rotation.z = Math.PI / 4 + i * 0.16; this.dio.add(g); this.dioRings.push(g); }
    const mono = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), dk, 60); for (let i = 0; i < 60; i++) { e.set(R() * 0.5, R() * 3, R() < 0.3 ? 0.78 : 0); M.compose(v3((R() - 0.5) * 34, 4 + R() * 12, -10 - R() * 30), q.setFromEuler(e), v3(0.8, 3 + R() * 6, 0.8)); mono.setMatrixAt(i, M); } this.dio.add(mono);
    for (const m of [city, wn, mono]) m.frustumCulled = false;
    const stars = dust(ctx.q > 0.5 ? 2600 : 1000, [36, 34, 34], [0, 0, -18], 0.45, 61); st(stars.material as THREE.ShaderMaterial); this.dio.add(stars); this.timed.push(stars.u.uTime); this.pointy.push(stars.u.uPx); this.phone.add(this.dio);
    // Everything converges into the mark.
    this.logo = new Type3D(['MONICA'], 15.4, { logo: true, depth: 2 }); this.logo.position.y = 1.6; s.add(this.logo);
    this.tag = new Type3D(['MONEY MOVES', 'DIFFERENTLY.'], 11.6, { justify: true, gap: 0.3, seed: 8, depth: 0.8 }); this.tag.position.y = -2.6; s.add(this.tag);
    this.sub = new Type3D(['USDT TO NAIRA + EVERYDAY BILLS'], 11.6, { seed: 3, depth: 0.3 }); this.sub.position.y = -5.0; this.sub.face.color.copy(C.lilac); this.sub.face.emissive.copy(C.lilac); s.add(this.sub);
    const N = ctx.q > 0.5 ? 30000 : 10000, to = sampleObject(this.logo, N, 9), from = new Float32Array(N * 3); for (let i = 0; i < N; i++) { to[i * 3 + 1] += 1.6; const k = R(); if (k < 0.25) { const sd = R() < 0.5 ? -1 : 1; from.set(R() < 0.68 ? [sd * (W / 2 + 0.2), (R() - 0.5) * H, 0] : [(R() - 0.5) * W, sd * (H / 2 + 0.2), 0], i * 3); } else from.set([(R() - 0.5) * W, (R() - 0.5) * H, -R() * 14], i * 3); }
    this.morph = new Morph(from, to, 0.8, 19); this.morph.u.uSwirl.value = 0.75; s.add(this.morph); this.timed.push(this.morph.u.uTime); this.pointy.push(this.morph.u.uPx);
    this.shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.01, 6, 128), new THREE.MeshBasicMaterial({ color: C.lilac.clone().multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.shock.position.y = 1.6; s.add(this.shock);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uV: { value: C.violet } }, vertexShader: 'varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform float uK;uniform vec3 uV;void main(){float d=length(vU*vec2(1.,1.5));gl_FragColor=vec4(uV*pow(max(0.,1.-d*2.),3.)*uK,1.);}' })); this.halo.position.z = -26; s.add(this.halo);
    this.light = new THREE.PointLight(C.white, 5, 0, 1.2); this.light.position.set(6, 8, 16); s.add(this.light);
    this.streaks = dust(ctx.q > 0.5 ? 1800 : 700, [70, 60, 70], [0, 0, -8], 0.5, 71); s.add(this.streaks); this.timed.push(this.streaks.u.uTime); this.pointy.push(this.streaks.u.uPx);
    this.spot(this.phone, 8, 63, 82, 'Everything, in one place');
    for (const p of this.panels.slice(0, 2)) this.spot(p.g, 3, 66, 74, 'Zero fee');
  }
  update(t: number, time: number) {
    this.scene.environmentIntensity = 1.5;
    const L = 84.2, still = ramp(t, 80.4, 81.2), idle = 1 - still, melt = ramp(t, 82, 83), win = ramp(t, 74.4, 76.2);
    this.scene.environmentRotation.set(0, t * 0.3 * 1 + ramp(t, 84, 90) * 1.2, 0);
    this.phone.visible = t < 83.1; this.phone.rotation.set(Math.sin(time * 0.5) * 0.05 * idle, (Math.sin(time * 0.4) * 0.12 + lerp(0.5, 0, ramp(t, 60, 66))) * idle, 0); this.phone.scale.setScalar(Math.max(0.001, 1 - melt));
    this.screenMat.uniforms.uOn.value = ramp(t, 60.4, 62.6) * (1 - win);
    this.frontWord.pose((t - 63.6) / 1.1, (t - 74.2) / 0.9, 'rise', 'scatter');
    this.panels.forEach((p) => { const o = outBack(ramp(t, 65.4 + p.i * 0.45, 66.6 + p.i * 0.45)), b = ramp(t, 73.2 + p.i * 0.12, 74.4 + p.i * 0.12), k = Math.max(0, o * (1 - b)); p.g.visible = k > 0.01; p.g.scale.setScalar(k * (1 + (p.i < 2 ? this.hotspots[p.i + 1].heat * 0.1 : 0)) || 0.001); p.g.position.set(p.home.x * k, p.home.y * lerp(0.7, 1, k) + Math.sin(time * 0.8 + p.i) * 0.2, p.home.z * k); p.g.rotation.set(Math.sin(time * 0.5 + p.i) * 0.07, Math.atan2(this.camera.position.x, this.camera.position.z) * 0.8 + Math.sin(time * 0.6 + p.i * 2) * 0.1 + (1 - o) * 2, 0); });
    this.dio.visible = t > 74 && t < 83.1; this.dioRings.forEach((r, i) => { if (i < 3) r.rotation.set(Math.sin(time * 0.8 + i * 2) * 0.6, Math.cos(time * 0.7 + i * 2) * 0.6, 0); else r.rotation.z = Math.PI / 4 + i * 0.16 + time * 0.2 * (i % 2 ? 1 : -1); }); this.dioCoin.rotation.y = Math.sin(time * 0.9) * 0.7;
    this.morph.visible = t > 81.9 && t < 85.6; this.morph.u.uP.value = ramp(t, 82.2, 84.4); this.morph.u.uGain.value = ramp(t, 81.9, 82.6) * (1 - ramp(t, 84.3, 85.4)) * 1.1;
    const on = t > L - 0.4; this.logo.visible = on; if (on) { this.logo.pose(1); this.logo.setDissolve(1 - ramp(t, L - 0.4, L + 0.35)); this.logo.setGlow(hit(t, L, 1) * 3 + 0.05); this.logo.rotation.y = lerp(-0.28, 0, outExpo((t - L) / 3)); }
    this.tag.pose((t - 85.3) / 1.2); this.sub.pose((t - 86.4) / 1.0);
    const sh = outExpo((t - L) / 1.8); this.shock.visible = t > L && t < L + 2; this.shock.scale.setScalar(0.1 + sh * 40); (this.shock.material as THREE.MeshBasicMaterial).opacity = 1 - sh;
    this.halo.material.uniforms.uK.value = 0.2 * ramp(t, 60, 65) * (1 - melt) + ramp(t, L - 0.2, L + 0.4) * 0.12 + hit(t, L, 1) * 0.5;
    this.streaks.u.uGain.value = 0.6 * (1 - 0.75 * ramp(t, 84, 86)); this.light.intensity = 5 + hit(t, L, 1) * 50;
  }
}
