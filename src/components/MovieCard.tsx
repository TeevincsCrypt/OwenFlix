import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { PosterArt } from "./PosterArt";
import type { Movie } from "../data/movies";

export default function MovieCard({ movie, index, onOpen }: { movie: Movie; index: number; onOpen: () => void }) {
  return (
    <motion.button
      onClick={onOpen}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: Math.min(index, 6) * 0.06 }}
      whileHover={{ y: -10 }}
      className="group relative aspect-[2/3] w-[clamp(10.5rem,42vw,15.5rem)] shrink-0 snap-start overflow-hidden rounded-2xl text-left shadow-[0_20px_50px_-20px_rgba(0,0,0,.9)] gold-frame focus-visible:outline-offset-4"
      aria-label={`${movie.title}: ${movie.genres.join(", ")}. Open details`}
    >
      <PosterArt art={movie.art} palette={movie.palette} className="transition-transform duration-700 group-hover:scale-[1.06]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
      <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:linear-gradient(115deg,transparent_30%,rgba(255,243,196,.18)_45%,transparent_60%)]" />

      <div className="absolute left-3 top-3 flex items-center gap-1.5">
        <span className="grid size-6 place-items-center rounded bg-black/60 font-display text-xs font-black text-gold backdrop-blur">O</span>
        <span className="font-display text-[0.5rem] tracking-[0.35em] text-white/80">ORIGINAL</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4">
        {movie.badge && <span className="mb-2 inline-block rounded bg-gold/90 px-1.5 py-0.5 font-display text-[0.5rem] font-bold tracking-wider text-black">{movie.badge.toUpperCase()}</span>}
        <h3 className="font-display text-lg font-bold leading-tight tracking-wide text-gold-static drop-shadow sm:text-xl">{movie.title.toUpperCase()}</h3>
        <p className="mt-1.5 text-[0.7rem] tracking-wider text-white/60">{movie.genres.join(" · ")}</p>
        <span className="mt-3 inline-flex translate-y-2 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-black opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          <Play className="size-3 fill-current" /> Details
        </span>
      </div>
    </motion.button>
  );
}
