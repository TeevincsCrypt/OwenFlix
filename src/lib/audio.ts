/**
 * All sound is synthesized live with the Web Audio API: no audio files, no licensing questions.
 * To use real recordings, drop files in public/sounds/ and call `playFile("sounds/x.mp3")`.
 * The one exception is the narrator: short MP3 lines in public/sounds/voiceover/, played with `speak()`.
 */
import { asset } from "../config";

export type SoundName =
  | "click"
  | "hover"
  | "whoosh"
  | "tick"
  | "reelStop"
  | "chime"
  | "coin"
  | "jackpot"
  | "fanfare"
  | "boom"
  | "vault"
  | "drumroll"
  | "anthem"
  | "shimmer";

const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12); // MIDI note number to Hz

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfx!: GainNode;
  private musicBus!: GainNode;
  private reverb!: ConvolverNode;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private voiceBus!: GainNode;
  private voiceFiles = new Map<string, Promise<ArrayBuffer | null>>();
  private voiceBuffers = new Map<string, Promise<AudioBuffer | null>>();
  private voiceLine: { src: AudioBufferSourceNode; gain: GainNode; done: () => void } | null = null;
  muted = false;

  /** Must be called from a user gesture (click or tap) before sound can play. */
  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master.connect(comp).connect(ctx.destination);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0;
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this.impulse(2.6);
      const wet = ctx.createGain();
      wet.gain.value = 0.28;
      this.sfx.connect(this.master);
      this.sfx.connect(this.reverb);
      this.musicBus.connect(this.master);
      this.musicBus.connect(this.reverb);
      this.reverb.connect(wet).connect(this.master);
      this.voiceBus = ctx.createGain();
      this.voiceBus.gain.value = 1.15;
      this.voiceBus.connect(this.master);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  get ready() {
    return !!this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.stopVoice();
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  private tone(freq: number, start: number, dur: number, o: { type?: OscillatorType; gain?: number; attack?: number; to?: number; dest?: AudioNode; detune?: number } = {}) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type ?? "sine";
    osc.frequency.setValueAtTime(freq, start);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, start + dur);
    if (o.detune) osc.detune.value = o.detune;
    const peak = o.gain ?? 0.2;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + (o.attack ?? 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(o.dest ?? this.sfx);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private noise(start: number, dur: number, o: { gain?: number; freq?: number; to?: number; q?: number; type?: BiquadFilterType; attack?: number } = {}) {
    const ctx = this.ctx!;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = o.type ?? "bandpass";
    f.frequency.setValueAtTime(o.freq ?? 1000, start);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, start + dur);
    f.Q.value = o.q ?? 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(o.gain ?? 0.2, start + (o.attack ?? 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(this.sfx);
    src.start(start);
  }

  private bell(freq: number, t: number, gain = 0.12, dur = 1.6) {
    this.tone(freq, t, dur, { gain });
    this.tone(freq * 2.01, t, dur * 0.6, { gain: gain * 0.45 });
    this.tone(freq * 3.98, t, dur * 0.35, { gain: gain * 0.2 });
  }

  play(name: SoundName) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case "click":
        this.tone(1400, t, 0.05, { type: "triangle", gain: 0.08 });
        break;
      case "hover":
        this.tone(2200, t, 0.04, { gain: 0.025 });
        break;
      case "whoosh":
        this.noise(t, 0.9, { freq: 300, to: 4200, q: 0.8, gain: 0.22, attack: 0.35 });
        break;
      case "tick":
        this.noise(t, 0.03, { freq: 3500, q: 2, gain: 0.08, type: "highpass" });
        this.tone(1800, t, 0.025, { type: "square", gain: 0.015 });
        break;
      case "reelStop":
        this.tone(160, t, 0.18, { to: 55, gain: 0.35 });
        this.noise(t, 0.06, { freq: 2200, gain: 0.12 });
        this.tone(880, t + 0.02, 0.12, { type: "triangle", gain: 0.05 });
        break;
      case "chime":
        [76, 79, 84].forEach((n, i) => this.bell(NOTE(n), t + i * 0.09, 0.09));
        break;
      case "coin":
        this.tone(988, t, 0.08, { type: "square", gain: 0.05 });
        this.tone(1319, t + 0.07, 0.35, { type: "square", gain: 0.05 });
        break;
      case "shimmer":
        for (let i = 0; i < 10; i++) this.bell(NOTE(84 + ((i * 5) % 12)), t + i * 0.05, 0.035, 0.9);
        break;
      case "jackpot": {
        const seq = [60, 64, 67, 72, 76, 79, 84, 88];
        seq.forEach((n, i) => this.tone(NOTE(n), t + i * 0.07, 0.3, { type: "square", gain: 0.05 }));
        [72, 76, 79, 84].forEach((n) => this.bell(NOTE(n), t + 0.6, 0.08, 2.4));
        this.noise(t + 0.55, 1.6, { freq: 6000, q: 0.5, gain: 0.05, type: "highpass" });
        for (let i = 0; i < 14; i++) this.tone(NOTE(96 + (i % 5)), t + 0.7 + i * 0.06, 0.08, { type: "triangle", gain: 0.03 });
        break;
      }
      case "fanfare": {
        const brass = (n: number, s: number, d: number) => {
          this.tone(NOTE(n), t + s, d, { type: "sawtooth", gain: 0.06, attack: 0.03 });
          this.tone(NOTE(n), t + s, d, { type: "sawtooth", gain: 0.05, attack: 0.03, detune: 9 });
        };
        brass(67, 0, 0.18);
        brass(67, 0.2, 0.1);
        brass(67, 0.32, 0.1);
        brass(72, 0.45, 1.2);
        brass(76, 0.45, 1.2);
        brass(79, 0.45, 1.2);
        this.tone(NOTE(48), t + 0.45, 1.3, { gain: 0.25 });
        this.noise(t + 0.45, 1.4, { freq: 7000, q: 0.4, gain: 0.04, type: "highpass" });
        break;
      }
      case "boom":
        this.tone(90, t, 1.6, { to: 32, gain: 0.55 });
        this.noise(t, 1.2, { freq: 400, to: 60, q: 0.7, gain: 0.25, type: "lowpass" });
        this.tone(NOTE(43), t, 2.2, { type: "sawtooth", gain: 0.03, attack: 0.05 });
        break;
      case "vault":
        this.tone(55, t, 0.9, { type: "sawtooth", gain: 0.06, to: 48, attack: 0.1 });
        [0, 0.35, 0.7].forEach((s) => {
          this.tone(140, t + s, 0.2, { to: 60, gain: 0.3 });
          this.noise(t + s, 0.08, { freq: 1500, gain: 0.12 });
        });
        this.noise(t + 1.0, 1.6, { freq: 200, to: 3000, gain: 0.12, attack: 0.6 });
        [72, 76, 79, 84, 88].forEach((n, i) => this.bell(NOTE(n), t + 1.4 + i * 0.08, 0.07, 2));
        break;
      case "drumroll":
        for (let i = 0; i < 36; i++) this.noise(t + i * 0.05, 0.05, { freq: 900, q: 0.8, gain: 0.04 + i * 0.003 });
        this.tone(55, t + 1.8, 0.9, { to: 35, gain: 0.5 });
        this.noise(t + 1.8, 1.2, { freq: 5000, q: 0.3, gain: 0.12, type: "highpass" });
        break;
      case "anthem": {
        // A short original victory fanfare, played on bells.
        const song: [number, number][] = [
          [67, 0.5], [72, 0.5], [76, 0.5], [79, 1.5], [76, 0.5], [79, 2],
          [77, 0.5], [76, 0.5], [74, 0.5], [76, 0.5], [72, 0.5], [76, 0.5], [79, 1],
          [81, 0.5], [79, 0.5], [76, 0.5], [79, 0.5], [84, 3],
        ];
        const beat = 0.3;
        let s = 0;
        for (const [n, len] of song) {
          this.bell(NOTE(n), t + s, 0.1, Math.max(0.6, len * beat * 1.8));
          s += len * beat;
        }
        break;
      }
    }
  }

  /** Plays an audio file from /public (for real recordings, if you add any). */
  playFile(path: string) {
    if (this.muted) return;
    const a = new Audio(asset(path));
    a.volume = 0.8;
    void a.play().catch(() => undefined);
  }

  // ---------- Narrator ----------
  /** Starts downloading narrator lines early so they play on cue. */
  preloadVoice(keys: string[]) {
    keys.forEach((k) => this.voiceFile(k));
  }

  private voiceFile(key: string) {
    let f = this.voiceFiles.get(key);
    if (!f) {
      f = fetch(asset(`sounds/voiceover/${key}.mp3`))
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .catch(() => null);
      this.voiceFiles.set(key, f);
    }
    return f;
  }

  private voiceBuffer(key: string) {
    let b = this.voiceBuffers.get(key);
    if (!b) {
      const ctx = this.ctx!;
      b = this.voiceFile(key).then((data) => (data ? ctx.decodeAudioData(data.slice(0)).catch(() => null) : null));
      this.voiceBuffers.set(key, b);
    }
    return b;
  }

  /**
   * Speaks one narrator line (public/sounds/voiceover/<key>.mp3), cutting off any line already playing.
   * Lounge music dips underneath. Resolves when the line ends, or straight away if sound is off or the file is missing.
   */
  async speak(key: string, delayMs = 0): Promise<void> {
    this.stopVoice();
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const buf = await this.voiceBuffer(key);
    if (!buf || this.muted) return;
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    this.stopVoice();
    return new Promise<void>((resolve) => {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buf;
      src.connect(gain).connect(this.voiceBus);
      const line = { src, gain, done: resolve };
      src.onended = () => {
        if (this.voiceLine === line) {
          this.voiceLine = null;
          this.duckMusic(false);
        }
        resolve();
      };
      this.voiceLine = line;
      this.duckMusic(true);
      src.start();
    });
  }

  /** Fades out the line being spoken, if any. */
  stopVoice() {
    const line = this.voiceLine;
    if (!line || !this.ctx) return;
    this.voiceLine = null;
    const t = this.ctx.currentTime;
    line.gain.gain.setTargetAtTime(0, t, 0.06);
    try {
      line.src.stop(t + 0.3);
    } catch {
      /* already stopped */
    }
    line.done();
    this.duckMusic(false);
  }

  private duckMusic(down: boolean) {
    if (!this.ctx || this.musicTimer == null) return;
    this.musicBus.gain.setTargetAtTime(down ? 0.16 : 0.5, this.ctx.currentTime, down ? 0.15 : 0.8);
  }

  // ---------- Ambient lounge music (generated) ----------
  startMusic() {
    if (!this.ctx || this.musicTimer != null) return;
    const ctx = this.ctx;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(0.5, ctx.currentTime, 1.2);
    // Am9 | Fmaj7 | Cmaj7/G | E7sus: slow, warm, cinematic
    const chords = [
      [45, 57, 60, 64, 71],
      [41, 57, 60, 64, 69],
      [43, 55, 59, 64, 67],
      [40, 56, 59, 62, 64],
    ];
    const bar = 4.2;
    const playBar = () => {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.05;
      const chord = chords[this.musicStep % chords.length];
      chord.forEach((n, i) => {
        const f = NOTE(n);
        this.tone(f, t, bar + 1.2, { type: i === 0 ? "sine" : "triangle", gain: i === 0 ? 0.09 : 0.022, attack: 1.4, dest: this.musicBus });
        if (i > 0) this.tone(f, t, bar + 1.2, { type: "sine", gain: 0.018, attack: 1.6, detune: 7, dest: this.musicBus });
      });
      // a soft, sparse arpeggio on top
      const top = chord.slice(2);
      for (let k = 0; k < 4; k++) {
        const n = top[(k + this.musicStep) % top.length] + 12;
        this.tone(NOTE(n), t + 0.6 + k * 0.95, 1.4, { gain: 0.016, attack: 0.02, dest: this.musicBus });
      }
      this.musicStep++;
    };
    playBar();
    this.musicTimer = window.setInterval(playBar, bar * 1000);
  }

  stopMusic() {
    if (this.musicTimer != null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    if (this.ctx) this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
  }
}

export const audio = new AudioEngine();
