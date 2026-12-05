import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, LockOpen } from "lucide-react";
import { Particles } from "./ui";
import { MESSAGES, OWEN } from "../config";
import { useSound } from "../lib/sound";
import { confettiCannons, fireworks, goldBurst } from "../lib/celebrate";

type Phase = "locked" | "unlocking" | "open";

function VaultDoor({ phase }: { phase: Phase }) {
  const turning = phase !== "locked";
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="vd-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6b737c" />
          <stop offset=".45" stopColor="#2b3036" />
          <stop offset="1" stopColor="#121417" />
        </linearGradient>
        <linearGradient id="vd-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe3b8" />
          <stop offset=".4" stopColor="#f2c27a" />
          <stop offset=".7" stopColor="#d9a14e" />
          <stop offset="1" stopColor="#8a5a1f" />
        </linearGradient>
        <radialGradient id="vd-face" cx=".4" cy=".35">
          <stop offset="0" stopColor="#4a5058" />
          <stop offset="1" stopColor="#15181b" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill="url(#vd-steel)" stroke="url(#vd-gold)" strokeWidth="6" />
      <circle cx="200" cy="200" r="168" fill="url(#vd-face)" stroke="#0b0c0e" strokeWidth="6" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={200 + Math.cos(a) * 182} cy={200 + Math.sin(a) * 182} r="5" fill="url(#vd-gold)" />;
      })}
      <circle cx="200" cy="200" r="120" fill="none" stroke="#0b0c0e" strokeWidth="3" opacity=".7" />
      <circle cx="200" cy="200" r="122" fill="none" stroke="#7d858e" strokeWidth="1" opacity=".5" />
      <motion.g style={{ originX: "200px", originY: "200px" }} animate={{ rotate: turning ? 270 : 0 }} transition={{ duration: 1.6, ease: [0.5, 0, 0.3, 1] }}>
        <circle cx="200" cy="200" r="90" fill="none" stroke="url(#vd-gold)" strokeWidth="10" />
        {Array.from({ length: 6 }, (_, i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <g key={i}>
              <line x1="200" y1="200" x2={200 + Math.cos(a) * 90} y2={200 + Math.sin(a) * 90} stroke="url(#vd-gold)" strokeWidth="10" strokeLinecap="round" />
              <circle cx={200 + Math.cos(a) * 112} cy={200 + Math.sin(a) * 112} r="11" fill="url(#vd-gold)" stroke="#5c4510" strokeWidth="2" />
            </g>
          );
        })}
        <circle cx="200" cy="200" r="30" fill="url(#vd-gold)" stroke="#fbe3b8" strokeWidth="2" />
        <text x="200" y="212" textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight="700" fontSize="34" fill="#5c4510">
          O
        </text>
      </motion.g>
    </svg>
  );
}

export default function GiftVault() {
  const [phase, setPhase] = useState<Phase>("locked");
  const { play } = useSound();

  const unlock = () => {
    setPhase("unlocking");
    play("vault");
    window.setTimeout(() => {
      setPhase("open");
      void goldBurst({ x: 0.5, y: 0.45 });
      void confettiCannons();
      fireworks(3500);
    }, 1900);
  };

  return (
    <section id="vault" className="section overflow-hidden" aria-labelledby="vault-title">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(50%_50%_at_50%_45%,#16130b,#080808_70%)]" />
      <div className="container-x relative text-center">
        <p className="kicker">The Gift Vault</p>
        <h2 id="vault-title" className="mt-3 font-display text-3xl font-bold tracking-wide sm:text-5xl">
          &ldquo;There&rsquo;s one more thing <span className="text-gold">waiting for you.</span>&rdquo;
        </h2>

        <div className="relative mx-auto mt-12 aspect-square w-[min(84vw,26rem)]" style={{ perspective: 1400 }}>
          {/* Inside the vault: light and gold */}
          <div className="absolute inset-[4%] overflow-hidden rounded-full bg-[radial-gradient(circle,#fbe3b8_0%,#f2c27a_25%,#8a5a1f_60%,#1a1204_100%)]">
            {phase === "open" && <Particles density={50} color="255,255,255" />}
          </div>
          <AnimatePresence>
            {phase === "open" && <motion.div className="absolute -inset-24 -z-10 rounded-full bg-gold-bright/40 blur-3xl" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1.2, opacity: 1 }} transition={{ duration: 1.4 }} />}
          </AnimatePresence>
          {/* Door */}
          <motion.div className="absolute inset-0 drop-shadow-[0_40px_60px_rgba(0,0,0,.8)]" style={{ transformOrigin: "0% 50%" }} animate={{ rotateY: phase === "open" ? -112 : 0 }} transition={{ duration: 1.8, ease: [0.5, 0, 0.2, 1] }}>
            <VaultDoor phase={phase} />
          </motion.div>
        </div>

        <div className="mt-10 min-h-[3.5rem]">
          {phase === "locked" && (
            <button onClick={unlock} className="btn-gold animate-pulse-gold">
              <Lock className="size-4" /> Unlock the vault
            </button>
          )}
          {phase === "unlocking" && <p className="font-display text-sm tracking-[0.4em] text-gold-bright">UNLOCKING…</p>}
        </div>

        <AnimatePresence>
          {phase === "open" && (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }} className="mx-auto -mt-6 max-w-2xl">
              <div className="glass rounded-3xl p-7 sm:p-12">
                <LockOpen className="mx-auto size-7 text-gold" />
                {MESSAGES.vault.map((line, i) => {
                  const last = i >= MESSAGES.vault.length - 2;
                  return (
                    <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 + i * 0.9 }} className={`mt-5 font-serif leading-relaxed ${i === MESSAGES.vault.length - 2 ? "font-display text-3xl font-bold not-italic text-gold sm:text-4xl" : last ? "text-xl italic text-white" : "text-lg text-white/80 sm:text-xl"}`}>
                      {line}
                    </motion.p>
                  );
                })}
                {OWEN.from && <p className="mt-6 text-sm tracking-widest text-white/50">— {OWEN.from}</p>}
              </div>
              <button onClick={() => setPhase("locked")} className="mt-6 text-xs tracking-[0.3em] text-white/40 hover:text-gold">
                CLOSE THE VAULT
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
