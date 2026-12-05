import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Film, Play } from "lucide-react";
import MovieCard from "./MovieCard";
import { PosterArt } from "./PosterArt";
import { Disclaimer, Modal, SectionHeading } from "./ui";
import { MOVIES } from "../data/movies";
import { clipById, formatClipDate } from "../data/clips";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { OWEN } from "../config";

export default function MovieCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const { openMovie } = useApp();
  const { play } = useSound();

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(update, []);

  const scroll = (dir: number) => {
    play("tick");
    const el = track.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section id="originals" className="section" aria-labelledby="originals-title">
      <div className="container-x">
        <SectionHeading id="originals-title" kicker="Now streaming · Exclusively for Owen" title={<>OwenSlots <span className="text-gold">Originals</span></>} sub="Ten productions inspired by the stream, the archive and the community. Personalised birthday features, not real films." />
      </div>

      <div className="relative">
        <div ref={track} onScroll={update} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[max(1rem,calc((100vw-88rem)/2+3rem))] pb-10 pt-4 [scroll-padding-inline:max(1rem,calc((100vw-88rem)/2+3rem))] sm:gap-6" role="list" aria-label="OwenSlots Originals">
          {MOVIES.map((m, i) => (
            <div role="listitem" key={m.id}>
              <MovieCard movie={m} index={i} onOpen={() => (play("click"), openMovie(m.id))} />
            </div>
          ))}
        </div>
        <button onClick={() => scroll(-1)} disabled={edges.start} aria-label="Scroll left" className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-black/70 text-gold backdrop-blur transition hover:bg-gold hover:text-black disabled:opacity-0 sm:grid">
          <ChevronLeft />
        </button>
        <button onClick={() => scroll(1)} disabled={edges.end} aria-label="Scroll right" className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-gold/40 bg-black/70 text-gold backdrop-blur transition hover:bg-gold hover:text-black disabled:opacity-0 sm:grid">
          <ChevronRight />
        </button>
      </div>
    </section>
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
                <span className="rounded border border-white/30 px-1.5 text-xs">B-DAY</span>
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
          <Disclaimer className="border-t border-white/5 px-5 py-4 sm:px-8">A personalised birthday production inspired by the stream and its public archive. Not a real film, and it makes no claims about results.</Disclaimer>
        </div>
      )}
    </Modal>
  );
}
