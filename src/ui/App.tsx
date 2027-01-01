import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND, CHAPTERS, DURATION } from '../brand';
import { FILM } from '../edit';
import { Director, Mode } from '../engine/Director';
import { Levels, Sound } from '../audio/sound';

gsap.registerPlugin(ScrollTrigger);
const Q = new URLSearchParams(location.search);
const RENDER = Q.has('render'), CLEAN = Q.has('clean'), START = 2.6;
type Phase = 'loading' | 'intro' | 'cinematic' | 'interactive' | 'ended';

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null), track = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null);
  const dir = useRef<Director>(null), snd = useRef<Sound>(null), chap = useRef(-1);
  const [phase, setPhase] = useState<Phase>('loading'), [load, setLoad] = useState(0), [error, setError] = useState(''), [chapter, setChapter] = useState(0), [sound, setSound] = useState(true), [mixer, setMixer] = useState(false), [levels, setLevels] = useState<Levels>({ master: 1, music: 1, effects: 1 });

  useEffect(() => {
    const small = Math.min(innerWidth, innerHeight) < 700 && matchMedia('(pointer: coarse)').matches; let dead = false, d: Director;
    try { d = new Director(canvas.current!, RENDER ? 1 : small || (navigator.hardwareConcurrency ?? 8) < 4 ? 0.4 : 1); }
    catch { setError('This experience needs WebGL 2. Try a recent version of Chrome, Edge, Safari or Firefox with hardware acceleration on.'); return; }
    dir.current = d; const s = (snd.current = new Sound()); if (Q.has('probe')) Object.assign(window, { sound: s, dir: d });
    const lost = (e: Event) => { e.preventDefault(); setError('The graphics context was lost. Reload the page to continue.'); }; canvas.current!.addEventListener('webglcontextlost', lost);
    if (RENDER) d.mode = 'render';
    d.load((p) => !dead && setLoad(p)).then(() => (RENDER ? undefined : s.ready())).then(() => {
      if (dead) return;
      if (RENDER) { Object.assign(window, { film: d }); document.body.dataset.ready = '1'; setPhase('cinematic'); return; }
      d.onTime = (t) => { if (bar.current) bar.current.style.transform = `scaleX(${d.mode === 'cinematic' ? d.play.u / FILM : t / DURATION})`; const c = CHAPTERS.filter((x) => t >= x.t).length - 1; if (c !== chap.current) { chap.current = c; setChapter(c); }
        if (d.mode === 'interactive') s.travel(t);
        if (d.mode === 'cinematic') { const a = s.time(); if (a !== null && Math.abs(a - d.play.u) > 0.08) d.seekFilm(Math.min(a, FILM - 0.01)); } };
      let last: string | null = null; d.onHover = (l, x, y) => { const el = tip.current; if (!el) return; if (l && l !== last) s.play('tick'); last = l; el.textContent = l; el.dataset.on = l ? '1' : ''; canvas.current!.style.cursor = l ? 'pointer' : ''; if (l) el.style.transform = `translate(${((x + 1) / 2) * innerWidth}px,${((1 - y) / 2) * innerHeight}px)`; };
      d.onPulse = () => s.play('pulse');
      d.start(); setPhase('intro'); document.body.dataset.ready = '1';
    }).catch((e) => { console.error(e); if (!dead) setError('Something went wrong while building the scene. Reload to try again.'); });
    const vis = () => { if (d.mode !== 'cinematic') return; if (document.hidden) { d.film.pause(); s.stopFilm(); } else { s.film(() => d.play.u); d.film.play(); } }; document.addEventListener('visibilitychange', vis);
    const cv = canvas.current!; return () => { dead = true; document.removeEventListener('visibilitychange', vis); cv.removeEventListener('webglcontextlost', lost); d.dispose(); s.dispose(); };
  }, []);

  const go = useCallback((m: Mode, p: Phase) => { const d = dir.current!; d.mode = m; if (m !== 'cinematic') d.film.pause(); setPhase(p); }, []);
  const cinematic = useCallback(() => { const d = dir.current!; window.scrollTo(0, 0); d.film.pause(); d.seekFilm(0); d.onEnd = () => { setPhase('ended'); }; go('cinematic', 'cinematic'); snd.current!.film(() => d.play.u); d.film.play(); }, [go]);
  const interactive = useCallback((from = 0) => { const d = dir.current!; d.t = START; d.target = START; go('interactive', 'interactive'); snd.current!.ambient(); requestAnimationFrame(() => window.scrollTo(0, from)); }, [go]);
  const home = useCallback(() => { window.scrollTo(0, 0); snd.current!.quiet(); go('intro', 'intro'); }, [go]);

  useEffect(() => { if (phase !== 'interactive') return; const st = ScrollTrigger.create({ trigger: track.current!, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { dir.current!.target = START + s.progress * (DURATION - START); } }); return () => st.kill(); }, [phase]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && (phase === 'cinematic' || phase === 'interactive' || phase === 'ended')) home(); if (e.key === 'm') toggle(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  const toggle = () => { snd.current?.set(!sound); setSound(!sound); };
  const level = (k: keyof Levels, v: number) => { snd.current?.level(k, v); setLevels((l) => ({ ...l, [k]: v })); if (!sound && v > 0) toggle(); };
  const jump = (t: number) => window.scrollTo({ top: ((Math.max(t + 1.5, START) - START) / (DURATION - START)) * (track.current!.offsetHeight - innerHeight), behavior: 'smooth' });

  if (error) return <main className="error"><h1>{BRAND.name}</h1><p>{error}</p><button onClick={() => location.reload()}>Reload</button></main>;
  const bare = RENDER || (CLEAN && phase !== 'intro' && phase !== 'loading');
  return (
    <main data-phase={phase}>
      <canvas ref={canvas} role="img" aria-label="Animated 3D film: Monica converts USDT to naira with zero conversion and bank withdrawal fees, and pays electricity, airtime, data, TV and internet bills." />
      {phase === 'interactive' && <div ref={track} className="track" />}
      {phase === 'loading' && !RENDER && <div className="loading" role="status"><b>{BRAND.name}</b><i><u style={{ transform: `scaleX(${load})` }} /></i></div>}
      {phase === 'intro' && (
        <section className="intro">
          <h1>{BRAND.name}</h1>
          <div className="enter"><button className="primary" onClick={() => interactive()}>Enter the experience</button><button className="text" onClick={cinematic}>Watch the film</button></div>
          <p>{matchMedia('(pointer: coarse)').matches ? 'Swipe to travel. Tap to send a pulse.' : 'Scroll to travel. Hover and click what you find.'}</p>
        </section>
      )}
      {!bare && phase !== 'loading' && phase !== 'intro' && (
        <>
          <header><button className="mark" onClick={home} aria-label="Back to the beginning">{BRAND.name}</button><div className="sound"><button className="text" onClick={toggle} aria-pressed={sound}>{sound ? 'Sound on' : 'Sound off'}</button><button className="text" onClick={() => setMixer(!mixer)} aria-expanded={mixer}>Volume</button>
            {mixer && <div className="mixer">{(['master', 'music', 'effects'] as const).filter((k) => k === 'master' || snd.current?.has(k)).map((k) => <label key={k}>{k === 'master' ? 'Overall' : k[0].toUpperCase() + k.slice(1)}<input type="range" min="0" max="1" step="0.01" value={levels[k]} onChange={(e) => level(k, +e.target.value)} /></label>)}</div>}</div></header>
          <footer>
            {phase === 'interactive' && <nav aria-label="Chapters">{CHAPTERS.map((c, i) => <button key={c.t} className={i === chapter ? 'now' : ''} aria-current={i === chapter ? 'step' : undefined} onClick={() => jump(c.t)}>{c.name}</button>)}</nav>}
            <div className="row"><div className="bar"><div ref={bar} /></div>{phase !== 'cinematic' && <button className="text" onClick={cinematic}>{phase === 'ended' ? 'Replay film' : 'Play film'}</button>}{phase === 'ended' && <button className="text" onClick={() => interactive()}>Explore it yourself</button>}</div>
          </footer>
          <div ref={tip} className="tip" aria-hidden />
        </>
      )}
    </main>
  );
}
