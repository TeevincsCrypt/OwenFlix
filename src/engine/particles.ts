import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { rng, NOISE } from './util';
import { C } from './materials';

export function sampleObject(root: THREE.Object3D, n: number, seed = 1) {
  root.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = []; root.traverse((o) => { if ((o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh) meshes.push(o as THREE.Mesh); });
  const inv = root.matrixWorld.clone().invert(), out = new Float32Array(n * 3), v = new THREE.Vector3(), R = rng(seed);
  const samplers = meshes.map((m) => {
    const s = new MeshSurfaceSampler(m).build() as MeshSurfaceSampler & { setRandomGenerator?: (f: () => number) => void };
    s.setRandomGenerator?.(R); return s;
  });
  for (let i = 0; i < n; i++) { const j = i % meshes.length; samplers[j].sample(v); v.applyMatrix4(meshes[j].matrixWorld).applyMatrix4(inv); out.set([v.x, v.y, v.z], i * 3); }
  return out;
}

/** Particles that travel from one shape to another with staggered, swirling flight. */
export class Morph extends THREE.Points {
  u: Record<string, THREE.IUniform>;
  constructor(from: Float32Array, to: Float32Array, size = 1, seed = 3) {
    const n = from.length / 3, R = rng(seed), rnd = new Float32Array(n * 4).map(() => R());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(from, 3)); g.setAttribute('aTo', new THREE.BufferAttribute(to, 3)); g.setAttribute('aR', new THREE.BufferAttribute(rnd, 4));
    const u: Record<string, THREE.IUniform> = { uP: { value: 0 }, uTime: { value: 0 }, uSize: { value: size }, uPx: { value: 1000 }, uSwirl: { value: 1 }, uGain: { value: 1 }, uA: { value: C.primary }, uB: { value: C.white } };
    super(g, new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aTo;attribute vec4 aR;uniform float uP,uTime,uSize,uPx,uSwirl;varying float vA;varying vec3 vC;uniform vec3 uA,uB;${NOISE}
        void main(){float p=clamp(uP*1.5-aR.x*.5,0.,1.);float e=p*p*(3.-2.*p);vec3 q=mix(position,aTo,e);float s=sin(p*3.14159);
        vec3 n=vec3(vnoise(q*.15+aR.y*9.+uTime*.2),vnoise(q*.15+20.+aR.z*9.),vnoise(q*.15+40.+aR.w*9.))-.5;
        q+=n*s*uSwirl*(8.+14.*aR.y);float a=s*(1.5+aR.z)*uSwirl*.35;q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy;
        vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.1);
        gl_PointSize=clamp(uSize*uPx*(.4+aR.w)*.018/d,1.,uPx*.02);vA=smoothstep(.3,3.,d)*(.55+.45*sin(uTime*3.+aR.x*40.));vC=mix(uA*1.6,uB,step(.7,aR.z));}`,
      fragmentShader: `varying float vA;varying vec3 vC;uniform float uGain;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vC*a*a*vA*uGain,1.);}`,
    }));
    this.u = u; this.frustumCulled = false;
  }
}

export function dust(n: number, box: [number, number, number], centre: [number, number, number], size = 0.6, seed = 5) {
  const R = rng(seed), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([0, 1, 2].map((k) => centre[k] + (R() - 0.5) * box[k]), i * 3);
  const m = new Morph(a, a, size, seed); m.u.uGain.value = 0.6; return m;
}
