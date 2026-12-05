import { motion, useScroll, useTransform } from "framer-motion";
import { Crown, Gem, Play, Star, Trophy, Cake, Sparkles, Library } from "lucide-react";
import { useRef } from "react";
import { Marble, OwenPortrait, Particles } from "./ui";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { MESSAGES } from "../config";

const REEL_ICONS = [Crown, Gem, Star, Trophy, Cake, Sparkles];

/** Slowly scrolling ghost slot reels behind the hero. */
function GhostReels() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] gap-6 overflow-hidden opacity-[0.12] [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_80%,transparent)] md:flex">
      {[0, 1, 2].map((col) => (
        <div key={col} className="flex-1">
          <motion.div className="flex flex-col items-center gap-10" animate={{ y: ["0%", "-50%"] }} transition={{ duration: 26 + col * 6, repeat: Infinity, ease: "linear" }}>
            {Array.from({ length: 24 }, (_, i) => {
              const Icon = REEL_ICONS[(i + col * 2) % REEL_ICONS.length];
              return <Icon key={i} className="size-16 text-gold" strokeWidth={1} />;
            })}
          </motion.div>
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const { openTrailer } = useApp();
  const { play } = useSound();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const item = { hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.2, 0.7, 0.2, 1] as const } } };

  return (
    <section ref={ref} id="home" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-14 pt-24 sm:pb-24 sm:pt-32">
      {/* Backdrop */}
      <motion.div style={{ y }} className="marble absolute inset-0 -z-20">
        <Marble />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_75%_35%,rgba(212,175,55,.28),transparent_60%),radial-gradient(40%_40%_at_10%_90%,rgba(215,25,32,.12),transparent_70%)]" />
      <div className="absolute -top-1/3 left-1/4 -z-10 h-[140%] w-40 animate-sweep bg-gradient-to-b from-transparent via-gold-bright/25 to-transparent blur-2xl" />
      <GhostReels />
      <Particles density={70} />
      <div className="grain absolute inset-0 -z-10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ink via-ink/70 to-transparent" />

      <motion.div style={{ opacity: fade }} className="container-x grid items-center gap-7 sm:gap-10 md:grid-cols-[1.15fr_.85fr] md:gap-6">
        {/* Portrait */}
        <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }} className="relative mx-auto w-[min(42vw,10.5rem)] sm:w-[min(50vw,15rem)] md:order-2 md:w-full md:max-w-[26rem]">
          <div className="absolute -inset-10 rounded-full bg-gold/25 blur-3xl" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[12rem] rounded-b-3xl gold-frame shadow-[0_40px_120px_-30px_rgba(212,175,55,.6)]">
            <OwenPortrait className="h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-center">
              <p className="font-display text-[0.5rem] tracking-[0.45em] text-gold-bright sm:text-[0.6rem]">STARRING</p>
              <p className="font-display text-sm font-bold tracking-[0.2em] text-white sm:text-lg">OWEN</p>
            </div>
          </div>
          <div className="absolute -left-8 top-4 rotate-[-8deg] whitespace-nowrap rounded-md bg-ruby px-2 py-1 font-display text-[0.5rem] font-bold tracking-[0.2em] text-white shadow-lg sm:-left-6 sm:top-8 sm:px-2.5 sm:text-[0.6rem]">
            NO. 1 IN BIRTHDAYS TODAY
          </div>
        </motion.div>

        {/* Copy */}
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } } }} className="relative text-center md:text-left">
          <motion.p variants={item} className="flex items-center justify-center gap-3 md:justify-start">
            <span className="hidden font-display text-sm font-black tracking-[0.2em] text-gold sm:inline">O</span>
            <span className="kicker !tracking-[0.5em]">OwenSlots Original · Docuseries</span>
          </motion.p>
          <motion.h1 variants={item} id="hero-title" className="mt-5 font-display text-[clamp(2.5rem,7.4vw,6.2rem)] font-black leading-[0.95] tracking-[0.02em]">
            <span className="block text-white">THE OWEN SLOTS</span>
            <span className="block text-gold">EXPERIENCE</span>
          </motion.h1>
          <motion.div variants={item} className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm md:justify-start">
            <span className="font-semibold text-casino">100% Birthday Match</span>
            <span className="text-white/30">•</span>
            <span className="rounded border border-white/30 px-1.5 text-xs text-white/80">B-DAY</span>
            <span className="text-white/30">•</span>
            <span className="text-white/70">10 Originals</span>
            <span className="text-white/30">•</span>
            <span className="rounded border border-gold/50 px-1.5 text-xs text-gold-bright">4K GOLD</span>
          </motion.div>
          <motion.p variants={item} className="mx-auto mt-5 max-w-xl font-serif text-lg italic leading-relaxed text-white/80 sm:text-xl md:mx-0">
            &ldquo;From legendary spins to unforgettable streams, every session has a story.&rdquo;
          </motion.p>
          <motion.div variants={item} className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
            <button onClick={() => (play("click"), openTrailer())} className="btn-gold w-full sm:w-auto">
              <Play className="size-4 fill-current" /> Play the trailer
            </button>
            <button onClick={() => (play("click"), document.getElementById("archives")?.scrollIntoView({ behavior: "smooth" }))} className="btn-ghost w-full sm:w-auto">
              <Library className="size-4" /> Explore the archives
            </button>
          </motion.div>
          <motion.p variants={item} className="mt-8 font-display text-[0.65rem] tracking-[0.4em] text-white/40">
            {MESSAGES.tagline.toUpperCase()}
          </motion.p>
        </motion.div>
      </motion.div>
    </section>
  );
}
