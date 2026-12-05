import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Disclaimer } from "./ui";
import { AWARDS, FINAL_AWARD, type Award, type TrophyTopper } from "../data/awards";
import { useSound } from "../lib/sound";
import { fireworks, goldBurst, goldRain } from "../lib/celebrate";

/** A custom golden trophy. The topper changes per award. */
export function Trophy({ topper, className = "" }: { topper: TrophyTopper; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = `url(#${id}g)`;
  const tops: Record<TrophyTopper, string> = {
    crown: "M76,40 L80,20 L90,32 L100,14 L110,32 L120,20 L124,40 Z",
    star: "M100,10 L106,26 L123,26 L109,36 L114,52 L100,42 L86,52 L91,36 L77,26 L94,26 Z",
    flame: "M100,10 C112,24 120,32 114,46 C110,54 90,54 86,46 C82,36 92,32 92,24 C96,30 98,32 100,30 C100,22 98,16 100,10 Z",
    gem: "M84,26 L92,14 L108,14 L116,26 L100,50 Z",
    heart: "M100,50 C76,36 80,14 94,16 C98,17 100,20 100,22 C100,20 102,17 106,16 C120,14 124,36 100,50 Z",
    bolt: "M104,10 L88,34 L100,34 L94,54 L114,28 L102,28 Z",
    mic: "M92,14 a8,8 0 0 1 16,0 L108,34 a8,8 0 0 1 -16,0 Z M86,32 Q86,46 100,46 Q114,46 114,32 M100,46 L100,54",
    laurel: "M100,8 L104,22 L118,22 L107,31 L111,45 L100,36 L89,45 L93,31 L82,22 L96,22 Z",
  };
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe3b8" />
          <stop offset=".35" stopColor="#f2c27a" />
          <stop offset=".65" stopColor="#d9a14e" />
          <stop offset="1" stopColor="#8a5a1f" />
        </linearGradient>
        <radialGradient id={`${id}h`}>
          <stop offset="0" stopColor="#f2c27a" stopOpacity=".55" />
          <stop offset="1" stopColor="#f2c27a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill={`url(#${id}h)`} />
      <path d={tops[topper]} fill={topper === "mic" ? "none" : g} stroke={topper === "mic" ? g : "#fbe3b8"} strokeWidth={topper === "mic" ? 5 : 1} strokeLinecap="round" />
      <path d="M56,60 L144,60 Q146,128 100,142 Q54,128 56,60 Z" fill={g} />
      <path d="M68,66 Q70,118 100,132" stroke="#fff" strokeOpacity=".55" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M58,70 Q28,70 32,98 Q36,122 66,120 M142,70 Q172,70 168,98 Q164,122 134,120" fill="none" stroke={g} strokeWidth="9" />
      <rect x="90" y="140" width="20" height="34" fill={g} />
      <path d="M72,174 L128,174 L134,190 L66,190 Z" fill={g} />
      <rect x="56" y="190" width="88" height="30" rx="4" fill="#1a1204" stroke={g} strokeWidth="3" />
      <rect x="72" y="200" width="56" height="10" rx="2" fill={g} opacity=".8" />
      {topper === "laurel" &&
        Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <ellipse cx={62 - i * 2} cy={124 - i * 13} rx="9" ry="4" fill={g} transform={`rotate(${-60 + i * 9} ${62 - i * 2} ${124 - i * 13})`} />
            <ellipse cx={138 + i * 2} cy={124 - i * 13} rx="9" ry="4" fill={g} transform={`rotate(${60 - i * 9} ${138 + i * 2} ${124 - i * 13})`} />
          </g>
        ))}
    </svg>
  );
}

function AwardCard({ award, open, onOpen, index }: { award: Award; open: boolean; onOpen: () => void; index: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: (index % 4) * 0.08 }} style={{ perspective: 1000 }} className="h-[19rem]">
      <motion.button onClick={onOpen} disabled={open} animate={{ rotateY: open ? 180 : 0 }} transition={{ duration: 0.9, ease: [0.3, 0.7, 0.2, 1] }} className="relative h-full w-full [transform-style:preserve-3d]" aria-label={open ? award.title : `Open envelope ${index + 1}`}>
        {/* Envelope (front) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a1508] to-[#0a0906] p-5 gold-frame [backface-visibility:hidden]">
          <div className="absolute inset-x-0 top-0 h-1/2 rounded-t-2xl bg-[linear-gradient(160deg,transparent_49.5%,rgba(217,161,78,.25)_50%,transparent_50.5%),linear-gradient(200deg,transparent_49.5%,rgba(217,161,78,.25)_50%,transparent_50.5%)]" />
          <span className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-ruby to-[#6d0a0e] font-display text-xl font-black text-gold-bright shadow-[0_0_20px_rgba(215,25,32,.6)]">O</span>
          <p className="mt-5 font-display text-xs tracking-[0.4em] text-gold">ENVELOPE {String(index + 1).padStart(2, "0")}</p>
          <p className="mt-2 text-xs text-white/40">Tap to open</p>
        </div>
        {/* Award (back) */}
        <div className="absolute inset-0 flex flex-col items-center rounded-2xl bg-[radial-gradient(circle_at_50%_25%,#2a210a,#0b0a07_70%)] p-5 text-center gold-frame [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <Trophy topper={award.topper} className="h-28 w-auto drop-shadow-[0_10px_20px_rgba(217,161,78,.35)]" />
          <p className="mt-2 font-display text-[0.95rem] font-bold leading-snug tracking-wide text-gold-static">{award.title}</p>
          <p className="mt-2 text-xs leading-relaxed text-white/60">{award.citation}</p>
          <p className="mt-auto font-display text-[0.65rem] tracking-[0.3em] text-white/50">
            WINNER · <span className="text-gold-bright">OWEN</span>
          </p>
        </div>
      </motion.button>
    </motion.div>
  );
}

export default function Awards() {
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [finale, setFinale] = useState<0 | 1 | 2>(0); // 0 closed, 1 drumroll, 2 revealed
  const { play } = useSound();
  const allOpen = opened.size === AWARDS.length;

  const open = (a: Award, i: number) => {
    if (opened.has(a.id)) return;
    play("chime");
    setOpened((s) => new Set(s).add(a.id));
    const el = document.querySelectorAll("[data-award]")[i] as HTMLElement | undefined;
    const r = el?.getBoundingClientRect();
    if (r) void goldBurst({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 3) / window.innerHeight });
  };

  const openNext = () => {
    const i = AWARDS.findIndex((a) => !opened.has(a.id));
    if (i >= 0) open(AWARDS[i], i);
  };

  const ceremony = () => {
    setFinale(1);
    play("drumroll");
    window.setTimeout(() => {
      setFinale(2);
      play("fanfare");
      fireworks(6000);
      goldRain(4000);
    }, 2400);
  };

  useEffect(() => {
    if (!finale) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setFinale(0);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [finale]);

  return (
    <div className="relative">
      <div className="text-center">
        <p className="kicker">The Annual OwenSlots Awards</p>
        <h2 className="mt-3 font-display text-3xl font-bold tracking-wide sm:text-5xl">
          The envelopes, <span className="text-gold">please.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-white/55">Seven golden categories and one unanimous winner. Open each envelope to reveal the award.</p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
        {AWARDS.map((a, i) => (
          <div key={a.id} data-award className={i === AWARDS.length - 1 ? "col-span-2 mx-auto w-1/2 sm:w-full md:col-span-1" : ""}>
            <AwardCard award={a} index={i} open={opened.has(a.id)} onOpen={() => open(a, i)} />
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-center gap-3">
        {!allOpen ? (
          <button onClick={openNext} className="btn-ghost">
            Open the next envelope ({opened.size}/{AWARDS.length})
          </button>
        ) : (
          <motion.button initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={ceremony} className="btn-gold animate-pulse-gold">
            <Sparkles className="size-4" /> Present the final award
          </motion.button>
        )}
        <Disclaimer>Award citations are written for this celebration. They are not quotes.</Disclaimer>
      </div>

      <AnimatePresence>
        {finale > 0 && (
          <motion.div className="fixed inset-0 z-[130] grid place-items-center overflow-hidden bg-black px-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="The Legend of the Year">
            {/* sweeping spotlights */}
            {[-1, 1].map((d) => (
              <motion.div key={d} className="absolute top-0 h-[140vh] w-[30vw] origin-top bg-gradient-to-b from-gold-bright/30 to-transparent blur-2xl" style={{ left: d < 0 ? "20%" : "60%" }} animate={{ rotate: finale === 2 ? 0 : [d * 25, d * -25, d * 25] }} transition={{ duration: finale === 2 ? 1 : 2.4, repeat: finale === 2 ? 0 : Infinity, ease: "easeInOut" }} />
            ))}
            <div className="relative">
              <AnimatePresence mode="wait">
                {finale === 1 ? (
                  <motion.p key="d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="font-display text-sm tracking-[0.45em] text-white/70 sm:text-lg">
                    AND THE LEGEND OF THE YEAR IS…
                  </motion.p>
                ) : (
                  <motion.div key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <motion.div initial={{ y: 120, scale: 0.6 }} animate={{ y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 90, damping: 14 }}>
                      <Trophy topper={FINAL_AWARD.topper} className="mx-auto h-48 w-auto drop-shadow-[0_0_50px_rgba(242,194,122,.7)] sm:h-64" />
                    </motion.div>
                    <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-4 font-display text-xs tracking-[0.5em] text-gold sm:text-sm">
                      {FINAL_AWARD.title.toUpperCase()}
                    </motion.p>
                    <motion.p initial={{ opacity: 0, scale: 1.4, filter: "blur(12px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ delay: 0.8, duration: 1 }} className="mt-3 font-display text-[clamp(4rem,16vw,10rem)] font-black leading-none text-gold">
                      OWEN.
                    </motion.p>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="mt-4 font-serif text-lg italic text-white/70">
                      {FINAL_AWARD.citation}
                    </motion.p>
                    <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }} onClick={() => setFinale(0)} className="btn-ghost mt-10">
                      Close the ceremony
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
