/** Two independent stems (music, effects) played sample-locked from recorded files built by scripts/mix.py.
 *  stem -> its own level -> overall level -> limiter. A missing stem is simply left out. */
export type Levels = { master: number; music: number; effects: number };
type Stem = 'music' | 'effects';
type Manifest = { tracks: Stem[]; cues: [number, number][]; loop: [number, number] }; // cues: scene second -> second in the effects file
type Live = { src: AudioBufferSourceNode; g: GainNode };
const STEMS: Stem[] = ['music', 'effects'];

export class Sound {
  on = true; private ac?: AudioContext; private man?: Manifest; private buf: Record<string, AudioBuffer> = {}; private loading?: Promise<void>;
  private lv: Levels = { master: 1, music: 1, effects: 1 }; private fader = {} as Record<keyof Levels, GainNode>; private meter?: AnalyserNode;
  private live: Partial<Record<Stem, Live>> = {}; private zero: number | null = null; private run_ = 0; private lastT: number | null = null; private busyUntil = 0;

  /** Fetches and decodes everything. Never rejects and never holds the site up for more than 8 s. */
  ready() { this.loading ??= this.load().catch((e) => console.warn('Audio unavailable', e)); return Promise.race([this.loading, new Promise<void>((r) => setTimeout(r, 8000))]); }
  private async load() {
    const get = async (f: string) => { const r = await fetch(`audio/${f}`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; };
    const man = (await (await get('manifest.json')).json()) as Manifest, off = new OfflineAudioContext(2, 1, 48000);
    await Promise.all([...man.tracks, 'tick', 'pulse'].map(async (n) => { try { this.buf[n] = await off.decodeAudioData(await (await get(`${n}.mp3`)).arrayBuffer()); } catch (e) { console.warn(`Audio track "${n}" skipped`, e); } }));
    this.man = man;
  }
  has(k: Stem) { return !!this.buf[k]; }

  /** Created inside a click or tap, which is what browsers require before they allow sound. */
  private open() {
    if (!this.ac) {
      const ac = (this.ac = new AudioContext({ latencyHint: 'playback' })), lim = ac.createDynamicsCompressor(), out = ac.createGain(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; out.gain.value = 0.82;
      const m = (this.fader.master = ac.createGain()); m.gain.value = this.on ? this.lv.master : 0; m.connect(lim); lim.connect(out); out.connect(ac.destination); this.meter = ac.createAnalyser(); out.connect(this.meter);
      for (const k of STEMS) { const f = (this.fader[k] = ac.createGain()); f.gain.value = this.lv[k]; f.connect(m); }
    }
    if (this.ac.state !== 'running') void this.ac.resume().catch(() => {});
    return this.ac;
  }
  private cut(k: Stem, fade = 0.12) { const l = this.live[k]; if (!l || !this.ac) return; const t = this.ac.currentTime; l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, fade / 3); l.src.stop(t + fade * 2); delete this.live[k]; }
  private start(k: Stem, at: number, o: { len?: number; loop?: [number, number]; fade?: number; when?: number } = {}) {
    const ac = this.ac!, b = this.buf[k]; if (!b || at >= b.duration) return; this.cut(k);
    const src = ac.createBufferSource(), g = ac.createGain(), t = o.when ?? ac.currentTime; src.buffer = b; if (o.loop) { src.loop = true; [src.loopStart, src.loopEnd] = o.loop; } src.connect(g); g.connect(this.fader[k]);
    g.gain.setValueAtTime(o.fade ? 0 : 1, t); if (o.fade) g.gain.linearRampToValueAtTime(1, t + o.fade); if (o.len) { g.gain.setValueAtTime(1, t + o.len * 0.6); g.gain.linearRampToValueAtTime(0, t + o.len); }
    src.start(t, at); if (o.len) src.stop(t + o.len); const l = { src, g }; this.live[k] = l; src.onended = () => { g.disconnect(); if (this.live[k] === l) delete this.live[k]; };
  }

  /** Starts the film mix. `now` is read again once the files are in, so a slow connection joins in sync. */
  film(now: () => number) { this.stopFilm(); this.open(); const id = this.run_; void this.ready().then(() => { if (id !== this.run_ || !this.man) return; const when = this.ac!.currentTime + 0.04, at = now() + 0.04; for (const k of STEMS) this.start(k, at, { when }); this.zero = when - at; }); }
  stopFilm() { this.run_++; this.zero = null; this.lastT = null; for (const k of STEMS) this.cut(k); }
  /** Position of the film mix as heard, or null when it isn't running. */
  time() { return this.ac?.state === 'running' && this.zero !== null ? Math.max(0, this.ac.currentTime - this.zero) : null; }

  /** Interactive site: the track loops from its drop. */
  ambient() { this.stopFilm(); this.open(); const id = this.run_; void this.ready().then(() => { if (id !== this.run_ || !this.man) return; this.lastT = 0; this.start('music', this.man.loop[0], { loop: this.man.loop, fade: 0.4 }); }); }
  quiet() { this.stopFilm(); }
  /** Fires the matching hit when the visitor scrolls through its moment. */
  travel(t: number) {
    const m = this.man, ac = this.ac; if (!m || !ac || this.lastT === null) return; const prev = this.lastT, now = ac.currentTime; this.lastT = t;
    const i = m.cues.filter((c) => c[0] <= t).length - 1; if (i < 0 || m.cues[i][0] <= prev || t - prev > 5 || now < this.busyUntil) return;
    this.busyUntil = now + 0.2; this.start('effects', m.cues[i][1], { len: Math.min(2.4, (m.cues[i + 1]?.[1] ?? 43) - m.cues[i][1] - 0.02) });
  }
  play(n: 'tick' | 'pulse') { const b = this.buf[n]; if (!b || !this.ac) return; const s = this.ac.createBufferSource(); s.buffer = b; s.connect(this.fader.effects); s.start(); }

  level(k: keyof Levels, v: number) { this.lv[k] = v; this.apply(k); }
  set(on: boolean) { this.on = on; this.apply('master'); }
  private apply(k: keyof Levels) { if (this.ac) this.fader[k].gain.setTargetAtTime(k === 'master' && !this.on ? 0 : this.lv[k], this.ac.currentTime, 0.02); }
  /** For tests: what is actually reaching the speakers. */
  probe() { const a = new Float32Array(2048); this.meter?.getFloatTimeDomainData(a); return { state: this.ac?.state, peak: Math.max(...a.map(Math.abs)), t: this.time(), live: Object.keys(this.live) }; }
  dispose() { this.stopFilm(); void this.ac?.close(); }
}
