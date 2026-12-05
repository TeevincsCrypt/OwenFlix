import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Cake, Crown, Gem, PartyPopper, Star, Trophy, type LucideIcon } from "lucide-react";
import { Disclaimer, Particles, SectionHeading } from "./ui";
import { useSound } from "../lib/sound";
import { confettiCannons, fireworks, goldBurst } from "../lib/celebrate";

interface Sym {
  id: string;
  label: string;
  Icon: LucideIcon;
  color: string;
  message: string;
}

const SYMBOLS: Sym[] = [
  { id: "crown", label: "Crown", Icon: Crown, color: "#F5D76E", message: "Three crowns: a royal year ahead." },
  { id: "diamond", label: "Diamond", Icon: Gem, color: "#9fe8ff", message: "Three diamonds: brilliant times, all year long." },
  { id: "star", label: "Star", Icon: Star, color: "#FFF3C4", message: "Three stars: main character energy, permanently unlocked." },
  { id: "trophy", label: "Golden Trophy", Icon: Trophy, color: "#D4AF37", message: "Three trophies: champion of the day, and the year." },
  { id: "cake", label: "Birthday Cake", Icon: Cake, color: "#ff9ec0", message: "Three cakes: an extra slice has been unlocked." },
  { id: "fireworks", label: "Fireworks", Icon: PartyPopper, color: "#5cffb0", message: "Three fireworks: celebrate like it's the best night ever." },
];

const rand = (n: number) => Math.floor(Math.random() * n);

function Cell({ s, win }: { s: number; win?: boolean }) {
  const { Icon, color, label } = SYMBOLS[s];
  return (
    <div className="flex h-[var(--cell)] items-center justify-center" aria-label={label}>
      <Icon
        className={`size-[calc(var(--cell)*0.58)] transition-transform duration-500 ${win ? "scale-110" : ""}`}
        style={{ color, filter: `drop-shadow(0 0 ${win ? 18 : 8}px ${color}aa)` }}
        strokeWidth={1.6}
        fill={win ? `${color}33` : "transparent"}
      />
    </div>
  );
}

function Reel({ strip, spinId, duration, onStop, win }: { strip: number[]; spinId: number; duration: number; onStop: () => void; win: boolean }) {
  const len = strip.length;
  const start = `-${((len - 3) / len) * 100}%`;
  return (
    <div className="relative h-[calc(var(--cell)*3)] flex-1 overflow-hidden rounded-xl bg-gradient-to-b from-[#f7f0dc] via-[#fffaf0] to-[#efe4c6] shadow-[inset_0_0_0_1px_rgba(139,105,20,.5)]">
      <motion.div
        key={spinId}
        initial={{ y: spinId === 0 ? "0%" : start, filter: spinId === 0 ? "blur(0px)" : "blur(1.5px)" }}
        animate={{ y: "0%", filter: "blur(0px)" }}
        transition={{ y: { duration, ease: [0.12, 0.62, 0.28, 1.03] }, filter: { duration: duration * 0.95, ease: "easeIn" } }}
        onAnimationComplete={() => spinId !== 0 && onStop()}
        className="will-change-transform"
      >
        {strip.map((s, i) => (
          <Cell key={i} s={s} win={win && i === 1} />
        ))}
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55),transparent_28%,transparent_72%,rgba(0,0,0,.55))]" />
    </div>
  );
}

export default function SlotMachine() {
  const { play } = useSound();
  const reduced = useReducedMotion();
  const [strips, setStrips] = useState<number[][]>(() => [
    [3, 0, 5],
    [1, 0, 4],
    [2, 0, 3],
  ]);
  const [spinId, setSpinId] = useState(0);
  const [stopped, setStopped] = useState(3);
  const [result, setResult] = useState<number | null>(null);
  const [stats, setStats] = useState({ spins: 0, wins: 0 });
  const [flash, setFlash] = useState(0);
  const [lever, setLever] = useState(false);
  const lastTarget = useRef(0);
  const tickTimer = useRef<number | null>(null);
  const stopFireworks = useRef<(() => void) | null>(null);

  const spinning = stopped < 3;
  const durations = reduced ? [0.4, 0.55, 0.7] : [1.9, 2.6, 3.3];

  useEffect(
    () => () => {
      if (tickTimer.current) clearInterval(tickTimer.current);
      stopFireworks.current?.();
    },
    [],
  );

  const spin = () => {
    if (spinning) return;
    stopFireworks.current?.();
    let target = rand(SYMBOLS.length);
    if (target === lastTarget.current) target = (target + 1 + rand(SYMBOLS.length - 1)) % SYMBOLS.length;
    lastTarget.current = target;

    setStrips((old) =>
      old.map((prev, r) => {
        const filler = Array.from({ length: (reduced ? 6 : 16) + r * 7 }, () => rand(SYMBOLS.length));
        const visible = prev.slice(0, 3);
        return [rand(SYMBOLS.length), target, rand(SYMBOLS.length), ...filler, ...visible];
      }),
    );
    setResult(null);
    setStopped(0);
    setSpinId((s) => s + 1);
    setLever(true);
    window.setTimeout(() => setLever(false), 450);
    play("coin");
    if (tickTimer.current) clearInterval(tickTimer.current);
    tickTimer.current = window.setInterval(() => play("tick"), 85);
  };

  const onReelStop = () => {
    play("reelStop");
    setStopped((n) => {
      const next = n + 1;
      if (next === 3) {
        if (tickTimer.current) clearInterval(tickTimer.current);
        tickTimer.current = null;
        window.setTimeout(win, 250);
      }
      return next;
    });
  };

  const win = () => {
    setResult(lastTarget.current);
    setFlash((f) => f + 1);
    setStats((s) => {
      if (s.wins === 0) window.setTimeout(() => play("birthday"), 1500);
      return { spins: s.spins + 1, wins: s.wins + 1 };
    });
    play("jackpot");
    void goldBurst({ x: 0.5, y: 0.45 });
    void confettiCannons();
    stopFireworks.current = fireworks(3800);
  };

  const sym = result != null ? SYMBOLS[result] : null;

  return (
    <section id="slot" className="section overflow-hidden" aria-labelledby="slot-title">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(215,25,32,.14),transparent_70%),radial-gradient(40%_40%_at_50%_50%,rgba(212,175,55,.12),transparent)]" />
      <Particles density={40} />
      <div className="container-x relative">
        <SectionHeading id="slot-title" align="center" kicker="The Birthday Machine" title={<>One machine. <span className="text-gold">Every spin wins.</span></>} sub="A non-gambling birthday interaction. No deposits, no wagers, no real-money prizes. Just good wishes." />

        <div className="mx-auto max-w-3xl">
          <div className="relative flex items-stretch gap-3 sm:gap-5">
            {/* Cabinet */}
            <div className="relative flex-1 rounded-[2rem] bg-gradient-to-b from-[#1b1609] via-[#0b0a07] to-[#14110a] p-3 shadow-[0_50px_120px_-40px_rgba(212,175,55,.55)] gold-frame sm:p-6">
              {/* Marquee */}
              <div className="relative mb-4 rounded-2xl border border-gold/40 bg-black/70 px-4 py-3 text-center sm:mb-6 sm:py-4">
                <div className="absolute inset-x-3 -top-1.5 flex justify-between" aria-hidden>
                  {Array.from({ length: 16 }, (_, i) => (
                    <span key={i} className="size-2 animate-chase rounded-full bg-gold-bright shadow-[0_0_8px_#f5d76e]" style={{ animationDelay: `${(i % 2) * 0.6}s` }} />
                  ))}
                </div>
                <p className="font-display text-[0.6rem] tracking-[0.5em] text-white/60">OWENSLOTS PRESENTS</p>
                <p className="font-display text-xl font-black tracking-[0.18em] text-gold sm:text-3xl">THE BIRTHDAY MACHINE</p>
              </div>

              {/* Reels */}
              <div className="relative rounded-2xl bg-black p-2 shadow-[inset_0_6px_30px_rgba(0,0,0,.9)] [--cell:4.6rem] sm:p-3 sm:[--cell:6.4rem]">
                <div className="flex gap-2 sm:gap-3">
                  {strips.map((s, i) => (
                    <Reel key={i} strip={s} spinId={spinId} duration={durations[i]} onStop={onReelStop} win={result != null} />
                  ))}
                </div>
                {/* Payline */}
                <div className={`pointer-events-none absolute inset-x-1 top-1/2 h-[calc(var(--cell)+6px)] -translate-y-1/2 rounded-xl border-2 transition ${result != null ? "border-gold-bright shadow-[0_0_30px_rgba(245,215,110,.9),inset_0_0_30px_rgba(245,215,110,.4)]" : "border-ruby/60"}`} />
                <span className="absolute -left-1 top-1/2 -translate-y-1/2 border-y-[8px] border-l-[10px] border-y-transparent border-l-ruby" aria-hidden />
                <span className="absolute -right-1 top-1/2 -translate-y-1/2 border-y-[8px] border-r-[10px] border-y-transparent border-r-ruby" aria-hidden />

                <AnimatePresence>
                  {flash > 0 && result != null && (
                    <motion.div key={flash} className="pointer-events-none absolute inset-0 rounded-2xl" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0] }} transition={{ duration: 1.2 }} style={{ background: "radial-gradient(circle, rgba(255,243,196,.95), rgba(245,215,110,.5) 40%, transparent 70%)" }} />
                  )}
                </AnimatePresence>
              </div>

              {/* Result */}
              <div className="mt-5 min-h-[8.5rem] text-center sm:mt-7" aria-live="polite">
                <AnimatePresence mode="wait">
                  {sym ? (
                    <motion.div key={`r${spinId}`} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
                      <p className="font-display text-4xl font-black tracking-[0.12em] text-gold drop-shadow-[0_0_25px_rgba(245,215,110,.6)] sm:text-6xl">JACKPOT!</p>
                      <p className="mt-1 font-display text-lg font-bold tracking-[0.14em] text-white sm:text-2xl">HAPPY BIRTHDAY, OWEN!</p>
                      <p className="mt-2 font-serif text-base italic text-white/70">{sym.message}</p>
                    </motion.div>
                  ) : (
                    <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-6 font-display text-sm tracking-[0.3em] text-white/50">
                      {spinning ? "GOOD LUCK, OWEN…" : "PULL THE LEVER OR PRESS SPIN"}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <button onClick={spin} disabled={spinning} className="btn-gold w-full py-4 text-[0.7rem] sm:text-sm" aria-label="Spin for Owen's birthday surprise">
                {spinning ? "Spinning…" : stats.spins ? "Spin again" : "Spin for Owen’s birthday surprise"}
              </button>

              <div className="mt-4 flex items-center justify-center gap-5 font-display text-[0.6rem] tracking-[0.25em] text-white/45 sm:text-xs">
                <span>
                  SPINS <span className="text-gold-bright tabular-nums">{stats.spins}</span>
                </span>
                <span>
                  JACKPOTS <span className="text-gold-bright tabular-nums">{stats.wins}</span>
                </span>
                <span>
                  WIN RATE <span className="text-casino">100%</span>
                </span>
              </div>
            </div>

            {/* Lever */}
            <button onClick={spin} disabled={spinning} aria-label="Pull the lever" className="relative hidden w-10 shrink-0 sm:block">
              <span className="absolute left-1/2 top-[30%] h-16 w-6 -translate-x-1/2 rounded-md bg-gradient-to-r from-gold-deep via-gold to-gold-deep" />
              <motion.span className="absolute bottom-[45%] left-1/2 block w-2.5 origin-bottom -translate-x-1/2 rounded-full bg-gradient-to-r from-[#777] via-[#ddd] to-[#777]" style={{ height: "38%" }} animate={{ scaleY: lever ? -0.75 : 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
                <span className="absolute -left-3.5 -top-7 size-9 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff6b6b,#d71920_45%,#6d0a0e)] shadow-[0_0_20px_rgba(215,25,32,.7)]" />
              </motion.span>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {["No deposits", "No wagers", "No real-money rewards", "100% birthday wishes"].map((t) => (
              <span key={t} className="rounded-full border border-white/15 px-3 py-1 text-[0.7rem] tracking-wide text-white/55">
                {t}
              </span>
            ))}
          </div>
          <Disclaimer className="mt-3 text-center">Entertainment only. Every outcome is a birthday message.</Disclaimer>
        </div>
      </div>
    </section>
  );
}
