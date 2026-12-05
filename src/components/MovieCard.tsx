import { useState } from "react";
import { PosterArt } from "./PosterArt";
import type { Movie } from "../data/movies";
import { asset } from "../config";

export default function MovieCard({ movie, onOpen }: { movie: Movie; index?: number; onOpen: () => void }) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      onClick={onOpen}
      className="tile group relative block aspect-[4/5] w-[clamp(8.75rem,34vw,11.75rem)] shrink-0 snap-start overflow-hidden rounded-xl bg-ink-3 text-left ring-1 ring-white/[0.06] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-14px_rgba(217,161,78,.55)] hover:ring-[1.5px] hover:ring-gold focus-visible:ring-[1.5px] focus-visible:ring-gold"
      aria-label={`${movie.title}: ${movie.genres.join(", ")}. Open details`}
    >
      {movie.poster && !failed ? (
        <img src={asset(movie.poster)} alt="" loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      ) : (
        <PosterArt art={movie.art} palette={movie.palette} className="absolute inset-0 transition duration-700 group-hover:scale-105" />
      )}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <p className="absolute inset-x-2 bottom-3 text-center text-[0.8rem] font-medium uppercase leading-tight tracking-[0.18em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,.9)]">{movie.title}</p>
    </button>
  );
}
