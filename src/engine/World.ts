import * as THREE from 'three';
import { Key, NOISE, sampleKeys } from './util';
export type Ctx = { cube: THREE.CubeTexture; pmrem: THREE.Texture; q: number /* 0..1 quality */ };
export type Hotspot = { obj: THREE.Object3D; r: number; from: number; to: number; label: string; heat: number };
export abstract class World {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
  abstract keys: Key[];
  hotspots: Hotspot[] = [];
  timed: THREE.IUniform[] = [];
  pointy: THREE.IUniform[] = [];
  pulse = 0; wide = false; // film framing for landscape
  sky: THREE.ShaderMaterial; private dome: THREE.Mesh;
  constructor(public ctx: Ctx, fog: number, glow: [number, number, number] = [0, 0, -1], haze = 1) {
    this.scene.environment = ctx.pmrem; this.scene.background = new THREE.Color(0x010402); this.scene.fog = new THREE.FogExp2(new THREE.Color(0.003, 0.02, 0.009).multiplyScalar(haze), fog);
    // Atmosphere: one distant light source in the haze, so far structures read as silhouettes.
    this.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uD: { value: new THREE.Vector3(...glow).normalize() }, uK: { value: 1 }, uTime: { value: 0 }, uH: { value: haze } }, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
      fragmentShader: `varying vec3 vD;uniform vec3 uD;uniform float uK,uTime,uH;${NOISE}void main(){vec3 d=normalize(vD);float a=max(dot(d,uD),0.);float n=fbm(d*3.2+uTime*.02);vec3 c=vec3(.003,.02,.009)*uH*(.5+n)+vec3(.012,.23,.07)*pow(a,14.)*(.35+n)*uH+vec3(.5,.85,.3)*pow(a,130.)*.35*uH;gl_FragColor=vec4(c*uK,1.);}` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), this.sky); this.dome.frustumCulled = false; this.dome.renderOrder = -100; this.scene.add(this.dome); this.timed.push(this.sky.uniforms.uTime);
  }
  abstract update(t: number, time: number): void;
  spot(obj: THREE.Object3D, r: number, from: number, to: number, label: string) { const h = { obj, r, from, to, label, heat: 0 }; this.hotspots.push(h); return h; }
  frame(t: number, time: number, aspect: number, mouse: THREE.Vector2, px: number) {
    const [x, y, z, lx, ly, lz, roll, fov] = sampleKeys(this.keys, t), c = this.camera;
    c.aspect = aspect;
    // `fov` spans the SHORT side of the frame, so the central square composition survives any aspect ratio.
    c.fov = aspect >= 1 ? fov : (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / aspect) * 180) / Math.PI;
    c.position.set(x, y, z); c.up.set(0, 1, 0); c.lookAt(lx, ly, lz);
    const d = Math.hypot(x - lx, y - ly, z - lz);
    c.translateX(mouse.x * d * 0.06); c.translateY(mouse.y * d * 0.04); c.lookAt(lx, ly, lz); c.rotateZ(roll);
    c.updateProjectionMatrix(); c.updateMatrixWorld();
    for (const u of this.timed) u.value = time;
    for (const u of this.pointy) u.value = px;
    this.update(t, time);
  }
}
