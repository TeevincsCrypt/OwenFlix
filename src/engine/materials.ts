import * as THREE from 'three';
import { BRAND } from '../brand';
import { NOISE } from './util';

export const C = {
  primary: new THREE.Color(BRAND.colors.primary), accent: new THREE.Color(BRAND.colors.accent),
  white: new THREE.Color(BRAND.colors.white), black: new THREE.Color(BRAND.colors.black),
};

/** A dark photographic studio: thin softboxes and one brand-green wash. This is what the chrome and glass reflect. */
export function makeEnvironment(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const card = (w: number, h: number, pos: [number, number, number], color: THREE.Color, k: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: color.clone().multiplyScalar(k) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 c;void main(){vec2 e=smoothstep(0.,.5,u)*smoothstep(0.,.5,1.-u);gl_FragColor=vec4(c*e.x*e.y*mix(.35,1.,u.y)+.003,1.);}' }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  s.background = new THREE.Color(0x020604);
  card(1.2, 16, [-9, 2, 4], C.white, 6.5); card(0.6, 16, [-7, 2, 7], C.white, 5);
  card(14, 1.0, [0, 10, 2], C.white, 6); card(9, 4, [3, 9, -6], C.accent, 1.3);
  card(5, 12, [10, 0, 2], C.primary, 4.4); card(0.35, 14, [8, 1, 7], C.white, 6);
  card(12, 5, [0, -9, 3], C.primary, 1.3); card(3, 9, [-4, 0, -10], C.primary, 3); card(0.4, 12, [4, 0, 10], C.accent, 2.5);
  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(0.1, 50, cube).update(renderer, s);
  const pm = new THREE.PMREMGenerator(renderer);
  const pmrem = pm.fromScene(s, 0.015).texture; pm.dispose();
  return { cube: cube.texture, pmrem };
}

/** Adds a noise dissolve with a burning lime edge to any standard material. */
export function dissolvable<T extends THREE.MeshStandardMaterial>(m: T, scale = 1.2) {
  const u = { value: 0 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDis = u;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDp=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDp;uniform float uDis;${NOISE}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(uDis>.001){float dn=fbm(vDp*${scale.toFixed(2)});float de=dn-mix(.1,.95,uDis);if(de<0.)discard;totalEmissiveRadiance+=vec3(.6,1.35,.15)*smoothstep(.05,0.,de)*1.5;}`);
  };
  m.customProgramCacheKey = () => 'dis' + scale;
  return Object.assign(m, { dis: u });
}

export const chrome = (rough = 0.09, color = 0xdfeae2) => new THREE.MeshStandardMaterial({ metalness: 1, roughness: rough, color });
export const obsidian = (rough = 0.22) => new THREE.MeshStandardMaterial({ metalness: 0.9, roughness: rough, color: 0x14231a });

/** Liquid glass: displaced surface, dispersive refraction and fresnel reflection of the studio. */
export function liquidGlass(cube: THREE.CubeTexture, o: { wobble?: number; freq?: number; alpha?: number } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, side: THREE.FrontSide,
    uniforms: { uEnv: { value: cube }, uTime: { value: 0 }, uWob: { value: o.wobble ?? 0 }, uFreq: { value: o.freq ?? 1 }, uGlow: { value: 0 }, uAlpha: { value: o.alpha ?? 1 }, uBrand: { value: C.primary } },
    vertexShader: `uniform float uTime,uWob,uFreq;varying vec3 vN,vP;varying float vH;${NOISE}
      float d(vec3 p){return (vnoise(p*uFreq+vec3(0.,uTime*.5,uTime*.3))*.8+vnoise(p*uFreq*2.+uTime*.4)*.2-.5)*uWob;}
      void main(){vec3 p=position,n=normal;vH=0.;
      if(uWob>0.001){vec3 a=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),b=cross(n,a);float e=.06;
        float d0=d(p);vec3 q=p+n*d0,qa=p+a*e;qa+=n*d(qa);vec3 qb=p+b*e;qb+=n*d(qb);n=normalize(cross(qa-q,qb-q));p=q;vH=d0;}
      vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform samplerCube uEnv;uniform float uGlow,uAlpha;uniform vec3 uBrand;varying vec3 vN,vP;varying float vH;
      void main(){vec3 V=normalize(vP-cameraPosition),N=normalize(vN);float f=pow(1.-max(dot(-V,N),0.),3.);
      vec3 N2=normalize(N+.55*sin(vP.yzx*1.7+N*3.));vec3 r=vec3(textureCube(uEnv,refract(V,N,.72)).r,textureCube(uEnv,refract(V,N,.69)).g,textureCube(uEnv,refract(V,N,.65)).b)*.3;vec3 q=refract(reflect(V,-N2),N,.8);r+=vec3(textureCube(uEnv,q+N*.04).r,textureCube(uEnv,q).g,textureCube(uEnv,q-N*.05).b)*.55;r=r*r*1.5+r*.12;
      vec3 l=textureCube(uEnv,reflect(V,N)).rgb;
      vec3 c=r*vec3(.3,.8,.34)*.62+l*(.12+f*1.2)+uBrand*(f*.22+uGlow*pow(max(dot(-V,N),0.),5.)*2.2);
      gl_FragColor=vec4(c,clamp(mix(uAlpha,1.,f)+dot(l,vec3(.05)),0.,1.));}`,
  });
}

/** Light travelling along a tube (uv.x). uFill draws it on; packets keep moving afterwards. */
export function energyPath(color: THREE.Color, o: { speed?: number; packets?: number; base?: number } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uFill: { value: 1 }, uGain: { value: 1 }, uC: { value: color }, uK: { value: new THREE.Vector3(o.speed ?? 0.3, o.packets ?? 4, o.base ?? 0.15) } },
    vertexShader: `varying vec2 vU;varying float vD;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float uTime,uFill,uGain;uniform vec3 uC,uK;varying vec2 vU;varying float vD;
      void main(){if(vU.x>uFill)discard;float s=fract(vU.x*uK.y-uTime*uK.x);float p=pow(s,14.);float head=smoothstep(.05,0.,uFill-vU.x)*step(uFill,.999);
      vec3 c=uC*(uK.z+p*2.6)+vec3(1.)*(p*p*1.5+head*3.);gl_FragColor=vec4(c*uGain*exp(-vD*.006),1.);}`,
  });
}

/** Wet black floor laid over mirrored geometry. */
export const wetFloor = (opacity = 0.8) => new THREE.MeshBasicMaterial({ color: 0x010402, transparent: true, opacity });
