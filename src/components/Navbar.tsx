import { useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Bookmark,
  Clapperboard,
  Compass,
  Crown,
  Dices,
  ExternalLink,
  Gift,
  Home,
  Music,
  PartyPopper,
  RotateCcw,
  Search,
  Ticket,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Logo, Monogram, OwenPortrait } from "./ui";
import { useSound } from "../lib/sound";
import { goTo, useApp } from "../lib/app";
import { store } from "../lib/storage";
import { OWEN } from "../config";

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

/** Tabs across the top bar. */
export const NAV = [
  { id: "originals", label: "Originals" },
  { id: "latest", label: "Clips" },
  { id: "history", label: "Timeline" },
  { id: "slot", label: "Specials" },
];

/** Icons down the side rail (desktop). */
const RAIL: { id: string; label: string; icon: Icon }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "originals", label: "Originals", icon: Compass },
  { id: "my-list", label: "My List", icon: Bookmark },
  { id: "latest", label: "Clips", icon: Clapperboard },
  { id: "community", label: "Giveaways", icon: Gift },
  { id: "slot", label: "The Golden Machine", icon: Dices },
  { id: "hall-of-fame", label: "Hall of Fame", icon: Trophy },
  { id: "vip", label: "VIP Lounge", icon: Crown },
];

/** Bottom tab bar (phones). */
const TABS: { id: string; label: string; icon: Icon }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "originals", label: "Originals", icon: Compass },
  { id: "latest", label: "Clips", icon: Clapperboard },
  { id: "community", label: "Giveaways", icon: Gift },
  { id: "vip", label: "VIP", icon: Crown },
];

const WATCHED = Array.from(new Set([...NAV, ...RAIL, ...TABS].map((n) => n.id)));

function useActiveSection() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const els = WATCHED.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setActive(vis.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.2, 0.5] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function useOutside<T extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  const { play } = useSound();
  const { myList, openFinale, replayIntro } = useApp();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    play("click");
    goTo(id === "my-list" && !myList.length ? "originals" : id);
  };

  return (
    <>
      {/* Side rail */}
      <aside className="fixed inset-y-0 left-0 z-[91] hidden w-[76px] flex-col items-center border-r border-white/[0.06] bg-ink py-5 md:flex" aria-label="Sections">
        <button onClick={() => go("home")} aria-label="OwenFlix home" className="rounded-xl transition hover:scale-105">
          <Monogram className="size-10" />
        </button>
        <nav className="mt-14 flex flex-col items-center gap-2">
          {RAIL.map(({ id, label, icon: I }) => {
            const on = active === id;
            return (
              <button key={id} onClick={() => go(id)} aria-label={label} aria-current={on ? "true" : undefined} className={`group relative grid size-11 place-items-center rounded-xl transition ${on ? "bg-gold/10 text-gold" : "text-white/45 hover:bg-white/5 hover:text-white"}`}>
                <I className="size-[21px]" strokeWidth={1.7} />
                {on && <motion.span layoutId="rail-dot" className="absolute -left-[17px] h-6 w-[3px] rounded-r-full bg-gold shadow-[0_0_12px_rgba(217,161,78,.9)]" />}
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-ink-3 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-xl ring-1 ring-white/10 transition group-hover:opacity-100 group-focus-visible:opacity-100">{label}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col items-center gap-2">
          {[
            { label: "The grand finale", icon: PartyPopper, fn: openFinale },
            { label: "Replay the intro", icon: RotateCcw, fn: replayIntro },
          ].map(({ label, icon: I, fn }) => (
            <button key={label} onClick={() => (play("click"), fn())} aria-label={label} className="group relative grid size-11 place-items-center rounded-xl text-white/45 transition hover:bg-white/5 hover:text-white">
              <I className="size-[21px]" strokeWidth={1.7} />
              <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-ink-3 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-xl ring-1 ring-white/10 transition group-hover:opacity-100 group-focus-visible:opacity-100">{label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* Top bar */}
      <header className={`fixed left-0 right-0 top-0 z-[90] transition-colors duration-300 md:left-[76px] ${scrolled ? "border-b border-white/[0.06] bg-ink/85 backdrop-blur-xl" : "bg-gradient-to-b from-black/70 to-transparent"}`}>
        <div className="flex h-16 items-center gap-6 px-[clamp(1.1rem,4vw,3.5rem)] sm:h-[76px]">
          <button onClick={() => go("home")} aria-label="OwenFlix home" className="flex shrink-0 items-center gap-2.5">
            <Monogram className="size-8 md:hidden" />
            <Logo />
          </button>

          <nav className="mx-auto hidden items-center gap-10 lg:flex" aria-label="Main">
            {NAV.map((n) => {
              const on = active === n.id;
              return (
                <button key={n.id} onClick={() => go(n.id)} aria-current={on ? "true" : undefined} className={`relative py-2 text-[0.95rem] transition ${on ? "font-medium text-white" : "text-white/60 hover:text-white"}`}>
                  {n.label}
                  {on && (
                    <motion.span layoutId="tab-glow" className="absolute -bottom-2 left-1/2 h-[6px] w-8 -translate-x-1/2">
                      <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-gold" />
                      <span className="absolute -inset-x-2 -bottom-1 h-4 rounded-full bg-gold/40 blur-md" />
                    </motion.span>
                  )}
                </button>
              );
            })}
          </nav>

          <TopActions />
        </div>
      </header>

      {/* Bottom tab bar (phones) */}
      <nav className="fixed inset-x-0 bottom-0 z-[90] border-t border-white/[0.07] bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden" aria-label="Sections">
        <ul className="grid grid-cols-5">
          {TABS.map(({ id, label, icon: I }) => {
            const on = active === id;
            return (
              <li key={id}>
                <button onClick={() => go(id)} aria-current={on ? "true" : undefined} className={`flex w-full flex-col items-center gap-1 py-2.5 text-[0.65rem] transition ${on ? "text-gold" : "text-white/50"}`}>
                  <I className="size-[21px]" strokeWidth={1.7} />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

// ---------------------------------------------------------------- Search, alerts, profile
const ALERTS = [
  { id: "a1", title: "New Original: The Slot King", text: "The flagship tribute production is now streaming.", action: { movie: "the-slot-king" } },
  { id: "a2", title: "The Golden Machine is open", text: "Pull the lever. Every single spin wins.", action: { section: "slot" } },
  { id: "a3", title: "Something golden is hidden", text: "A Golden Ticket is tucked away somewhere on this page.", action: { section: "coming-soon" } },
  { id: "a4", title: "Watch the real thing", text: "Catch Owen live on Kick.", action: { href: OWEN.links.kick } },
] as const;

function TopActions() {
  const { soundOn, setSoundOn, musicOn, setMusicOn, play } = useSound();
  const { openSearch, openMovie, openTrailer, openFinale, replayIntro, foundTicket } = useApp();
  const [alerts, setAlerts] = useState(false);
  const [profile, setProfile] = useState(false);
  const [seen, setSeen] = useState(() => store.get("alerts-seen", false));
  const alertsRef = useOutside<HTMLDivElement>(alerts, () => setAlerts(false));
  const profileRef = useOutside<HTMLDivElement>(profile, () => setProfile(false));

  const iconBtn = "grid size-10 place-items-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white";
  const panel = "absolute right-0 top-12 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-ink-2/95 p-2 shadow-2xl shadow-black backdrop-blur-xl";

  return (
    <div className="ml-auto flex items-center gap-1 sm:gap-2 lg:ml-0">
      <button onClick={() => (play("click"), openSearch())} aria-label="Search" className={iconBtn}>
        <Search className="size-[19px]" />
      </button>

      <div className="relative" ref={alertsRef}>
        <button
          onClick={() => {
            play("click");
            setAlerts((v) => !v);
            setProfile(false);
            setSeen(true);
            store.set("alerts-seen", true);
          }}
          aria-label="Notifications"
          aria-expanded={alerts}
          className={`${iconBtn} relative`}
        >
          <Bell className="size-[19px]" />
          {!seen && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-gold ring-2 ring-ink" />}
        </button>
        <AnimatePresence>
          {alerts && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className={panel}>
              <p className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-[0.16em] text-white/40">Notifications</p>
              {ALERTS.map((a) => {
                const inner = (
                  <>
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />
                    <span>
                      <span className="flex items-center gap-1.5 text-sm font-medium text-white">
                        {a.title} {"href" in a.action && <ExternalLink className="size-3 text-white/40" />}
                      </span>
                      <span className="block text-xs text-white/55">{a.text}</span>
                    </span>
                  </>
                );
                const cls = "flex w-full gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/5";
                return "href" in a.action ? (
                  <a key={a.id} href={a.action.href} target="_blank" rel="noopener noreferrer" className={cls} onClick={() => setAlerts(false)}>
                    {inner}
                  </a>
                ) : (
                  <button
                    key={a.id}
                    className={cls}
                    onClick={() => {
                      setAlerts(false);
                      play("click");
                      if ("movie" in a.action) openMovie(a.action.movie);
                      else if ("section" in a.action) goTo(a.action.section);
                    }}
                  >
                    {inner}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? "Mute sound" : "Unmute sound"} aria-pressed={soundOn} className={`${iconBtn} hidden sm:grid`}>
        {soundOn ? <Volume2 className="size-[19px]" /> : <VolumeX className="size-[19px] text-white/45" />}
      </button>

      <div className="relative ml-1" ref={profileRef}>
        <button onClick={() => (setProfile((v) => !v), setAlerts(false))} aria-label="Profile menu" aria-expanded={profile} className="size-9 overflow-hidden rounded-full ring-2 ring-white/15 transition hover:ring-gold sm:size-10">
          <OwenPortrait className="h-full w-full" />
        </button>
        <AnimatePresence>
          {profile && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className={panel}>
              <div className="flex items-center gap-3 border-b border-white/10 p-3">
                <OwenPortrait className="size-11 rounded-full" />
                <div>
                  <p className="font-semibold text-white">{OWEN.name}</p>
                  <p className="text-xs text-white/55">VIP · Guest of honour</p>
                </div>
              </div>
              {[
                { icon: Clapperboard, label: "Play the trailer", fn: openTrailer },
                { icon: PartyPopper, label: "The grand finale", fn: openFinale },
                { icon: RotateCcw, label: "Replay the intro", fn: replayIntro },
              ].map(({ icon: I, label, fn }) => (
                <button key={label} onClick={() => (setProfile(false), play("click"), fn())} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/5 hover:text-white">
                  <I className="size-4 text-gold" /> {label}
                </button>
              ))}
              <div className="mt-1 border-t border-white/10 pt-1">
                <button onClick={() => setMusicOn(!musicOn)} aria-pressed={musicOn} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/5">
                  <Music className="size-4 text-gold" /> Lounge music <span className="ml-auto text-xs text-white/45">{musicOn ? "On" : "Off"}</span>
                </button>
                <button onClick={() => setSoundOn(!soundOn)} aria-pressed={soundOn} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/5">
                  {soundOn ? <Volume2 className="size-4 text-gold" /> : <VolumeX className="size-4 text-gold" />} Sound effects <span className="ml-auto text-xs text-white/45">{soundOn ? "On" : "Off"}</span>
                </button>
                <p className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/55">
                  <Ticket className="size-4 text-gold" /> Golden ticket <span className="ml-auto text-xs">{foundTicket ? <span className="text-gold">Found ✓</span> : "Hidden"}</span>
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
