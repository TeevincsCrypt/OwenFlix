import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Film, Play } from "lucide-react";
import MovieCard from "./MovieCard";
import { PosterArt } from "./PosterArt";
import { Disclaimer, Modal } from "./ui";
import { MOVIES, type Movie } from "../data/movies";
import { clipById, formatClipDate } from "../data/clips";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { OWEN } from "../config";

/** A titled, horizontally scrolling row of posters. */
export function PosterRow({ id, title, movies }: { id: string; title: string; movies: Movie[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const { openMovie } = useApp();
  const { play } = useSound();

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(update, [movies.length]);

  const scroll = (dir: number) => {
    play("tick");
    const el = track.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const arrow = "grid size-9 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-gold hover:text-gold disabled:pointer-events-none disabled:opacity-30";

  return (
    <section id={id} className="relative py-5 sm:py-7" aria-labelledby={`${id}-title`}>
      <div className="flex items-center justify-between px-[clamp(1.1rem,4vw,3.5rem)]">
        <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {title}
        </h2>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} disabled={edges.start} aria-label={`Scroll ${title} left`} className={arrow}>
            <ChevronLeft className="size-4" />
          </button>
          <button onClick={() => scroll(1)} disabled={edges.end} aria-label={`Scroll ${title} right`} className={arrow}>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <div ref={track} onScroll={update} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[clamp(1.1rem,4vw,3.5rem)] pb-8 pt-5 [scroll-padding-inline:clamp(1.1rem,4vw,3.5rem)] sm:gap-5" role="list" aria-label={title}>
        {movies.map((m) => (
          <div role="listitem" key={m.id}>
            <MovieCard movie={m} onOpen={() => (play("click"), openMovie(m.id))} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function MovieCarousel() {
  const { myList } = useApp();
  const saved = myList.map((id) => MOVIES.find((m) => m.id === id)).filter(Boolean) as Movie[];
  const fromClips = MOVIES.filter((m) => m.clipId);
  return (
    <div className="relative z-10 -mt-20 sm:-mt-24">
      <PosterRow id="originals" title="Popular Originals" movies={MOVIES} />
      {saved.length > 0 && <PosterRow id="my-list" title="My List" movies={saved} />}
      <PosterRow id="based-on-clips" title="Based on Real Clips" movies={fromClips} />
    </div>
  );
}

export function MovieModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const movie = MOVIES.find((m) => m.id === id);
  const { openClip, openTrailer } = useApp();
  const clip = movie?.clipId ? clipById(movie.clipId) : undefined;

  return (
    <Modal open={!!movie} onClose={onClose} label={movie?.title ?? "Details"} wide>
      {movie && (
        <div>
          <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[21/9]">
            <PosterArt art={movie.art} palette={movie.palette} variant="landscape" title={movie.title} />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
              <p className="kicker">OwenSlots Original</p>
              <h3 className="mt-2 font-display text-3xl font-black tracking-wide text-gold sm:text-5xl">{movie.title.toUpperCase()}</h3>
            </div>
          </div>
          <div className="grid gap-8 p-5 sm:grid-cols-[1.4fr_1fr] sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-semibold text-casino">100% Match</span>
                <span className="rounded border border-white/30 px-1.5 text-xs">VIP</span>
                <span className="text-white/60">{movie.genres.join(" · ")}</span>
              </div>
              <p className="mt-4 font-serif text-xl italic leading-relaxed text-white/90">&ldquo;{movie.description}&rdquo;</p>
              <p className="mt-3 text-white/60">{movie.logline}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button onClick={() => (onClose(), openTrailer())} className="btn-gold">
                  <Play className="size-4 fill-current" /> Play the trailer
                </button>
                {clip && (
                  <button onClick={() => openClip(clip.id)} className="btn-ghost">
                    <Film className="size-4" /> Original clip
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-white/40">Starring</p>
                <p className="text-white/90">Owen, the chat, and a lot of golden light</p>
              </div>
              <div>
                <p className="text-white/40">Genres</p>
                <p className="text-white/90">{movie.genres.join(", ")}</p>
              </div>
              {clip ? (
                <div className="rounded-xl border border-gold/20 bg-gold/5 p-4">
                  <p className="kicker !text-[0.6rem]">Inspired by an archived clip</p>
                  <p className="mt-2 font-semibold text-white">{clip.title}</p>
                  <p className="text-white/50">{formatClipDate(clip.date)}</p>
                  <a href={clip.url ?? OWEN.links.clipArchive} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-gold-bright hover:underline">
                    {clip.url ? "Watch the original clip" : "Find it in the public clip archive"} <ExternalLink className="size-3.5" />
                  </a>
                </div>
              ) : (
                <div>
                  <p className="text-white/40">Watch the real thing</p>
                  <a href={OWEN.links.kick} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-gold-bright hover:underline">
                    kick.com/owenslots <ExternalLink className="size-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
          <Disclaimer className="border-t border-white/5 px-5 py-4 sm:px-8">A personalised tribute production inspired by the stream and its public archive. Not a real film, and it makes no claims about results.</Disclaimer>
        </div>
      )}
    </Modal>
  );
}
