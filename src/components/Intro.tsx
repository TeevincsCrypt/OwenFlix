import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Music, Volume2, VolumeX } from "lucide-react";
import { Monogram, Particles } from "./ui";
import { useSound } from "../lib/sound";
import { audio } from "../lib/audio";
import { MESSAGES, OWEN } from "../config";

/** Time from each stage to the next (ms): light, particles, logo, line, name, tagline, button. */
const GAPS = [900, 1000, 2200, 2200, 1700, 1200];

/** The narrator's line for each stage (public/sounds/voiceover/). Heard once the visitor turns sound on; the stage waits for it to finish. */
const VOICE: Partial<Record<number, string>> = { 3: "intro-1", 4: "intro-2", 5: "intro-3", 6: "intro-4" };

export default function Intro({ onEnter }: { onEnter: () => void }) {
  const { play, unlock, soundOn, setSoundOn, musicOn, setMusicOn } = useSound();
  const [loading, setLoading] = useState(0);
  const [stage, setStage] = useState(-1);
  const [audioArmed, setAudioArmed] = useState(false);
  const armedRef = useRef(false);
  const voiceRef = useRef<Promise<void> | null>(null);

  const say = useCallback((s: number) => {
    const line = VOICE[s];
    if (!line) return;
    const p = audio.speak(line, 250);
    voiceRef.current = p;
    void p.then(() => {
      if (voiceRef.current === p) voiceRef.current = null;
    });
  }, []);

  useEffect(() => {
    audio.preloadVoice(Object.values(VOICE) as string[]);
    return () => audio.stopVoice();
  }, []);

  // Loading: wait for fonts (and at least a short beat) so the reveal never flashes unstyled text.
  useEffect(() => {
    let alive = true;
    const started = performance.now();
    const tick = window.setInterval(() => setLoading((v) => Math.min(v + 4 + Math.random() * 9, 92)), 90);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    void Promise.all([fonts, new Promise((r) => setTimeout(r, 1300))]).then(() => {
      if (!alive) return;
      window.clearInterval(tick);
      setLoading(100);
      window.setTimeout(() => alive && setStage(0), Math.max(0, 350 - (performance.now() - started)));
    });
    return () => {
      alive = false;
      window.clearInterval(tick);
    };
  }, []);

  // Step through the stages. With sound on, each one waits for the narrator to finish its line.
  useEffect(() => {
    if (stage < 0) return;
    if (armedRef.current) say(stage);
    if (stage >= GAPS.length) return;
    let alive = true;
    const t = window.setTimeout(async () => {
      const v = voiceRef.current;
      if (v) {
        await v;
        if (alive) await new Promise((r) => setTimeout(r, 350));
      }
      if (alive) setStage(stage + 1);
    }, GAPS[stage]);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [stage, say]);

  // Stage sound cues (only after the visitor has allowed sound with a tap)
  useEffect(() => {
    if (!armedRef.current) return;
    if (stage === 2) play("boom");
    if (stage === 3) play("shimmer");
    if (stage === 4) play("chime");
    if (stage === 6) play("coin");
  }, [stage, play]);

  const armAudio = () => {
    unlock();
    armedRef.current = true;
    setAudioArmed(true);
    if (!soundOn) {
      audio.setMuted(false);
      setSoundOn(true);
    }
    play("shimmer");
    say(stage);
  };

  const enter = () => {
    unlock();
    play("whoosh");
    window.setTimeout(() => play("jackpot"), 250);
    onEnter();
  };

  const skip = () => {
    unlock();
    play("click");
    onEnter();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[150] overflow-hidden bg-black text-white"
      exit={{ opacity: 0, scale: 1.08, filter: "blur(6px)" }}
      transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
      role="dialog"
      aria-label="OwenFlix introduction"
    >
      {/* Loading */}
      <AnimatePresence>
        {stage < 0 && (
          <motion.div className="absolute inset-0 z-20 grid place-items-center" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <div className="w-56 text-center">
              <Monogram className="mx-auto size-12 animate-pulse" />
              <div className="mt-6 h-px w-full overflow-hidden bg-white/10">
                <div className="h-full bg-gradient-to-r from-gold-deep via-gold-bright to-gold transition-[width] duration-200" style={{ width: `${loading}%` }} />
              </div>
              <p className="mt-3 font-display text-[0.6rem] tracking-[0.5em] text-white/40">LOADING {Math.round(loading)}%</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Golden light */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage >= 0 ? 1 : 0 }}
        transition={{ duration: 2.4, ease: "easeOut" }}
        style={{ background: "radial-gradient(60% 45% at 50% 42%, rgba(242,194,122,.22), rgba(217,161,78,.06) 45%, transparent 70%)" }}
      />
      <motion.div
        className="absolute left-1/2 top-0 h-[70vh] w-[60vw] -translate-x-1/2"
        initial={{ opacity: 0, scaleY: 0.2 }}
        animate={{ opacity: stage >= 0 ? 0.5 : 0, scaleY: stage >= 0 ? 1 : 0.2 }}
        transition={{ duration: 3, ease: "easeOut" }}
        style={{ transformOrigin: "top", background: "conic-gradient(from 180deg at 50% 0%, transparent 160deg, rgba(242,194,122,.18) 180deg, transparent 200deg)" }}
      />
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: stage >= 1 ? 1 : 0 }} transition={{ duration: 2 }}>
        <Particles density={90} />
      </motion.div>
      <div className="grain absolute inset-0" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <AnimatePresence>
          {stage >= 2 && (
            <motion.div initial={{ opacity: 0, scale: 0.86, filter: "blur(10px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }} className="flex flex-col items-center">
              <Monogram className="size-16 drop-shadow-[0_0_30px_rgba(242,194,122,.45)] sm:size-20" />
              <p className="mt-4 font-display text-xl font-bold tracking-[0.32em] text-gold sm:text-3xl">OWENFLIX</p>
              <p className="mt-1 font-display text-[0.62rem] tracking-[0.9em] text-white/60 sm:text-xs">A TRIBUTE TO OWEN</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 min-h-[1.5rem] sm:mt-14">
          <AnimatePresence>
            {stage >= 3 && (
              <motion.p initial={{ opacity: 0, letterSpacing: "0.5em" }} animate={{ opacity: 1, letterSpacing: "0.28em" }} transition={{ duration: 2.2, ease: "easeOut" }} className="font-display text-[0.7rem] text-white/80 sm:text-sm">
                TONIGHT, THE HOUSE HAS A VERY SPECIAL GUEST.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-5 min-h-[4.5rem] sm:min-h-[8rem]">
          <AnimatePresence>
            {stage >= 4 && (
              <motion.h1
                initial={{ opacity: 0, y: 24, filter: "blur(14px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }}
                className="font-display text-[clamp(3rem,13vw,9rem)] font-black leading-none tracking-[0.06em] text-gold drop-shadow-[0_0_40px_rgba(217,161,78,.35)]"
              >
                {OWEN.displayName}
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-5 min-h-[3.5rem] max-w-xl">
          <AnimatePresence>
            {stage >= 5 && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4 }} className="font-serif text-lg italic text-white/75 sm:text-xl">
                One streamer. Countless sessions. A timeline full of unforgettable moments.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-8 flex min-h-[9rem] flex-col items-center gap-5">
          <AnimatePresence>
            {stage >= 6 && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="flex flex-col items-center gap-5">
                <button onClick={enter} className="btn-gold animate-pulse-gold px-8 py-4 text-sm sm:px-12 sm:text-base" data-autofocus>
                  Enter the experience
                </button>
                <label className="flex cursor-pointer items-center gap-2 text-xs tracking-widest text-white/50">
                  <input type="checkbox" className="accent-[#d9a14e]" checked={musicOn} onChange={(e) => setMusicOn(e.target.checked)} />
                  <Music className="size-3.5" /> PLAY LOUNGE MUSIC
                </label>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <button onClick={skip} className="absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-black/40 px-4 py-2 font-display text-[0.65rem] tracking-[0.3em] text-white/70 backdrop-blur transition hover:border-gold hover:text-gold sm:right-6 sm:top-6">
        SKIP INTRO
      </button>
      {stage >= 0 && (
        <button
          onClick={audioArmed ? () => setSoundOn(!soundOn) : armAudio}
          className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border border-gold/30 bg-black/50 px-4 py-2 text-[0.65rem] tracking-[0.25em] text-gold-bright backdrop-blur transition hover:bg-gold/10 sm:bottom-6 sm:left-6 sm:translate-x-0"
        >
          {audioArmed && soundOn ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          {audioArmed ? (soundOn ? "SOUND ON" : "SOUND OFF") : "TAP FOR SOUND"}
        </button>
      )}
      <p className="sr-only">{MESSAGES.tagline}</p>
    </motion.div>
  );
}
