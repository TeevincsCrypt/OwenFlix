/** Film score plus an interactive bed. Both are original, synthesised by scripts/score.py. */
export class Sound {
  on = true; private score = new Audio('audio/score.mp3'); private bed = new Audio('audio/bed.mp3'); private ac?: AudioContext; private raf = 0;
  constructor() { this.score.preload = 'auto'; this.bed.loop = true; this.bed.volume = 0; }
  private fade(v: number) { cancelAnimationFrame(this.raf); const go = () => { const d = v - this.bed.volume; if (Math.abs(d) < 0.01) { this.bed.volume = v; if (!v) this.bed.pause(); return; } this.bed.volume = Math.min(1, Math.max(0, this.bed.volume + d * 0.05)); this.raf = requestAnimationFrame(go); }; go(); }
  film(at = 0) { this.fade(0); this.score.currentTime = at; this.score.muted = !this.on; return this.score.play().catch(() => {}); }
  stopFilm() { this.score.pause(); }
  /** Seconds of score played, or null when it isn't running. */
  time() { return this.score.paused || this.score.readyState < 3 ? null : this.score.currentTime; }
  ambient() { this.stopFilm(); this.bed.muted = !this.on; this.bed.play().catch(() => {}); this.fade(0.7); }
  quiet() { this.stopFilm(); this.fade(0); }
  set(on: boolean) { this.on = on; this.score.muted = this.bed.muted = !on; }
  blip(f = 660, len = 0.5, gain = 0.06) {
    if (!this.on) return; const ac = (this.ac ??= new AudioContext()), t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    for (const k of [1, 1.5, 2.01]) { const o = ac.createOscillator(); o.frequency.setValueAtTime(f * k, t); o.frequency.exponentialRampToValueAtTime(f * k * 0.97, t + len); o.connect(g); o.start(t); o.stop(t + len); }
  }
  dispose() { this.score.pause(); this.bed.pause(); cancelAnimationFrame(this.raf); this.ac?.close(); }
}
