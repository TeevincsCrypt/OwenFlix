import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, X } from "lucide-react";
import { Particles } from "./ui";
import { MESSAGES, OWEN } from "../config";
import { useSound } from "../lib/sound";
import { confettiCannons, fireworks, goldRain } from "../lib/celebrate";

/** Full-screen ending: fade to black, three lines, then the big reveal. */
export default function BirthdayFinale({ onClose, onReplay }: { onClose: () => void; onReplay: () => void }) {
  const lines = MESSAGES.finale.lines;
  const [step, setStep] = useState(-1); // -1 black, 0..2 lines, 3 reveal
  const { play } = useSound();

  useEffect(() => {
    const t: number[] = [];
    t.push(window.setTimeout(() => (play("jackpot"), setStep(0)), 1400));
    t.push(window.setTimeout(() => setStep(1), 4200));
    t.push(window.setTimeout(() => setStep(2), 7000));
    t.push(
      window.setTimeout(() => {
        setStep(3);
        play("fanfare");
        window.setTimeout(() => play("birthday"), 1200);
        void confettiCannons();
        goldRain(4000);
      }, 10200),
    );
    return () => t.forEach(clearTimeout);
  }, [play]);

  useEffect(() => {
    if (step !== 3) return;
    let stop = fireworks(8000);
    const again = window.setInterval(() => {
      stop();
      stop = fireworks(8000);
    }, 9000);
    return () => {
      clearInterval(again);
      stop();
    };
  }, [step]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = o;
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[145] overflow-hidden bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} role="dialog" aria-label="The grand finale">
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: step >= 0 ? 1 : 0 }} transition={{ duration: 2 }} style={{ background: "radial-gradient(50% 45% at 50% 50%, rgba(245,215,110,.28), rgba(212,175,55,.06) 50%, transparent 75%)" }} />
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: step >= 3 ? 1 : 0 }} transition={{ duration: 1.5 }}>
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_50%,rgba(245,215,110,.35),transparent_70%)]" />
        <Particles density={120} />
      </motion.div>

      <div className="relative grid h-full place-items-center px-6 text-center">
        <AnimatePresence mode="wait">
          {step >= 0 && step < 3 && (
            <motion.p key={step} initial={{ opacity: 0, y: 14, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(8px)" }} transition={{ duration: 1.2 }} className="font-serif text-2xl italic text-white/85 sm:text-4xl">
              {lines[step]}
            </motion.p>
          )}
          {step === 3 && (
            <motion.div key="reveal" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <motion.h2 initial={{ opacity: 0, scale: 0.7, filter: "blur(20px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }} className="font-display text-[clamp(2.6rem,11vw,9rem)] font-black leading-[0.95] text-gold drop-shadow-[0_0_60px_rgba(245,215,110,.45)]">
                {MESSAGES.finale.headline.split(", ").map((part, k, arr) => (
                  <span key={k} className="block">
                    {part}
                    {k < arr.length - 1 ? "," : ""}
                  </span>
                ))}
              </motion.h2>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4, duration: 1 }} className="mt-6 font-serif text-xl italic text-white/80 sm:text-2xl">
                {MESSAGES.finale.subtitle}
              </motion.p>
              {OWEN.from && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} className="mt-3 text-sm tracking-widest text-white/50">
                  — {OWEN.from}
                </motion.p>
              )}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.4 }} className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button onClick={onReplay} className="btn-gold">
                  <RotateCcw className="size-4" /> Replay the experience
                </button>
                <button onClick={onClose} className="btn-ghost">
                  Back to the site
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button onClick={onClose} aria-label="Close finale" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white/80 backdrop-blur transition hover:bg-gold hover:text-black">
        <X className="size-5" />
      </button>
    </motion.div>
  );
}
