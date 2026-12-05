import { useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, Sparkles, Ticket } from "lucide-react";
import { Marble, Monogram, Particles, SectionHeading } from "./ui";
import { MESSAGES, OWEN } from "../config";
import { FORTUNES } from "../data/messages";
import { useSound } from "../lib/sound";
import { goldBurst, goldRain } from "../lib/celebrate";

function VIPCard({ flipped }: { flipped: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0 });
  const move = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    setT({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };

  return (
    <div style={{ perspective: 1200 }} className="mx-auto w-full max-w-[30rem]">
      <motion.div
        ref={ref}
        onPointerMove={move}
        onPointerLeave={() => setT({ x: 0, y: 0 })}
        animate={{ rotateY: (flipped ? 180 : 0) + t.x * 10, rotateX: -t.y * 10 }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}
        className="relative aspect-[1.586] w-full [transform-style:preserve-3d]"
      >
        {/* Front */}
        <div className="absolute inset-0 overflow-hidden rounded-[1.4rem] bg-[linear-gradient(135deg,#1c1c1c,#060606_45%,#141414)] p-5 shadow-[0_40px_90px_-30px_rgba(212,175,55,.6)] gold-frame [backface-visibility:hidden] sm:p-7">
          <div className="pointer-events-none absolute inset-0 opacity-60 mix-blend-screen" style={{ background: `linear-gradient(${115 + t.x * 30}deg, transparent 30%, rgba(255,243,196,.28) ${48 + t.y * 6}%, rgba(159,232,255,.12) 54%, transparent 66%)` }} />
          <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full border border-gold/20" />
          <div className="pointer-events-none absolute -right-4 -top-4 size-36 rounded-full border border-gold/15" />
          <div className="relative flex h-full flex-col">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-lg font-black tracking-[0.28em] text-gold sm:text-2xl">OWENSLOTS</p>
                <p className="mt-0.5 font-display text-[0.55rem] tracking-[0.45em] text-white/60 sm:text-[0.65rem]">VIP BIRTHDAY EDITION</p>
              </div>
              <Monogram className="size-10 sm:size-12" />
            </div>
            <div className="mt-4 h-8 w-11 rounded-md bg-[linear-gradient(135deg,#fff3c4,#d4af37_50%,#8b6914)] p-1 sm:mt-6 sm:h-10 sm:w-14">
              <div className="h-full w-full rounded-sm border border-black/30 [background:linear-gradient(90deg,transparent_45%,rgba(0,0,0,.3)_45%,rgba(0,0,0,.3)_55%,transparent_55%),linear-gradient(transparent_45%,rgba(0,0,0,.3)_45%,rgba(0,0,0,.3)_55%,transparent_55%)]" />
            </div>
            <div className="mt-auto grid grid-cols-2 gap-3 font-display">
              <div>
                <p className="text-[0.5rem] tracking-[0.35em] text-white/45 sm:text-[0.6rem]">MEMBER</p>
                <p className="text-base font-bold tracking-[0.2em] text-white sm:text-xl">{OWEN.name.toUpperCase()}</p>
              </div>
              <div className="text-right">
                <p className="text-[0.5rem] tracking-[0.35em] text-white/45 sm:text-[0.6rem]">STATUS</p>
                <p className="text-base font-bold tracking-[0.2em] text-gold-bright sm:text-xl">LEGENDARY</p>
              </div>
            </div>
            <p className="mt-2 font-display text-[0.5rem] tracking-[0.4em] text-white/30 sm:text-[0.55rem]">MEMBER NO. 001 · VALID FOREVER</p>
          </div>
        </div>
        {/* Back */}
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[1.4rem] bg-[radial-gradient(circle_at_50%_0%,#3a2c0b,#0a0906_70%)] p-5 text-center gold-frame [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Crown className="size-8 text-gold-bright sm:size-10" strokeWidth={1.3} />
          <p className="mt-2 font-display text-xs tracking-[0.35em] text-gold sm:text-sm">ACCESS GRANTED</p>
          <p className="mt-2 font-serif text-sm italic text-white/80 sm:text-base">Happy Birthday, {OWEN.name}. The lounge is yours tonight.</p>
        </div>
      </motion.div>
    </div>
  );
}

function FortuneMachine() {
  const [i, setI] = useState<number | null>(null);
  const [n, setN] = useState(0);
  const { play } = useSound();
  const draw = () => {
    let next = Math.floor(Math.random() * FORTUNES.length);
    if (next === i) next = (next + 1) % FORTUNES.length;
    setI(next);
    setN((x) => x + 1);
    play("shimmer");
  };
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-6 text-center sm:p-8">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright to-transparent" />
      <Sparkles className="mx-auto size-7 text-gold" />
      <p className="kicker mt-3">The Fortune Machine</p>
      <div className="mt-4 flex min-h-[6.5rem] items-center justify-center" aria-live="polite">
        <AnimatePresence mode="wait">
          {i == null ? (
            <motion.p key="idle" exit={{ opacity: 0 }} className="text-white/50">
              Draw a birthday fortune. They're all good ones.
            </motion.p>
          ) : (
            <motion.p key={n} initial={{ opacity: 0, rotateX: -90 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: 90 }} transition={{ duration: 0.5 }} className="font-serif text-xl italic leading-snug text-white">
              &ldquo;{FORTUNES[i]}&rdquo;
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <button onClick={draw} className="btn-ghost mt-5">
        {i == null ? "Draw a fortune" : "Another fortune"}
      </button>
    </div>
  );
}

export default function VIPLounge() {
  const [claimed, setClaimed] = useState(false);
  const { play } = useSound();
  const claim = () => {
    setClaimed(true);
    play("jackpot");
    void goldBurst({ x: 0.5, y: 0.4 });
    goldRain(2500);
  };

  return (
    <section id="vip" className="section marble overflow-hidden" aria-labelledby="vip-title">
      <Marble opacity={0.4} />
      {/* velvet curtains + gold lighting */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[12vw] max-w-40 bg-[repeating-linear-gradient(90deg,#3b0a10_0,#5c1018_18px,#2a060b_36px)] opacity-80 [mask-image:linear-gradient(90deg,#000,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[12vw] max-w-40 bg-[repeating-linear-gradient(90deg,#3b0a10_0,#5c1018_18px,#2a060b_36px)] opacity-80 [mask-image:linear-gradient(270deg,#000,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[60%] w-[80%] -translate-x-1/2 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(245,215,110,.22),transparent)]" />
      <Particles density={80} />

      <div className="container-x relative">
        <SectionHeading id="vip-title" align="center" kicker="Members only" title={<>The <span className="text-gold">VIP Lounge</span></>} sub="Black marble, velvet, gold light and one very exclusive membership." />

        <VIPCard flipped={claimed} />

        <div className="mt-10 text-center">
          {!claimed && (
            <button onClick={claim} className="btn-gold animate-pulse-gold">
              <Crown className="size-4" /> Claim your VIP experience
            </button>
          )}
          <AnimatePresence>
            {claimed && (
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.4 }} className="mx-auto max-w-2xl">
                <div className="glass rounded-3xl p-6 sm:p-10">
                  <p className="kicker">A personal message for {OWEN.name}</p>
                  {MESSAGES.vip.map((p, i) => (
                    <motion.p key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.6 }} className={`mt-4 font-serif leading-relaxed ${i === 0 ? "text-2xl italic text-white" : "text-lg text-white/75"}`}>
                      {p}
                    </motion.p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-[1.3fr_1fr]">
          <FortuneMachine />
          <div className="glass flex flex-col justify-center rounded-3xl p-6 text-center sm:p-8">
            <Ticket className="mx-auto size-7 text-gold" />
            <p className="kicker mt-3">Lounge rumour</p>
            <p className="mt-3 font-serif text-lg italic text-white/75">Somewhere on this site, a golden ticket is hiding. Only the most curious guests find it.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
