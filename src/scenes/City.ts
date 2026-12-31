import * as THREE from 'three';
import { World, Ctx } from '../engine/World';
import { chrome, obsidian, liquidGlass, energyPath, wetFloor, C } from '../engine/materials';
import { Type3D } from '../engine/type';
import { Mark } from '../engine/mark';
import { Morph, dust } from '../engine/particles';
import { hit, lerp, outBack, outExpo, ramp, rng, v3, Key } from '../engine/util';

const WAVES = { elec: 45.4, air: 48.3, data: 50.8, tv: 53.0, all: 55.0 };
/** 43-60s. A dead city; each kind of bill switches a district back on. */
export class City extends World {
  keys: Key[] = [
    { t: 41.8, p: [0, 26, 74], l: [0, 6, -40] }, { t: 43.8, p: [0, 7, 38], l: [0, 13, -40], roll: 0.03 }, { t: 46, p: [3.5, 5, 6], l: [-3, 15, -44], roll: -0.06 },
    { t: 47.7, p: [3, 9, -16], l: [0, 17, -80], roll: 0.03 }, { t: 49.4, p: [-4, 10, -52], l: [3, 19, -112], roll: 0.08 }, { t: 51, p: [0, 20, -88], l: [0, 27, -170], roll: -0.04 },
    { t: 52.6, p: [3, 22, -122], l: [0, 24, -205] }, { t: 53.9, p: [6, 32, -140], l: [0, 26, -230], roll: 0.1 }, { t: 55.3, p: [0, 58, -128], l: [0, 40, -240] },
    { t: 57.6, p: [0, 58, -140], l: [0, 42, -240] }, { t: 59, p: [0, 50, -192], l: [0, 46, -240] }, { t: 60.6, p: [0, 46, -231], l: [0, 46, -245], roll: 0.4 },
  ];
  city = new THREE.Group(); mats: { sh: { value: THREE.Vector4[] }; col: { value: number } }[] = []; waves = Object.values(WAVES).map(() => new THREE.Vector4(0, 0, 0, 0));
  blocks: { m: THREE.InstancedMesh; pos: THREE.Vector3[]; sc: THREE.Vector3[]; ry: number[]; slot: THREE.Vector3[]; r: number[] }[] = [];
  tower = new THREE.Group(); bolts: THREE.ShaderMaterial[] = []; masts: THREE.Group[] = []; rings: { m: THREE.Mesh; o: number }[] = []; net = new THREE.Group(); netMats: THREE.ShaderMaterial[] = []; screens: { m: THREE.Mesh; mat: THREE.ShaderMaterial }[] = []; tvG = new THREE.Group();
  roads: THREE.ShaderMaterial[] = []; signs: Record<string, Type3D> = {}; cube; cubeMat; mono; mark; sun; floor; collapsed = -1; motes;
  constructor(ctx: Ctx) {
    super(ctx, 0.0062, [0, 0.06, -1], 0.5);
    const s = this.scene, R = rng(33), hi = ctx.q > 0.5; s.add(this.city);
    const geos = [new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(0.42, 0.58, 1, 6), new THREE.CylinderGeometry(0.5, 0.5, 1, 20), new THREE.BoxGeometry(1, 1, 1, 1, 14, 1)];
    const tw = geos[3].attributes.position; for (let i = 0; i < tw.count; i++) { const a = (tw.getY(i) + 0.5) * 1.5, x = tw.getX(i), z = tw.getZ(i), k = 1 - (tw.getY(i) + 0.5) * 0.35; tw.setXYZ(i, (x * Math.cos(a) - z * Math.sin(a)) * k, tw.getY(i), (x * Math.sin(a) + z * Math.cos(a)) * k); } geos[3].computeVertexNormals();
    geos.forEach((g) => g.translate(0, 0.5, 0));
    const per = hi ? [330, 130, 110, 90] : [180, 70, 60, 50]; let slotI = 0; const side = Math.ceil(Math.cbrt(per.reduce((a, b) => a + b)));
    geos.forEach((g, gi) => {
      const mat = obsidian(0.26), sh = { value: this.waves }, col = { value: 1 };
      mat.onBeforeCompile = (p) => {
        p.uniforms.uW = sh; p.uniforms.uSolid = col; p.uniforms.uV = { value: C.primary };
        p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vOp,vOn;varying float vId;').replace('#include <begin_vertex>', `#include <begin_vertex>
          vec4 iw=instanceMatrix*vec4(position,1.);vWp=iw.xyz;vOn=normal;vOp=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vId=fract(sin(float(gl_InstanceID)*12.98)*43758.5);`);
        p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vOp,vOn;varying float vId;uniform vec4 uW[5];uniform float uSolid;uniform vec3 uV;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          {float lit=.02,fr=0.;for(int i=0;i<5;i++){float d=distance(vWp.xz,uW[i].xz);float r=uW[i].w;if(r>0.){lit=max(lit,smoothstep(r,r-6.,d));fr+=exp(-abs(d-r)*.45)*uW[i].y;}}
          float side=1.-smoothstep(.5,.8,abs(vOn.y));vec2 g=vec2(abs(vOn.x)>.6?vOp.z:vOp.x,vOp.y);
          float kind=floor(vId*3.);vec2 cell=kind<1.?vec2(1.1,.8):(kind<2.?vec2(.5,2.6):vec2(4.,.6));vec2 id=floor(g/cell),f=fract(g/cell);
          float w=step(.16,f.x)*step(f.x,.84)*step(.24,f.y)*step(f.y,.76);float on=step(.52,hh(id+vId*91.));float lum=pow(hh(id*1.7+vId*17.),3.);
          float far=smoothstep(170.,40.,length(vViewPosition));w=mix(.33,w,far);
          vec3 wc=mix(vec3(1.,.96,.86),mix(uV*2.4,vec3(.6,.9,.1),step(.8,hh(id*5.3))),step(.62,hh(id*3.1+vId)));
          float edge=exp(-vOp.y*.16)*.35;
          totalEmissiveRadiance+=(wc*w*on*(.12+lum*1.9)*lit+uV*edge*lit*.7+uV*fr*(1.4+w*2.))*side*uSolid;}`);
      };
      mat.customProgramCacheKey = () => 'city';
      const n = per[gi], m = new THREE.InstancedMesh(g, mat, n), b = { m, pos: [] as THREE.Vector3[], sc: [] as THREE.Vector3[], ry: [] as number[], slot: [] as THREE.Vector3[], r: [] as number[] };
      for (let i = 0; i < n; i++) {
        const sd = R() < 0.5 ? -1 : 1, lane = Math.floor(Math.pow(R(), 1.35) * 12), x = sd * (13 + lane * 8.5 + R() * 2.5), z = 42 - Math.floor(R() * 40) * 8.6 + R() * 2, floaty = R() < 0.09;
        const h = (7 + Math.pow(R(), 2.6) * 52) * (0.7 + Math.min(1, Math.abs(x) / 60)) * (gi === 3 ? 1.35 : 1);
        // Keep sightlines to the signs and the Monica mark clear.
        const plaza = z < -150 && Math.abs(x) < 44, hh = plaza ? Math.min(h, z < -200 && Math.abs(x) < 27 ? 5 : 20) : z < -70 && Math.abs(x) < 18 ? Math.min(h, 19) : h;
        if (plaza && floaty) { b.pos.push(v3(x * 3, 34, z)); } else b.pos.push(v3(x, floaty ? 26 + R() * 22 : 0, z)); b.sc.push(v3(4.5 + R() * 3, floaty ? h * 0.35 : hh, 4.5 + R() * 3)); b.ry.push(gi === 1 ? R() : 0); b.r.push(R());
        const k = slotI++; b.slot.push(v3((k % side) - side / 2, (Math.floor(k / side) % side) - side / 2, Math.floor(k / side / side) - side / 2).multiplyScalar(1.15));
      }
      m.frustumCulled = false; this.city.add(m); this.blocks.push(b); this.mats.push({ sh, col });
      const mir = new THREE.InstancedMesh(g, mat, n); mir.instanceMatrix = m.instanceMatrix; mir.scale.y = -1; mir.frustumCulled = false; this.city.add(mir);
    });
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), wetFloor(0.82)); this.floor.rotation.x = -Math.PI / 2; this.floor.position.set(0, 0.01, -120); this.city.add(this.floor);
    for (let i = 0; i < 9; i++) { const m = energyPath(i % 2 ? C.accent : C.primary, { speed: 0.6, packets: 9, base: 0.12 }); this.timed.push(m.uniforms.uTime); this.roads.push(m); const x = (i - 4) * 1.7; this.city.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(v3(x, 0.12, 50), v3(x, 0.12, -300)), 60, 0.07, 5), m)); }
    // ELECTRICITY: helical coil tower
    this.tower.position.set(-11, 0, -48); const cr = chrome(0.12);
    this.tower.add(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 2.6, 44, 6).translate(0, 22, 0), obsidian(0.15)));
    for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.TorusGeometry(4.6 - i * 0.36, 0.28, 10, 60), cr); d.rotation.x = Math.PI / 2; d.position.y = 5 + i * 4.4; this.tower.add(d); }
    for (let k = 0; k < 6; k++) { const pts = [...Array(46)].map((_, i) => { const a = i * 0.42 + (k / 6) * 6.283, r = 4.7 - i * 0.078; return v3(Math.cos(a) * r + (R() - 0.5) * 0.9, i, Math.sin(a) * r + (R() - 0.5) * 0.9); }); const m = energyPath(k % 2 ? C.white : C.primary, { speed: 1.6, packets: 3, base: 0.5 }); this.timed.push(m.uniforms.uTime); this.bolts.push(m); this.tower.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.1, 4), m)); }
    this.city.add(this.tower);
    // AIRTIME: lattice masts emitting rings
    [[11, -100, 38], [-21, -118, 34], [17, -128, 46]].forEach(([x, z, h], j) => {
      const g = new THREE.Group(); g.position.set(x, 0, z);
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + 0.78; const l = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(v3(Math.cos(a) * 3, 0, Math.sin(a) * 3), v3(0, h, 0)), 1, 0.18, 6), cr); g.add(l); }
      for (let k = 1; k < 9; k++) { const r = 3 * (1 - k / 9) * 1.4, f = new THREE.Mesh(new THREE.TorusGeometry(Math.max(r * 0.72, 0.3), 0.1, 4, 4), cr); f.rotation.x = Math.PI / 2; f.position.y = (h * k) / 9; g.add(f); }
      for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 90), new THREE.MeshBasicMaterial({ color: C.accent.clone().multiplyScalar(2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = Math.PI / 2; m.position.y = h; g.add(m); this.rings.push({ m, o: k / 4 + j * 0.13 }); }
      g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.8), new THREE.MeshBasicMaterial({ color: C.white.clone().multiplyScalar(2) })).translateY(h)); this.city.add(g); this.masts.push(g);
    });
    // DATA: arcs stitched across the skyline
    for (let i = 0; i < (hi ? 34 : 18); i++) { const a = v3((R() - 0.5) * 110, 14 + R() * 18, -125 - R() * 95), b = v3((R() - 0.5) * 110, 14 + R() * 18, -125 - R() * 95), mid = a.clone().lerp(b, 0.5).setY(34 + a.distanceTo(b) * 0.2); const m = energyPath(i % 3 ? C.primary : C.white, { speed: 0.9, packets: 3, base: 0.28 }); this.timed.push(m.uniforms.uTime); this.netMats.push(m); this.net.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 70, 0.1, 5), m)); }
    this.city.add(this.net);
    // TV + INTERNET: a curved wall of living panels
    for (let i = 0; i < 28; i++) { const mat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uOn: { value: 0 }, uId: { value: i }, uV: { value: C.primary } }, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vU;uniform float uTime,uOn,uId;uniform vec3 uV;void main(){vec2 p=vU-.5;float a=uId*1.7;float w=sin((p.x*cos(a)+p.y*sin(a))*9.+uTime*2.+uId)+sin(length(p)*14.-uTime*3.);vec3 c=mix(uV*.35,vec3(.75,1.,.35)*1.2,smoothstep(.5,1.7,w));float b=step(.03,vU.x)*step(vU.x,.97)*step(.04,vU.y)*step(vU.y,.96);gl_FragColor=vec4(c*uOn*b+vec3(.012),1.);}` }); this.timed.push(mat.uniforms.uTime); const c = i % 7, r = Math.floor(i / 7), a = (c - 3) * 0.13, m = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 3.1), mat); m.position.set(Math.sin(a) * 38, 10 + r * 3.5, -192 - 8 + (1 - Math.cos(a)) * 38); m.rotation.y = -a; this.tvG.add(m); this.screens.push({ m, mat }); }
    this.city.add(this.tvG);
    const sign = (k: string, l: string[], w: number, p: [number, number, number]) => { const t = new Type3D(l, w, { seed: k.length, depth: 1.6, gap: 0.24 }); t.position.set(...p); s.add(t); return (this.signs[k] = t); };
    sign('elec', ['ELECTRICITY'], 24, [1.5, 20, -40]); sign('air', ['AIRTIME'], 19, [0, 24, -88]); sign('data', ['DATA'], 26, [0, 34, -160]); sign('tv', ['TV + INTERNET'], 29, [0, 31, -186]);
    sign('every', ['EVERYDAY', 'PAYMENTS.'], 58, [0, 58, -232]); sign('one', ['ONE', 'PLACE.'], 46, [0, 58, -232]); sign('fine', ['SOME BILLERS CHARGE A SERVICE FEE'], 29, [0, 48.6, -200]);
    this.mono = new Type3D(['MONICA'], 38, { depth: 2 }); this.mono.position.set(0, 17, -232); this.city.add(this.mono); this.mark = new Mark(24); this.mark.position.set(0, 32, -236); this.city.add(this.mark);
    this.cubeMat = liquidGlass(ctx.cube, { alpha: 0.5 }); this.cube = new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), this.cubeMat); this.cube.position.set(0, 46, -240); s.add(this.cube);
    this.sun = new THREE.DirectionalLight(C.accent, 1.2); this.sun.position.set(-30, 60, -160); s.add(this.sun);
    this.motes = dust(hi ? 3500 : 1200, [150, 60, 330], [0, 30, -120], 0.9, 14); s.add(this.motes); this.timed.push(this.motes.u.uTime); this.pointy.push(this.motes.u.uPx);
    this.spot(this.tower, 14, 44, 48.5, 'Electricity'); this.spot(this.masts[0], 14, 47, 51.5, 'Airtime'); this.spot(this.signs.data, 14, 50.5, 53, 'Data'); this.spot(this.signs.tv, 14, 52.8, 55, 'TV and internet');
    this.layout(0);
  }
  private layout(k: number) {
    if (k === this.collapsed) return; this.collapsed = k;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), c = v3(0, 46, -240), cell = v3(1, 1, 1);
    for (const b of this.blocks) { for (let i = 0; i < b.pos.length; i++) { const u = ramp(k * 1.5 - b.r[i] * 0.5, 0, 1), sw = Math.sin(u * Math.PI); p.copy(b.pos[i]).lerp(cell.copy(b.slot[i]).add(c), u); p.y += sw * 18; p.x += sw * (b.r[i] - 0.5) * 40; sc.copy(b.sc[i]).lerp(cell.set(1, 1, 1), Math.pow(u, 0.6)); e.set(sw * 2 * b.r[i], b.ry[i] + sw * 3, 0); M.compose(p, q.setFromEuler(e), sc); b.m.setMatrixAt(i, M); } b.m.instanceMatrix.needsUpdate = true; }
  }
  update(t: number, time: number) {
    const W = WAVES, set = (i: number, x: number, z: number, t0: number, sp: number) => this.waves[i].set(x, hit(t, t0, 2.6) * 1.4, z, t > t0 ? outExpo((t - t0) / 3.2) * sp : 0);
    set(0, -11, -48, W.elec, 62); set(1, 8, -108, W.air, 62); set(2, 0, -170, W.data, 85); set(3, 0, -200, W.tv, 95); set(4, 0, -160, W.all, 330);
    const col = ramp(t, 57.7, 59.4), h = (i: number) => this.hotspots[i].heat; this.layout(col);
    this.mats.forEach((m) => (m.col.value = 1 + this.pulse * 0.8 + col * 0.6));
    this.scene.environmentRotation.set(0, t * 0.1, 0);
    this.scene.environmentIntensity = lerp(0.3, 0.85, ramp(t, 45, 55)); this.sun.intensity = 1.1 * ramp(t, 52, 56);
    this.floor.visible = t < 59; (this.floor.material as THREE.MeshBasicMaterial).opacity = 0.82 + 0.18 * ramp(t, 57.5, 58.4);
    const gone = 1 - ramp(t, 57.6, 58.6); 
    this.roads.forEach((r, i) => { r.uniforms.uFill.value = 0.12 * ramp(t, 43, 45) + 0.88 * ramp(t, 45.6 + i * 0.05, 54); r.uniforms.uGain.value = gone; });
    const eOn = ramp(t, W.elec, W.elec + 0.9), flick = eOn * (0.75 + 0.25 * Math.sin(time * 31) * Math.sin(time * 17)); this.bolts.forEach((b) => { b.uniforms.uFill.value = ramp(t, W.elec - 0.3, W.elec + 1); b.uniforms.uGain.value = flick * (1.1 + hit(t, W.elec, 1.5) * 2 + h(0) * 1.5); });
    for (const g of [this.tower, ...this.masts]) g.scale.setScalar(Math.max(0.001, gone));
    this.rings.forEach((r) => { const p = (time * 0.42 + r.o) % 1; r.m.visible = t > W.air; r.m.scale.setScalar(1 + p * (12 + h(1) * 8)); (r.m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * (1 - p) * ramp(t, W.air, W.air + 0.5) * gone; });
    this.netMats.forEach((m, i) => { m.uniforms.uFill.value = ramp(t, W.data + i * 0.03, W.data + 1.1 + i * 0.03); m.uniforms.uGain.value = gone * (1 + h(2)); }); this.net.visible = t > W.data && gone > 0.01;
    this.screens.forEach((s, i) => { s.mat.uniforms.uOn.value = ramp(t, W.tv + (i % 7) * 0.07, W.tv + 0.3 + (i % 7) * 0.07) * (1 + h(3)) * gone; }); this.tvG.visible = gone > 0.01 && t > 51;
    const S = this.signs; S.elec.pose((t - 45.3) / 0.8, (t - 47.3) / 0.8, 'slam', 'part'); S.air.pose((t - 48.1) / 0.8, (t - 50.0) / 0.8, 'slam', 'part'); S.data.pose((t - 50.7) / 0.8, (t - 52.4) / 0.6, 'slam', 'fall'); S.tv.pose((t - 52.8) / 0.7, (t - 54.4) / 0.6, 'slam', 'fall');
    S.every.pose((t - 54.5) / 0.9, (t - 56.1) / 0.5, 'rise', 'fall'); S.one.pose((t - 56.4) / 0.7, (t - 57.9) / 0.8, 'slam', 'scatter'); S.fine.pose((t - 54.9) / 0.6, (t - 57.6) / 0.5);
    S.one.setGlow(hit(t, 56.7, 0.7) * 1.2); S.elec.setGlow(hit(t, W.elec, 1) * 2);
    this.mono.setGlow(ramp(t, 53, 55) * 0.5); this.mono.scale.setScalar(Math.max(0.001, gone)); this.mono.pose((t - 54.5) / 0.9); this.mono.visible &&= gone > 0.01; this.mark.unfurl(gone > 0.01 ? (t - 54.6) / 1.3 : 0); this.mark.scale.setScalar(Math.max(0.001, gone)); this.mark.rotation.y = Math.sin(time * 0.7) * 0.35;
    const cu = ramp(t, 58.3, 59.4); this.cube.visible = cu > 0.01; this.cube.scale.setScalar(outBack(cu) || 0.001); this.cube.rotation.set(0, ramp(t, 58.3, 61) * 0.8, 0); this.cubeMat.uniforms.uGlow.value = 0.4 + ramp(t, 59, 60.4) * 1.3;
  }
}
