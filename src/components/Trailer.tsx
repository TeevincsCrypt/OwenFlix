import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, RotateCcw, X } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { Monogram } from "./ui";
import { PALETTES, type ArtKey, type Palette } from "../data/art";
import { asset, OWEN } from "../config";
import { useSound } from "../lib/sound";
import { audio, type SoundName } from "../lib/audio";

interface Scene {
  kicker?: string;
  title: string;
  sub?: string;
  art?: ArtKey;
  palette?: Palette;
  sound?: SoundName;
  logo?: boolean;
}

/** About 40 seconds: 9 scenes of roughly 4.4s each. */
const SCENES: Scene[] = [
  { logo: true, title: "OWENFLIX", sub: "presents", sound: "boom" },
  { title: "EVERY LEGEND HAS A STORY.", art: "spotlight", palette: PALETTES.gold, sound: "whoosh" },
  { title: "THIS ONE HAS A FEW JACKPOTS.", art: "jackpot", palette: PALETTES.gold, sound: "coin" },
  { kicker: "From the archive", title: "THE HIGHWAY.", art: "highway", palette: PALETTES.inferno, sound: "boom" },
  { kicker: "From the archive", title: "THE APOCALYPSE.", art: "apocalypse", palette: PALETTES.ember, sound: "boom" },
  { kicker: "From the archive", title: "THE PORTALS.", art: "portal", palette: PALETTES.violet, sound: "shimmer" },
  { title: "AND A CHAT THAT NEVER FORGETS.", art: "community", palette: PALETTES.emerald, sound: "whoosh" },
  { title: "ONE STREAMER. COUNTLESS SESSIONS.", art: "sunrise", palette: PALETTES.dusk, sound: "boom" },
  { kicker: "Now streaming · Exclusively for Owen", title: "THE OWEN SLOTS EXPERIENCE", sub: "This one’s for you, Owen.", art: "vault", palette: PALETTES.gold, sound: "jackpot" },
];
const SCENE_MS = 4400;

export default function Trailer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const { play } = useSound();

  useEffect(() => {
    if (open) {
      setI(0);
      setDone(false);
      setPaused(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || paused || done) return;
    const s = SCENES[i];
    if (s.sound) play(s.sound);
    if (!OWEN.trailerVideo) void audio.speak(`trailer-${i + 1}`, 120);
    const id = window.setTimeout(() => (i < SCENES.length - 1 ? setI(i + 1) : setDone(true)), SCENE_MS);
    return () => clearTimeout(id);
  }, [open, i, paused, done, play]);

  // Narrator: fetch the lines when the trailer opens; silence it on pause or close.
  useEffect(() => {
    if (open && !OWEN.trailerVideo) audio.preloadVoice(SCENES.map((_, k) => `trailer-${k + 1}`));
  }, [open]);
  useEffect(() => {
    if (!open || paused) audio.stopVoice();
  }, [open, paused]);
  useEffect(() => () => audio.stopVoice(), []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    document.addEventListener("keydown", key);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = o;
    };
  }, [open, onClose]);

  const s = SCENES[i];

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[140] overflow-hidden bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Trailer: The Owen Slots Experience">
          {OWEN.trailerVideo ? (
            <video src={asset(OWEN.trailerVideo)} className="h-full w-full object-contain" controls autoPlay playsInline onEnded={onClose} />
          ) : (
            <>
              <AnimatePresence mode="sync">
                <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }}>
                  {s.art && s.palette && (
                    <motion.div className="absolute inset-0" initial={{ scale: 1.18 }} animate={{ scale: 1.02 }} transition={{ duration: SCENE_MS / 1000 + 1, ease: "linear" }}>
                      <PosterArt art={s.art} palette={s.palette} variant="landscape" />
                    </motion.div>
                  )}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,.85)_80%)]" />
                  <div className="absolute inset-0 bg-black/35" />
                  <div className="absolute inset-0 grid place-items-center px-6 text-center">
                    <div>
                      {s.logo && <Monogram className="mx-auto mb-6 size-16 sm:size-20" />}
                      {s.kicker && (
                        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-4 font-display text-[0.65rem] tracking-[0.5em] text-gold-bright sm:text-xs">
                          {s.kicker.toUpperCase()}
                        </motion.p>
                      )}
                      <motion.h2 initial={{ opacity: 0, letterSpacing: "0.4em", filter: "blur(10px)" }} animate={{ opacity: 1, letterSpacing: "0.08em", filter: "blur(0px)" }} transition={{ duration: 1.6, ease: [0.2, 0.7, 0.2, 1] }} className={`font-display font-black leading-tight ${s.logo || i === SCENES.length - 1 ? "text-gold" : "text-white"} text-[clamp(1.7rem,6vw,4.5rem)]`}>
                        {s.title}
                      </motion.h2>
                      {s.sub && (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }} className="mt-4 font-serif text-lg italic text-white/75 sm:text-2xl">
                          {s.sub}
                        </motion.p>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* letterbox bars */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[7vh] bg-black" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[7vh] bg-black" />

              {/* controls */}
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-3 p-4 sm:p-6">
                <button onClick={() => (done ? (setI(0), setDone(false)) : setPaused((p) => !p))} aria-label={done ? "Replay trailer" : paused ? "Play" : "Pause"} className="grid size-10 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-gold hover:text-black">
                  {done ? <RotateCcw className="size-4" /> : paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
                </button>
                <div className="flex flex-1 gap-1">
                  {SCENES.map((_, k) => (
                    <div key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
                      {k < i || done ? (
                        <div className="h-full w-full bg-gold-bright" />
                      ) : k === i ? (
                        <motion.div key={`${i}-${paused}`} className="h-full bg-gold-bright" initial={{ width: "0%" }} animate={{ width: paused ? "0%" : "100%" }} transition={{ duration: paused ? 0 : SCENE_MS / 1000, ease: "linear" }} />
                      ) : null}
                    </div>
                  ))}
                </div>
                <span className="hidden font-display text-[0.6rem] tracking-[0.3em] text-white/50 sm:inline">{done ? "THE END" : paused ? "PAUSED" : "TRAILER"}</span>
              </div>
            </>
          )}
          <button onClick={onClose} aria-label="Close trailer" className="absolute right-4 top-4 z-20 grid size-11 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-gold hover:text-black">
            <X className="size-5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
