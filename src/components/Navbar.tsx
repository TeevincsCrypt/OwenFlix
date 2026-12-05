import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cake, Clapperboard, Menu, Music, PartyPopper, RotateCcw, Ticket, Volume2, VolumeX, X } from "lucide-react";
import { Logo, OwenPortrait } from "./ui";
import { useSound } from "../lib/sound";
import { useApp } from "../lib/app";
import { pad, useBirthday } from "../lib/birthday";
import { OWEN } from "../config";

export const NAV = [
  { id: "home", label: "Home" },
  { id: "originals", label: "Originals" },
  { id: "archives", label: "The Archives" },
  { id: "bonus-hunts", label: "Bonus Hunts" },
  { id: "hall-of-fame", label: "Hall of Fame" },
  { id: "vip", label: "VIP Lounge" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const { soundOn, setSoundOn, musicOn, setMusicOn, play } = useSound();
  const { openTrailer, openFinale, replayIntro, foundTicket } = useApp();
  const bday = useBirthday();
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section in view
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.2, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!profile) return;
    const close = (e: MouseEvent) => !profileRef.current?.contains(e.target as Node) && setProfile(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setProfile(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [profile]);

  const go = (id: string) => {
    play("click");
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const badge = bday.isBirthdayMode ? (
    <span className="flex items-center gap-1.5">
      <Cake className="size-3.5" /> Birthday Edition
    </span>
  ) : (
    <span className="flex items-center gap-1.5 tabular-nums">
      <Cake className="size-3.5" /> {bday.parts.days}d {pad(bday.parts.hours)}:{pad(bday.parts.minutes)}:{pad(bday.parts.seconds)}
    </span>
  );

  return (
    <header className={`fixed inset-x-0 top-0 z-[90] transition-all duration-500 ${scrolled ? "border-b border-gold/10 bg-ink/80 backdrop-blur-xl" : "bg-gradient-to-b from-black/80 to-transparent"}`}>
      <nav className="container-x flex h-16 items-center gap-4 sm:h-20 sm:gap-8" aria-label="Main">
        <button onClick={() => go("home")} aria-label="OwenSlots Originals home" className="shrink-0">
          <span className="hidden sm:block">
            <Logo />
          </span>
          <span className="block sm:hidden">
            <Logo compact />
          </span>
        </button>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.id}>
              <button onClick={() => go(n.id)} className={`relative rounded-full px-3 py-2 text-sm transition ${active === n.id ? "text-white" : "text-white/60 hover:text-white"}`} aria-current={active === n.id ? "true" : undefined}>
                {n.label}
                {active === n.id && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-gold-bright to-transparent" />}
              </button>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          <span className="hidden rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 font-display text-[0.62rem] font-semibold tracking-[0.18em] text-gold-bright md:inline-flex">{badge}</span>
          <button onClick={() => setMusicOn(!musicOn)} aria-label={musicOn ? "Turn music off" : "Turn music on"} aria-pressed={musicOn} className={`grid size-10 place-items-center rounded-full transition hover:bg-white/10 ${musicOn && soundOn ? "text-gold-bright" : "text-white/50"}`}>
            <Music className="size-[18px]" />
          </button>
          <button onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? "Mute sound" : "Unmute sound"} aria-pressed={soundOn} className={`grid size-10 place-items-center rounded-full transition hover:bg-white/10 ${soundOn ? "text-gold-bright" : "text-white/50"}`}>
            {soundOn ? <Volume2 className="size-[18px]" /> : <VolumeX className="size-[18px]" />}
          </button>

          <div className="relative" ref={profileRef}>
            <button onClick={() => setProfile((v) => !v)} aria-label="Profile menu" aria-expanded={profile} className="size-10 overflow-hidden rounded-lg ring-1 ring-gold/50 transition hover:ring-gold-bright">
              <OwenPortrait className="h-full w-full" />
            </button>
            <AnimatePresence>
              {profile && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} className="glass absolute right-0 top-12 w-64 rounded-2xl bg-ink/90 p-2 shadow-2xl">
                  <div className="flex items-center gap-3 border-b border-white/10 p-3">
                    <OwenPortrait className="size-11 rounded-lg" />
                    <div>
                      <p className="font-display font-bold tracking-wider text-gold">{OWEN.name.toUpperCase()}</p>
                      <p className="text-xs text-white/60">VIP · Legendary · Birthday guest</p>
                    </div>
                  </div>
                  {[
                    { icon: Clapperboard, label: "Play the trailer", fn: openTrailer },
                    { icon: PartyPopper, label: "The grand finale", fn: openFinale },
                    { icon: RotateCcw, label: "Replay the intro", fn: replayIntro },
                  ].map(({ icon: Icon, label, fn }) => (
                    <button key={label} onClick={() => (setProfile(false), play("click"), fn())} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-gold/10 hover:text-white">
                      <Icon className="size-4 text-gold" /> {label}
                    </button>
                  ))}
                  <p className="flex items-center gap-3 px-3 py-2 text-xs text-white/50">
                    <Ticket className="size-4 text-gold" /> Golden ticket: {foundTicket ? <span className="text-gold-bright">found ✓</span> : "still hidden…"}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={() => setMenu(true)} className="grid size-10 place-items-center rounded-full text-white/80 hover:bg-white/10 lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[95] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMenu(false)} />
            <motion.div className="marble absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col border-l border-gold/20 p-6" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 260 }} role="dialog" aria-label="Menu">
              <div className="flex items-center justify-between">
                <Logo />
                <button onClick={() => setMenu(false)} aria-label="Close menu" className="grid size-10 place-items-center rounded-full hover:bg-white/10">
                  <X className="size-5" />
                </button>
              </div>
              <span className="mt-6 self-start rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 font-display text-[0.62rem] tracking-[0.18em] text-gold-bright">{badge}</span>
              <ul className="mt-6 space-y-1">
                {NAV.map((n, i) => (
                  <motion.li key={n.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                    <button onClick={() => go(n.id)} className={`w-full rounded-xl px-4 py-3.5 text-left font-display text-lg tracking-wider transition ${active === n.id ? "bg-gold/10 text-gold-bright" : "text-white/80 hover:bg-white/5"}`}>
                      {n.label}
                    </button>
                  </motion.li>
                ))}
              </ul>
              <button onClick={() => (setMenu(false), openFinale())} className="btn-gold mt-auto w-full">
                <PartyPopper className="size-4" /> Grand finale
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
