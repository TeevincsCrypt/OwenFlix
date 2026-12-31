/** Three independent stems (music, voice, effects) played sample-locked from recorded files built by scripts/mix.py.
 *  stem -> user level -> automatic duck -> overall level -> limiter. A missing stem is simply left out. */
export type Levels = { master: number; music: number; voice: number; effects: number };
type Stem = 'music' | 'voice' | 'effects';
type Manifest = { tracks: Stem[]; talk: [number, number][]; duck: { music: number; effects: number }; cues: number[] };
type Live = { src: AudioBufferSourceNode; g: GainNode };
const STEMS: Stem[] = ['music', 'voice', 'effects'], TRIM = { music: 1, voice: 1, effects: 0.8 }, BREAKS = [12, 26, 43, 60, 75, 90];

export class Sound {
  on = true; private ac?: AudioContext; private man?: Manifest; private buf: Record<string, AudioBuffer> = {}; private loading?: Promise<void>;
  private lv: Levels = { master: 1, music: 1, voice: 1, effects: 1 }; private fader = {} as Record<keyof Levels, GainNode>; private duck = {} as Record<Stem, GainNode>; private meter?: AnalyserNode;
  private live: Partial<Record<Stem, Live>> = {}; private zero: number | null = null; private lastT = -1; private told = new Set<number>(); private dwell = { g: -1, at: 0 }; private quietUntil = 0;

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
      for (const k of STEMS) { const f = (this.fader[k] = ac.createGain()), d = (this.duck[k] = ac.createGain()); f.gain.value = this.lv[k] * TRIM[k]; f.connect(d); d.connect(m); }
    }
    if (this.ac.state !== 'running') void this.ac.resume().catch(() => {});
    return this.ac;
  }
  private cut(k: Stem, fade = 0.12) { const l = this.live[k]; if (!l || !this.ac) return; const t = this.ac.currentTime; l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, fade / 3); l.src.stop(t + fade * 2); delete this.live[k]; }
  private run(k: Stem, at: number, o: { len?: number; loop?: boolean; fade?: number; when?: number; until?: number } = {}) {
    const ac = this.ac!, b = this.buf[k]; if (!b || at >= b.duration) return; this.cut(k);
    const src = ac.createBufferSource(), g = ac.createGain(), t = o.when ?? ac.currentTime; src.buffer = b; src.loop = !!o.loop; src.connect(g); g.connect(this.fader[k]);
    g.gain.setValueAtTime(o.fade ? 0 : 1, t); if (o.fade) g.gain.linearRampToValueAtTime(1, t + o.fade); if (o.len) { g.gain.setValueAtTime(1, t + o.len * 0.6); g.gain.linearRampToValueAtTime(0, t + o.len); }
    src.start(t, at); if (o.len ?? o.until) src.stop(t + (o.len ?? o.until!)); const l = { src, g }; this.live[k] = l; src.onended = () => { g.disconnect(); if (this.live[k] === l) delete this.live[k]; };
  }
  /** Lowers music and effects under each phrase and lets them back up in the gaps. */
  private duckFor(at: number, when: number, until = Infinity) {
    for (const k of ['music', 'effects'] as const) {
      const p = this.duck[k].gain, low = 10 ** (-this.man!.duck[k] / 20); p.cancelScheduledValues(0); p.setTargetAtTime(1, when, 0.05);
      for (const [a, b] of this.man!.talk) if (b > at && a < until) { p.setTargetAtTime(low, Math.max(when, when + a - at - 0.12), 0.04); p.setTargetAtTime(1, when + b - at, 0.16); }
    }
  }

  /** Starts the film mix. `now` is read again once the files are in, so a slow connection joins in sync. */
  film(now: () => number) {
    this.open(); this.zero = NaN; const token = (this.lastT = Math.random());
    void this.ready().then(() => { if (this.lastT !== token || !this.man) return; const ac = this.ac!, when = ac.currentTime + 0.04, at = now() + 0.04; for (const k of STEMS) this.run(k, at, { when }); this.duckFor(at, when); this.zero = when - at; });
  }
  stopFilm() { this.zero = null; this.lastT = -1; for (const k of STEMS) this.cut(k); }
  /** Position of the film mix as heard, or null when it isn't running. */
  time() { return this.ac?.state === 'running' && this.zero !== null && !Number.isNaN(this.zero) ? this.ac.currentTime - this.zero : null; }

  ambient() { this.stopFilm(); this.open(); this.told.clear(); this.dwell.g = -1; this.lastT = 0; void this.ready().then(() => { if (this.man && this.lastT >= 0 && this.zero === null) { this.duckFor(91, this.ac!.currentTime); this.run('music', 0, { loop: true, fade: 1.2 }); } }); }
  quiet() { this.stopFilm(); }
  /** Interactive site: fires the matching hit when the visitor scrolls through its moment, and each chapter's narration once. */
  travel(t: number) {
    const m = this.man, ac = this.ac; if (!m || !ac || this.lastT < 0) return; const prev = this.lastT, now = ac.currentTime; this.lastT = t;
    const i = m.cues.filter((c) => c <= t).length - 1; if (i >= 0 && m.cues[i] > prev && t - prev < 5 && now > this.quietUntil) { this.quietUntil = now + 0.25; const c = m.cues[i]; this.run('effects', c, { len: Math.min(3.5, (m.cues[i + 1] ?? 90) - c - 0.02) }); }
    const c = BREAKS.findIndex((b) => t < b), lines = m.talk.filter((l) => l[0] >= (BREAKS[c - 1] ?? 0) && l[0] < BREAKS[c]); if (c !== this.dwell.g) this.dwell = { g: c, at: now };
    if (lines.length && t >= lines[0][0] - 0.05 && !this.told.has(c) && !this.live.voice && now - this.dwell.at > 0.4) { this.told.add(c); const a = lines[0][0] - 0.05, b = lines[lines.length - 1][1] + 0.4; this.run('voice', a, { until: b - a }); this.duckFor(a, now, b); }
  }
  play(n: 'tick' | 'pulse') { const b = this.buf[n]; if (!b || !this.ac) return; const s = this.ac.createBufferSource(); s.buffer = b; s.connect(this.fader.effects); s.start(); }

  level(k: keyof Levels, v: number) { this.lv[k] = v; this.apply(k); }
  set(on: boolean) { this.on = on; this.apply('master'); }
  private apply(k: keyof Levels) { if (this.ac) this.fader[k].gain.setTargetAtTime(k === 'master' ? (this.on ? this.lv.master : 0) : this.lv[k] * TRIM[k], this.ac.currentTime, 0.02); }
  /** For tests: what is actually reaching the speakers. */
  probe() { const a = new Float32Array(2048); this.meter?.getFloatTimeDomainData(a); return { state: this.ac?.state, peak: Math.max(...a.map(Math.abs)), t: this.time(), live: Object.keys(this.live), duck: this.ac ? this.duck.effects.gain.value : 1 }; }
  dispose() { this.stopFilm(); void this.ac?.close(); }
}
