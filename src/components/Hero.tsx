import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Play, Plus } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { OwenPortrait } from "./ui";
import { PALETTES, type ArtKey, type Palette } from "../data/art";
import { X_POSTS, formatPostDate, type XPost } from "../data/posts";
import { headline, loadPost, type PostData } from "../lib/xpost";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";

type Slide =
  | { kind: "experience"; key: string }
  | { kind: "post"; key: string; post: XPost; n: number };

/** The featured carousel: the tribute itself, then Owen's newest clips from data/posts.ts. */
const SLIDES: Slide[] = [
  { kind: "experience", key: "experience" },
  ...X_POSTS.slice(0, 4).map((post, n) => ({ kind: "post" as const, key: post.id, post, n })),
];

const AUTO_MS = 8000;

function ArtBackdrop({ art, palette }: { art: ArtKey; palette: Palette }) {
  return (
    <>
      <PosterArt art={art} palette={palette} variant="wide" bare className="absolute inset-0 hidden sm:block" />
      <PosterArt art={art} palette={palette} variant="square" bare className="absolute inset-0 sm:hidden" />
    </>
  );
}

/** A post's video thumbnail: blurred to fill the frame, sharp on the right. */
function ThumbBackdrop({ src }: { src: string }) {
  return (
    <>
      <img src={src} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
      <img src={src} alt="" referrerPolicy="no-referrer" className="absolute inset-y-0 right-0 h-full w-full object-cover sm:w-[62%] sm:[mask-image:linear-gradient(to_right,transparent,#000_35%)]" />
    </>
  );
}

export default function Hero() {
  const { openTrailer, openPost, myList, toggleList, introDone } = useApp();
  const { play } = useSound();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [posts, setPosts] = useState<Record<string, PostData | null>>({});
  const slide = SLIDES[i];

  useEffect(() => {
    SLIDES.forEach((s) => s.kind === "post" && void loadPost(s.post.id).then((d) => setPosts((p) => ({ ...p, [s.post.id]: d }))));
  }, []);

  const go = useCallback((d: number) => setI((v) => (v + d + SLIDES.length) % SLIDES.length), []);

  // Hold on the tribute slide while the intro plays, so it's the first thing seen after entering.
  useEffect(() => {
    if (!introDone) setI(0);
  }, [introDone]);

  useEffect(() => {
    if (paused || !introDone) return;
    const t = window.setTimeout(() => go(1), AUTO_MS);
    return () => clearTimeout(t);
  }, [i, paused, go, introDone]);

  const view =
    slide.kind === "experience"
      ? {
          tag: "A tribute to Owen",
          title: "The Owen Slots Experience",
          description: "From legendary spins to unforgettable streams, every session has a story. A tribute made for Owen.",
          backdrop: <ArtBackdrop art="spotlight" palette={PALETTES.gold} />,
          watch: openTrailer,
          listKey: null,
          name: "the tribute",
        }
      : (() => {
          const d = posts[slide.post.id];
          const date = formatPostDate(slide.post.date);
          const caption = slide.post.title ?? (d?.text ? headline(d.text, 64) : "");
          const rest = d?.text ? d.text.replace(/\s+/g, " ").slice(caption.length).trim() : "";
          return {
            tag: slide.n === 0 ? "Newest clip" : "Latest clip",
            title: caption || `New on X · ${formatPostDate(slide.post.date, false)}`,
            description: rest ? (rest.length > 170 ? `${rest.slice(0, 169)}…` : rest) : `Posted by Owen on X, ${date}. Hit Watch Now to play it right here.`,
            backdrop: d?.thumb ? <ThumbBackdrop src={d.thumb} /> : <ArtBackdrop art="jackpot" palette={PALETTES.gold} />,
            watch: () => openPost(slide.post.id),
            listKey: `x:${slide.post.id}` as string | null,
            name: `the clip from ${date}`,
          };
        })();
  const listKey = view.listKey;
  const saved = !!listKey && myList.includes(listKey);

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
          {view.backdrop}
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/75 to-transparent sm:via-ink/55" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="absolute -left-40 bottom-0 -z-10 size-[36rem] rounded-full bg-gold/10 blur-[120px]" />

      {/* Owen's photo on the tribute slide (large screens) */}
      <AnimatePresence>
        {slide.kind === "experience" && (
          <motion.div key="portrait" initial={{ opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }} className="pointer-events-none absolute right-[clamp(2.5rem,8vw,9rem)] top-[45%] z-0 hidden -translate-y-1/2 lg:block">
            <div className="absolute -inset-10 -z-10 rounded-full bg-gold/20 blur-[70px]" />
            <OwenPortrait fallback={null} className="size-[clamp(13rem,19vw,18rem)] rotate-[2.5deg] rounded-[2rem] shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] ring-2 ring-gold/80" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 flex h-full items-end px-[clamp(1.1rem,4vw,3.5rem)] pb-24 pt-24 sm:items-center sm:pb-10">
        <div className="w-full">
          <AnimatePresence mode="wait">
            <motion.div key={slide.key} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }} className="max-w-2xl" aria-live="polite">
              {slide.kind === "experience" && <OwenPortrait fallback={null} className="mb-4 size-16 rounded-2xl ring-2 ring-gold/80 sm:size-20 lg:hidden" />}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ruby/80 px-2.5 py-0.5 text-xs font-medium text-ruby">
                <span className="size-1.5 rounded-full bg-ruby" /> {view.tag}
              </span>
              <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,4.2rem)] font-semibold leading-[1.08] tracking-tight text-white">{view.title}</h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 sm:text-[0.95rem]">{view.description}</p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center gap-4">
            <button onClick={() => (play("click"), view.watch())} className="btn-gold min-w-[9.5rem]">
              <Play className="size-4 fill-current" /> Watch Now
            </button>
            {listKey && (
            <button
              onClick={() => (play(saved ? "click" : "coin"), toggleList(listKey))}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${view.name} from My List` : `Add ${view.name} to My List`}
              title={saved ? "In My List" : "Add to My List"}
              className={`grid size-12 place-items-center rounded-xl border-[1.5px] transition hover:-translate-y-0.5 ${saved ? "border-gold bg-gold/15 text-gold" : "border-white/40 text-white hover:border-white hover:bg-white/10"}`}
            >
              {saved ? <Check className="size-5" /> : <Plus className="size-5" />}
            </button>
            )}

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
