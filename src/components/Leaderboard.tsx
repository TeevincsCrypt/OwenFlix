import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView } from "framer-motion";
import { Crown, Medal } from "lucide-react";
import { Disclaimer, OwenPortrait } from "./ui";
import { LEADERBOARD } from "../data/messages";
import { useSound } from "../lib/sound";
import { confettiCannons, fireworks, goldRain } from "../lib/celebrate";

function Count({ to, run }: { to: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!run || !ref.current) return;
    const c = animate(0, to, { duration: 2.2, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => ref.current && (ref.current.textContent = Math.round(v).toLocaleString("en-GB")) });
    return () => c.stop();
  }, [run, to]);
  return (
    <span ref={ref} className="tabular-nums">
      0
    </span>
  );
}

const MEDAL = ["from-[#fff3c4] via-gold to-gold-deep", "from-white via-[#c9ced6] to-[#6b7280]", "from-[#ffd2a6] via-[#cd7f32] to-[#6b3a12]"];

export default function Leaderboard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [revealed, setRevealed] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const { play } = useSound();

  const reveal = () => {
    play("drumroll");
    setOverlay(true);
    window.setTimeout(() => {
      setRevealed(true);
      play("fanfare");
      void confettiCannons();
      fireworks(4500);
      goldRain(3000);
    }, 1800);
  };

  useEffect(() => {
    if (!overlay) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOverlay(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [overlay]);

  const max = LEADERBOARD[0].points;

  return (
    <div ref={ref} className="relative">
      <div className="text-center">
        <p className="kicker">The Leaderboard Room</p>
        <h3 className="mt-3 font-display text-3xl font-bold tracking-wide sm:text-5xl">
          &ldquo;The House of <span className="text-gold">Champions</span>&rdquo;
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-white/55">Tonight's birthday rankings. The points are made up for fun and are not real-world results.</p>
      </div>

      <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-3xl bg-gradient-to-b from-[#15120a] to-ink-2 gold-frame">
        <div className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 border-b border-gold/15 px-4 py-3 font-display text-[0.6rem] tracking-[0.3em] text-white/40 sm:grid-cols-[4rem_1fr_10rem] sm:px-6">
          <span>RANK</span>
          <span>TITLE</span>
          <span className="text-right">BIRTHDAY POINTS</span>
        </div>
        <ol>
          <AnimatePresence>
            {revealed && (
              <motion.li key="owen" layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="relative overflow-hidden border-b border-gold/30 bg-gold/15">
                <div className="grid grid-cols-[3rem_1fr_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[4rem_1fr_10rem] sm:px-6">
                  <Crown className="size-7 text-gold-bright drop-shadow-[0_0_10px_#f5d76e]" />
                  <div className="flex items-center gap-3">
                    <OwenPortrait className="size-10 shrink-0 rounded-lg ring-1 ring-gold" />
                    <div>
                      <p className="font-display font-black tracking-wider text-gold">OWEN</p>
                      <p className="text-xs text-white/60">The real winner</p>
                    </div>
                  </div>
                  <p className="text-right font-display text-2xl font-black text-gold-bright">∞</p>
                </div>
              </motion.li>
            )}
          </AnimatePresence>
          {LEADERBOARD.map((r, i) => (
            <motion.li key={r.rank} layout initial={{ opacity: 0, x: -30 }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={{ delay: 0.15 * i, duration: 0.6 }} className="relative border-b border-white/5 last:border-0">
              <motion.div className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold/10 to-transparent" initial={{ width: 0 }} animate={inView ? { width: `${(r.points / max) * 100}%` } : {}} transition={{ delay: 0.3 + 0.15 * i, duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }} />
              <div className="relative grid grid-cols-[3rem_1fr_auto] items-center gap-3 px-4 py-4 sm:grid-cols-[4rem_1fr_10rem] sm:px-6">
                {i < 3 ? (
                  <span className={`grid size-9 place-items-center rounded-full bg-gradient-to-br font-display font-black text-black ${MEDAL[i]}`}>{r.rank}</span>
                ) : (
                  <span className="grid size-9 place-items-center rounded-full border border-white/20 font-display text-white/70">{r.rank}</span>
                )}
                <div>
                  <p className="font-display text-sm font-bold tracking-wider sm:text-base">{r.title}</p>
                  <p className="text-xs text-white/45">{r.flair}</p>
                </div>
                <p className="text-right font-display text-lg font-bold text-gold-bright sm:text-xl">
                  <Count to={r.points} run={inView} />
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      <div className="mt-8 text-center">
        <button onClick={reveal} disabled={revealed} className="btn-gold animate-pulse-gold">
          <Medal className="size-4" /> {revealed ? "Champion revealed" : "Reveal the champion"}
        </button>
        <Disclaimer className="mt-3">Fictional birthday entertainment scores. Not linked to any real leaderboard, competition or prize.</Disclaimer>
      </div>

      <AnimatePresence>
        {overlay && (
          <motion.div className="fixed inset-0 z-[130] grid place-items-center bg-black/90 px-6 text-center backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => revealed && setOverlay(false)} role="dialog" aria-label="Champion reveal">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(245,215,110,.3),transparent_60%)]" />
            <AnimatePresence mode="wait">
              {!revealed ? (
                <motion.p key="drum" className="relative font-display text-sm tracking-[0.5em] text-white/70" initial={{ opacity: 0 }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.6 }}>
                  AND THE CHAMPION IS…
                </motion.p>
              ) : (
                <motion.div key="win" className="relative" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 180, damping: 12 }}>
                  <Crown className="mx-auto size-20 text-gold-bright drop-shadow-[0_0_30px_#f5d76e] sm:size-28" strokeWidth={1.2} />
                  <p className="mt-6 font-display text-sm tracking-[0.5em] text-white/70">TONIGHT&rsquo;S REAL WINNER IS</p>
                  <p className="mt-2 font-display text-[clamp(4rem,18vw,11rem)] font-black leading-none text-gold">OWEN.</p>
                  <button onClick={() => setOverlay(false)} className="btn-ghost mt-10">
                    Back to the leaderboard
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
