import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useInView } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { Disclaimer, Particles, SectionHeading } from "./ui";
import { BONUS_HUNT_CARDS, HUNT_STAGES } from "../data/messages";
import { PALETTES, type ArtKey } from "../data/art";
import { useSound } from "../lib/sound";
import { OWEN } from "../config";

function TiltCard({ card, i }: { card: (typeof BONUS_HUNT_CARDS)[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0, on: false });
  const { play } = useSound();

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    setT({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2, on: true });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay: (i % 3) * 0.1 }} style={{ perspective: 900 }}>
      <div
        ref={ref}
        onPointerMove={move}
        onPointerEnter={() => play("hover")}
        onPointerLeave={() => setT({ x: 0, y: 0, on: false })}
        style={{ transform: `rotateY(${t.x * 8}deg) rotateX(${-t.y * 8}deg) translateZ(0)`, transition: t.on ? "transform .08s" : "transform .6s cubic-bezier(.2,.7,.2,1)" }}
        className="group relative h-full overflow-hidden rounded-2xl bg-ink-2 gold-frame shadow-[0_30px_60px_-30px_rgba(0,0,0,.9)]"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <PosterArt art={card.art as ArtKey} palette={PALETTES[card.palette]} variant="landscape" className="transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-transparent to-transparent" />
          <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" style={{ background: `radial-gradient(circle at ${50 + t.x * 40}% ${50 + t.y * 40}%, rgba(255,243,196,.25), transparent 50%)` }} />
          <span className="absolute left-4 top-4 font-display text-xs tracking-[0.3em] text-gold-bright">No. {String(i + 1).padStart(2, "0")}</span>
        </div>
        <div className="p-5">
          <h3 className="font-display text-xl font-bold tracking-wide">{card.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/60">{card.text}</p>
          <a href={OWEN.links.kick} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold hover:text-gold-bright">
            Watch streams on Kick <ExternalLink className="size-3" />
          </a>
        </div>
      </div>
    </motion.div>
  );
}

function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);
  const { play } = useSound();

  useEffect(() => {
    if (!inView || !auto) return;
    if (stage >= HUNT_STAGES.length - 1) return;
    const id = window.setTimeout(() => setStage((s) => s + 1), stage === 0 ? 900 : 1400);
    return () => clearTimeout(id);
  }, [inView, stage, auto]);

  const pct = (stage / (HUNT_STAGES.length - 1)) * 100;

  return (
    <div ref={ref} className="glass mt-16 rounded-3xl p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="kicker">The journey</p>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-wide">A (fictional) bonus hunt, from start to finish</h3>
        </div>
        <p className="font-display text-4xl font-black text-gold tabular-nums">{Math.round(pct)}%</p>
      </div>

      <div className="relative mt-10">
        <div className="h-2 rounded-full bg-white/10" />
        <motion.div className="absolute left-0 top-0 h-2 rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-bright shadow-[0_0_20px_rgba(245,215,110,.8)]" animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }} />
        <ol className="absolute inset-x-0 -top-2 flex justify-between">
          {HUNT_STAGES.map((s, i) => (
            <li key={s.label}>
              <button
                onClick={() => {
                  setAuto(false);
                  setStage(i);
                  play(i === HUNT_STAGES.length - 1 ? "coin" : "tick");
                }}
                aria-label={`Stage ${i + 1}: ${s.label}`}
                aria-current={i === stage ? "step" : undefined}
                className={`grid size-6 place-items-center rounded-full border-2 transition ${i <= stage ? "border-gold-bright bg-gold shadow-[0_0_14px_rgba(245,215,110,.9)]" : "border-white/30 bg-ink"}`}
              >
                <span className="sr-only">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-1 sm:grid-cols-6 sm:gap-3">
        {HUNT_STAGES.map((s, i) => (
          <div key={s.label} className={`hidden text-xs transition sm:block ${i === stage ? "text-gold-bright" : i < stage ? "text-white/60" : "text-white/30"}`}>
            {s.label}
          </div>
        ))}
      </div>
      <motion.p key={stage} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 min-h-[3rem] font-serif text-lg italic text-white/80">
        <span className="font-display text-sm not-italic tracking-[0.2em] text-gold sm:hidden">{HUNT_STAGES[stage].label.toUpperCase()}: </span>
        {HUNT_STAGES[stage].text}
      </motion.p>
      <Disclaimer className="mt-4">A themed journey for fun. It isn't a record of any real hunt or result, and nothing here accepts deposits or bets.</Disclaimer>
    </div>
  );
}

export default function BonusHunt() {
  return (
    <section id="bonus-hunts" className="section overflow-hidden" aria-labelledby="hunt-title">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#080808,#0e0c08_40%,#080808)]" />
      <div className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(rgba(212,175,55,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,.07)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)]" />
      <Particles density={30} />
      <div className="container-x relative">
        <SectionHeading id="hunt-title" kicker="Bonus Hunts" title={<>Welcome to the <span className="text-gold">Bonus Hunt Room.</span></>} sub="Six cinematic chapters from the world of the hunt. Hover, tilt, explore." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {BONUS_HUNT_CARDS.map((c, i) => (
            <TiltCard key={c.id} card={c} i={i} />
          ))}
        </div>
        <Journey />
      </div>
    </section>
  );
}
