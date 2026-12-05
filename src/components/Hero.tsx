import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Play, Plus } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { MOVIES, type Movie } from "../data/movies";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { asset } from "../config";

interface Slide {
  key: string;
  tag: string;
  title: string;
  description: string;
  movie: Movie;
  trailer?: boolean;
}

const byId = (id: string) => MOVIES.find((m) => m.id === id)!;

/** The featured carousel. Edit the order here; each slide uses an Original from data/movies.ts. */
const SLIDES: Slide[] = [
  {
    key: "experience",
    tag: "OwenSlots Original",
    title: "The Owen Slots Experience",
    description: "From legendary spins to unforgettable streams, every session has a story. A tribute made for Owen.",
    movie: byId("the-slot-king"),
    trailer: true,
  },
  ...["highway-to-hell", "apocalypse", "fire-portals", "midas-touch", "the-next-session"].map((id) => {
    const m = byId(id);
    return { key: m.id, tag: m.clipId ? "Based on a real clip" : (m.badge ?? "Original"), title: m.title, description: `${m.description} ${m.logline}`, movie: m };
  }),
];

const AUTO_MS = 8000;

function Backdrop({ movie }: { movie: Movie }) {
  const [failed, setFailed] = useState(false);
  if (movie.backdrop && !failed) return <img src={asset(movie.backdrop)} alt="" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" />;
  return (
    <>
      <PosterArt art={movie.art} palette={movie.palette} variant="wide" bare className="absolute inset-0 hidden sm:block" />
      <PosterArt art={movie.art} palette={movie.palette} variant="square" bare className="absolute inset-0 sm:hidden" />
    </>
  );
}

export default function Hero() {
  const { openTrailer, openMovie, myList, toggleList } = useApp();
  const { play } = useSound();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = SLIDES[i];
  const saved = myList.includes(slide.movie.id);

  const go = useCallback((d: number) => setI((v) => (v + d + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => go(1), AUTO_MS);
    return () => clearTimeout(t);
  }, [i, paused, go]);

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative isolate h-[clamp(36rem,88svh,56rem)] md:h-[clamp(34rem,76svh,50rem)] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Backdrop */}
      <AnimatePresence initial={false}>
        <motion.div key={slide.key} className="absolute inset-0 -z-20" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 0.9 }, scale: { duration: AUTO_MS / 1000 + 1, ease: "linear" } }}>
          <Backdrop movie={slide.movie} />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-transparent sm:via-ink/55" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="absolute -left-40 bottom-0 -z-10 size-[36rem] rounded-full bg-gold/10 blur-[120px]" />

      <div className="flex h-full items-end px-[clamp(1.1rem,4vw,3.5rem)] pb-24 pt-24 sm:items-center sm:pb-10">
        <div className="w-full">
          <AnimatePresence mode="wait">
            <motion.div key={slide.key} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }} className="max-w-2xl" aria-live="polite">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ruby/80 px-2.5 py-0.5 text-xs font-medium text-ruby">
                <span className="size-1.5 rounded-full bg-ruby" /> {slide.tag}
              </span>
              <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,4.2rem)] font-semibold leading-[1.08] tracking-tight text-white">{slide.title}</h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 sm:text-[0.95rem]">{slide.description}</p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center gap-4">
            <button onClick={() => (play("click"), slide.trailer ? openTrailer() : openMovie(slide.movie.id))} className="btn-gold min-w-[9.5rem]">
              <Play className="size-4 fill-current" /> Watch Now
            </button>
            <button
              onClick={() => (play(saved ? "click" : "coin"), toggleList(slide.movie.id))}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${slide.movie.title} from My List` : `Add ${slide.movie.title} to My List`}
              title={saved ? "In My List" : "Add to My List"}
              className={`grid size-12 place-items-center rounded-xl border-[1.5px] transition hover:-translate-y-0.5 ${saved ? "border-gold bg-gold/15 text-gold" : "border-white/40 text-white hover:border-white hover:bg-white/10"}`}
            >
              {saved ? <Check className="size-5" /> : <Plus className="size-5" />}
            </button>

            <div className="ml-auto flex items-center gap-3">
              <div className="mr-2 hidden items-center gap-1.5 sm:flex" aria-hidden>
                {SLIDES.map((s, n) => (
                  <span key={s.key} className={`h-1 rounded-full transition-all duration-500 ${n === i ? "w-6 bg-gold" : "w-1.5 bg-white/25"}`} />
                ))}
              </div>
              <button onClick={() => (play("tick"), go(-1))} aria-label="Previous featured title" className="grid size-10 place-items-center rounded-full border border-gold/80 text-gold transition hover:bg-gold hover:text-ink">
                <ChevronLeft className="size-[18px]" />
              </button>
              <button onClick={() => (play("tick"), go(1))} aria-label="Next featured title" className="grid size-10 place-items-center rounded-full border border-gold/80 text-gold transition hover:bg-gold hover:text-ink">
                <ChevronRight className="size-[18px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
