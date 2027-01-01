import * as THREE from 'three';
import gsap from 'gsap';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FILM, Punch, punchAt, REST, sceneAt } from '../edit';
import { World, Ctx } from './World';
import { makeEnvironment } from './materials';
import { clamp, NOISE, ramp } from './util';
import { Dimension } from '../scenes/Dimension';
import { Exchange } from '../scenes/Exchange';
import { City } from '../scenes/City';
import { Finale } from '../scenes/Finale';

/** Liquid-lens portals: during [a,b] two worlds render at once and one opens inside the other. */
const PORTALS = [{ a: 24.9, b: 26.5 }, { a: 42.0, b: 43.7 }, { a: 59.0, b: 60.6 }];
const VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';

export type Mode = 'intro' | 'cinematic' | 'interactive' | 'render';
export class Director {
  renderer: THREE.WebGLRenderer; worlds: World[] = []; mode: Mode = 'intro'; t = 0; clock = 0; target = 0;
  play = { u: 0 }; private calm = matchMedia('(prefers-reduced-motion: reduce)').matches; film: gsap.core.Tween; mouse = new THREE.Vector2(); private smoothMouse = new THREE.Vector2(); private raw = new THREE.Vector2(9, 9);
  onTime: (t: number) => void = () => {}; onEnd: () => void = () => {}; onHover: (label: string | null, x: number, y: number) => void = () => {}; onPulse: () => void = () => {};
  private A!: THREE.WebGLRenderTarget; private B!: THREE.WebGLRenderTarget; private X!: THREE.WebGLRenderTarget; private bloom!: UnrealBloomPass;
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); private qs = new THREE.Scene(); private qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private mix; private grade; private ray = new THREE.Raycaster(); private hov: string | null = null;
  private w = 1; private h = 1; private dpr = 1; private slow = 0; private tick: (time: number, dt: number) => void; private off: (() => void)[] = [];
  constructor(public canvas: HTMLCanvasElement, public quality: number) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, preserveDrawingBuffer: true });
    this.renderer.toneMapping = THREE.NoToneMapping; this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; this.renderer.info.autoReset = false;
    this.film = gsap.to(this.play, { u: FILM, duration: FILM, ease: 'none', paused: true, onComplete: () => this.onEnd() });
    this.mix = new THREE.ShaderMaterial({ depthTest: false, uniforms: { a: { value: null }, b: { value: null }, uP: { value: 0 }, uAsp: { value: 1 }, uT: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 vU;uniform sampler2D a,b;uniform float uP,uAsp,uT;${NOISE}
      void main(){vec2 p=(vU-.5)*vec2(min(uAsp,1.),1./max(uAsp,1.))*vec2(uAsp>1.?1.:1.,1.);p=(vU-.5)*(uAsp>1.?vec2(uAsp,1.):vec2(1.,1./uAsp));float l=length(p);vec2 n=p/max(l,1e-4);
      float reach=length(uAsp>1.?vec2(uAsp,1.):vec2(1.,1./uAsp))*.5+.25;float r=uP*uP*reach;r*=1.+(vnoise(vec3(n*1.3+5.,uT*1.2))-.5)*.55*(1.-uP);float d=l-r;
      float th=.02+.06*uP;float rim=smoothstep(th,0.,abs(d));vec2 inv=n/(uAsp>1.?vec2(uAsp,1.):vec2(1.,1./uAsp));
      if(d<0.){float k=smoothstep(-th*2.6-r*.35,0.,d);vec2 o=-inv*k*k*.34;vec3 c=vec3(texture2D(b,vU+o*1.03).r,texture2D(b,vU+o).g,texture2D(b,vU+o*.97).b);float li=.08+.92*pow(.5+.5*dot(n,normalize(vec2(-.6,.8))),4.);c+=vec3(.35,.9,.3)*pow(k,14.)*.3*li+vec3(1.)*pow(k,60.)*.55*li;gl_FragColor=vec4(c,1.);}
      else{float k=smoothstep(th*3.2,0.,d);vec2 o=inv*k*k*.12;vec3 c=vec3(texture2D(a,vU+o*1.15).r,texture2D(a,vU+o).g,texture2D(a,vU+o*.85).b);gl_FragColor=vec4(c*(1.-.6*k)+vec3(.03,.3,.08)*pow(k,8.)*.25,1.);}}` });
    this.grade = new THREE.ShaderMaterial({ depthTest: false, uniforms: { a: { value: null }, uT: { value: 0 }, uKick: { value: 0 }, uFade: { value: 1 }, uAsp: { value: 1 }, uZoom: { value: 0 }, uOff: { value: new THREE.Vector2() }, uRoll: { value: 0 }, uSplit: { value: 0 }, uFlash: { value: 0 }, uBlur: { value: 0 }, uGl: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 vU;uniform sampler2D a;uniform float uT,uKick,uFade,uAsp,uZoom,uRoll,uSplit,uFlash,uBlur,uGl;uniform vec2 uOff;
      float h1(float x){return fract(sin(x*91.7)*4373.3);}
      vec3 tap(vec2 q,vec2 o){return vec3(texture2D(a,q+o).r,texture2D(a,q).g,texture2D(a,q-o).b);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 p=vU-.5;float r=dot(p,p);vec2 o=p*r*(.012+uKick*.09)+vec2(uSplit*.006,0.);
      vec2 q=p*vec2(uAsp,1.);float cs=cos(uRoll),sn=sin(uRoll);q=mat2(cs,sn,-sn,cs)*q;q=q/vec2(uAsp,1.)*(1.-uZoom-abs(uRoll)*.9)+uOff*(1.-step(uZoom,.0001));
      if(uGl>0.){float row=floor(vU.y*22.),tk=floor(uT*18.);float on=step(.62,h1(row+tk*7.));q.x+=on*(h1(row*3.+tk)-.5)*.22*uGl;o.x+=on*.02*uGl;}
      vec3 c=vec3(0.);if(uBlur>.002){float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);for(int i=0;i<12;i++){float k=(float(i)+j)/12.;c+=tap(.5+q*(1.-uBlur*k),o);}c/=12.;}else c=tap(.5+q,o);
      c+=c*uFlash*3.+vec3(.55,1.,.45)*uFlash*.22;
      c*=1.-r*.85;c=aces(c*1.35);c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));
      float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*97.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.022;gl_FragColor=vec4(c*uFade,1.);}` });
    this.qs.add(this.quad); this.quad.frustumCulled = false;
    this.tick = (time, dt) => this.step(Math.min(dt, 100) / 1000);
  }
  /** Builds worlds one at a time so the loader can breathe. */
  async load(progress: (p: number) => void) {
    const env = makeEnvironment(this.renderer), ctx: Ctx = { ...env, q: this.quality }; const make = [Dimension, Exchange, City, Finale];
    if (this.mode === "render") this.setSize(360, 640, 1); else this.resize();
    for (let i = 0; i < 4; i++) { this.worlds.push(new make[i](ctx)); progress((i + 0.6) / 4); await new Promise((r) => setTimeout(r, 16)); this.warm(i); progress((i + 1) / 4); await new Promise((r) => setTimeout(r, 16)); }
    this.renderer.setRenderTarget(null);
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void) => { window.addEventListener(k, f, { passive: true }); this.off.push(() => window.removeEventListener(k, f)); };
    on('resize', () => this.resize()); on('pointermove', (e) => { this.raw.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); if (e.pointerType !== 'touch') this.mouse.copy(this.raw); });
    this.canvas.addEventListener('click', this.click);
  }
  /** Compiles every shader up front by drawing each world once with nothing hidden. */
  private warm(i: number) { const w = this.worlds[i], hid: THREE.Object3D[] = []; w.frame(w.keys[1].t, 0, 1, this.mouse, 500); w.scene.traverse((o) => { if (!o.visible) { hid.push(o); o.visible = true; } }); const r = this.renderer; r.setRenderTarget(this.A); r.setScissorTest(true); r.setScissor(0, 0, 8, 8); r.render(w.scene, w.camera); r.setScissorTest(false); hid.forEach((o) => (o.visible = false)); }
  private click = (e: MouseEvent) => { if (this.mode !== 'interactive') return; this.raw.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); this.active().pulse = 1; this.onPulse(); };
  start() { gsap.ticker.add(this.tick); }
  dispose() { gsap.ticker.remove(this.tick); this.film.kill(); this.off.forEach((f) => f()); this.canvas.removeEventListener('click', this.click); for (const w of this.worlds) w.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => x.dispose()); }); this.A?.dispose(); this.B?.dispose(); this.X?.dispose(); this.bloom?.dispose(); this.renderer.dispose(); }
  setSize(w: number, h: number, dpr: number) {
    this.w = w; this.h = h; this.dpr = dpr; this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    const W = Math.floor(w * dpr), H = Math.floor(h * dpr); this.A?.dispose(); this.B?.dispose(); this.X?.dispose(); this.bloom?.dispose();
    const o = { type: THREE.HalfFloatType, samples: this.quality > 0.5 ? 4 : 2, stencilBuffer: true }; this.A = new THREE.WebGLRenderTarget(W, H, o); this.B = new THREE.WebGLRenderTarget(W, H, o); this.X = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.24, 0.5, 1.05); this.bloom.setSize(W, H);
  }
  resize() { if (this.mode !== 'render') this.setSize(innerWidth, innerHeight, Math.min(devicePixelRatio, this.quality > 0.5 ? 1.75 : 1.25)); }
  active() { return this.worlds[PORTALS.filter((p) => this.t > (p.a + p.b) / 2).length]; }
  seekFilm(u: number) { this.play.u = u; this.film.time(u); }
  private step(dt: number) {
    this.clock += dt;
    if (this.mode === 'intro') this.t = 1.8 + Math.sin(this.clock * 0.3) * 0.3;
    else if (this.mode === 'cinematic') this.t = sceneAt(this.play.u);
    else if (this.mode === 'interactive') { const d = this.target - this.t; this.t += clamp(d * (1 - Math.exp(-dt * 6)), -dt * 32, dt * 32); }
    else return;
    const lead = this.mode === 'interactive' ? 1 : 0.0; this.smoothMouse.lerp(this.mouse.clone().multiplyScalar(lead), 1 - Math.exp(-dt * 4));
    // Hover: compare the pointer ray with each live hotspot's bounding sphere.
    const w = this.active(); let label: string | null = null;
    if (this.mode === 'interactive') { this.ray.setFromCamera(this.raw, w.camera); const s = new THREE.Sphere(); let best = 1e9; for (const h of w.hotspots) { let hot = false; if (this.t > h.from && this.t < h.to) { h.obj.getWorldPosition(s.center); if (h.r > 10) s.center.y += 12; s.radius = h.r; hot = this.ray.ray.intersectsSphere(s); const d = s.center.distanceTo(w.camera.position); if (hot && d < best) { best = d; label = h.label; } } h.heat += ((hot ? 1 : 0) - h.heat) * (1 - Math.exp(-dt * 7)); } }
    else for (const x of this.worlds) for (const h of x.hotspots) h.heat = 0;
    for (const x of this.worlds) x.pulse *= Math.exp(-dt * 2.4);
    if (label !== this.hov || label) this.onHover(label, this.raw.x, this.raw.y); this.hov = label;
    this.render(this.t, this.mode === 'cinematic' ? this.t : this.clock + this.t * 0.6, this.mode === 'cinematic' ? punchAt(this.play.u, this.calm) : REST); this.onTime(this.t);
    // Drop resolution, never the art, when a device can't keep up.
    this.slow = dt > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 1); if (this.slow > 45 && this.dpr > 0.8) { this.slow = -120; this.setSize(this.w, this.h, Math.max(0.8, this.dpr * 0.8)); }
  }
  render(t: number, time: number, p: Punch = REST) {
    const asp = this.w / this.h, R = this.renderer, px = Math.min(this.w, this.h) * this.dpr * 1.3; R.info.reset();
    const pi = PORTALS.findIndex((p) => t > p.a && t < p.b), idx = PORTALS.filter((p) => t >= p.b).length;
    const draw = (i: number, rt: THREE.WebGLRenderTarget) => { const w = this.worlds[i]; w.wide = asp >= 1.2 && this.mode !== 'interactive'; w.camera.zoom = this.mode === 'interactive' && asp >= 1 ? 0.84 : w.wide ? 1 - 0.18 * (ramp(t, 63.5, 65.4) - ramp(t, 73, 74.8)) - 0.15 * (ramp(t, 30.2, 31.8) - ramp(t, 41.6, 42.8)) : 1; w.frame(t, time, asp, this.smoothMouse, px); R.setRenderTarget(rt); R.clear(); R.render(w.scene, w.camera); };
    const pass = (m: THREE.ShaderMaterial, rt: THREE.WebGLRenderTarget | null) => { this.quad.material = m; R.setRenderTarget(rt); R.render(this.qs, this.qc); };
    draw(pi >= 0 ? pi : idx, this.A); let src = this.A;
    if (pi >= 0) { draw(pi + 1, this.B); const p = PORTALS[pi], m = this.mix.uniforms; m.a.value = this.A.texture; m.b.value = this.B.texture; m.uP.value = (t - p.a) / (p.b - p.a); m.uAsp.value = asp; m.uT.value = time; pass(this.mix, this.X); src = this.X; }
    this.bloom.render(R, null as never, src, 0, false);
    const kick = [6, 34.1, 45.4, 84.2].reduce((a, k) => a + (t > k ? Math.exp(-(t - k) * 5) : 0), 0), g = this.grade.uniforms; g.a.value = src.texture; g.uT.value = time; g.uKick.value = kick; g.uFade.value = ramp(t, 0, 0.5); g.uZoom.value = p.zoom; g.uOff.value.set(p.x, p.y); g.uRoll.value = p.roll; g.uSplit.value = p.split; g.uFlash.value = p.flash; g.uBlur.value = p.blur; g.uGl.value = p.glitch; g.uAsp.value = asp;
    pass(this.grade, null);
  }
  /** Deterministic frame for offline export. */
  renderFrame(u: number) { const t = (this.t = sceneAt(u)); this.smoothMouse.set(0, 0); this.render(t, t, punchAt(u)); }
}
