import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Info, Play, Volume2, VolumeX } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { OwenPortrait } from "./ui";
import { Mark } from "./Posts";
import InfoModal, { type InfoTarget } from "./InfoModal";
import TributeBackdrop from "./TributeBackdrop";
import { PALETTES } from "../data/art";
import { X_POSTS, formatPostDate, type XPost } from "../data/posts";
import { headline, loadPost, type PostData } from "../lib/xpost";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { audio } from "../lib/audio";

type Slide = { kind: "tribute"; key: string } | { kind: "post"; key: string; post: XPost; n: number };

/** The featured carousel: the tribute itself, then Owen's newest clips from data/posts.ts. */
const SLIDES: Slide[] = [{ kind: "tribute", key: "tribute" }, ...X_POSTS.slice(0, 4).map((post, n) => ({ kind: "post" as const, key: post.id, post, n }))];

const AUTO_MS = 9000;
/** How long a clip's still shows before its silent preview starts. */
const PREVIEW_DELAY = 2200;

const isTall = (d?: PostData | null) => !!d?.width && !!d?.height && d.height > d.width;

/** A light MP4 for the background preview. */
function previewSource(d: PostData) {
  if (!d.mp4.length) return null;
  if (window.innerWidth < 768) return d.mp4[d.mp4.length - 1].url;
  return ([...d.mp4].reverse().find((m) => (m.bitrate ?? 0) >= 900_000) ?? d.mp4[0]).url;
}

function canPreview() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !c?.saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A clip's still (and, once it starts, its silent preview): full frame, or framed on the right when the clip is vertical. */
function ClipBackdrop({ data, src, muted, videoRef, onPlaying, onEnded, onFail }: { data: PostData | null; src: string | null; muted: boolean; videoRef: React.RefObject<HTMLVideoElement | null>; onPlaying: () => void; onEnded: () => void; onFail: () => void }) {
  const [shown, setShown] = useState(false);
  if (!data?.thumb) {
    return <PosterArt art="jackpot" palette={PALETTES.gold} variant="wide" bare className="absolute inset-0" />;
  }
  const tall = isTall(data);
  return (
    <div className="absolute inset-0">
      {tall && <img src={data.thumb} alt="" referrerPolicy="no-referrer" className="absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-45 blur-2xl lg:block" />}
      <div className={`absolute inset-0 overflow-hidden ${tall ? "lg:inset-auto lg:right-[clamp(2.5rem,9vw,10rem)] lg:top-[39%] lg:aspect-[9/16] lg:h-[56%] lg:-translate-y-1/2 lg:rotate-[1.5deg] lg:rounded-2xl lg:shadow-[0_30px_80px_-20px_rgba(0,0,0,.95)] lg:ring-1 lg:ring-white/15" : ""}`}>
        <img src={data.thumb} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
        {src && (
          <video
            ref={videoRef}
            src={src}
            muted={muted}
            autoPlay
            playsInline
            preload="auto"
            onPlaying={() => (setShown(true), onPlaying())}
            onEnded={onEnded}
            onError={onFail}
            className={`absolute inset-0 h-full w-full object-cover object-[center_30%] transition-opacity duration-1000 ${shown ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>
    </div>
  );
}

export default function Hero() {
  const { openTrailer, openPost, introDone } = useApp();
  const { play, musicOn, soundOn } = useSound();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [posts, setPosts] = useState<Record<string, PostData | null>>({});
  const [previewOn, setPreviewOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [visible, setVisible] = useState(true);
  const [info, setInfo] = useState<InfoTarget | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const slide = SLIDES[i];
  const data = slide.kind === "post" ? (posts[slide.post.id] ?? null) : null;
  const thumbs = X_POSTS.map((p) => posts[p.id]?.thumb).filter(Boolean) as string[];

  useEffect(() => {
    X_POSTS.forEach((p) => void loadPost(p.id).then((d) => setPosts((s) => ({ ...s, [p.id]: d }))));
  }, []);

  const go = useCallback((d: number) => setI((v) => (v + d + SLIDES.length) % SLIDES.length), []);

  // Hold on the tribute slide while the intro plays, so it's the first thing seen after entering.
  useEffect(() => {
    if (!introDone) setI(0);
  }, [introDone]);

  // Each slide starts on its still.
  useEffect(() => {
    setPreviewOn(false);
    setPlaying(false);
  }, [i]);

  // Then, like a streaming service, the clip itself starts playing silently in the background.
  useEffect(() => {
    if (!introDone || !visible || info || slide.kind !== "post" || !data?.mp4.length || !canPreview()) return;
    const t = window.setTimeout(() => setPreviewOn(true), PREVIEW_DELAY);
    return () => clearTimeout(t);
  }, [i, introDone, visible, info, slide.kind, data]);

  // Pause the preview when the hero scrolls out of view or a details window is open.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (visible && !info) void v.play().catch(() => undefined);
    else v.pause();
  }, [visible, info, previewOn]);

  // With the preview's sound on, the lounge music steps aside.
  useEffect(() => {
    if (!playing || muted) return;
    audio.stopMusic();
    return () => void (musicOn && soundOn && audio.startMusic());
  }, [playing, muted, musicOn, soundOn]);

  // Auto-advance: every few seconds on a still, or when the preview finishes.
  useEffect(() => {
    if (hover || !introDone || info) return;
    const t = window.setTimeout(() => go(1), playing ? 60_000 : AUTO_MS);
    return () => clearTimeout(t);
  }, [i, hover, go, introDone, playing, info]);

  const watch = () => {
    play("click");
    videoRef.current?.pause();
    if (slide.kind === "tribute") openTrailer();
    else openPost(slide.post.id);
  };

  const view =
    slide.kind === "tribute"
      ? {
          kicker: "Tribute",
          title: "The Owen Slots Experience",
          description: "From legendary spins to unforgettable streams, every session has a story. A tribute made for Owen.",
        }
      : (() => {
          const date = formatPostDate(slide.post.date);
          const caption = slide.post.title ?? (data?.text ? headline(data.text, 64) : "");
          const rest = data?.text ? data.text.replace(/\s+/g, " ").slice(caption.length).trim() : "";
          return {
            kicker: slide.n === 0 ? "New clip" : "Clip",
            title: caption || `New on X · ${formatPostDate(slide.post.date, false)}`,
            description: rest || `Posted by Owen on X, ${date}. Press Play to watch it right here.`,
          };
        })();

  const round = "grid size-10 place-items-center rounded-full border border-white/60 bg-black/20 text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10 sm:size-11";

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative isolate h-[clamp(36rem,90svh,58rem)] overflow-hidden md:h-[clamp(34rem,86svh,56rem)]"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
    >
      {/* Backdrop */}
      <AnimatePresence initial={false}>
        <motion.div key={slide.key} className="absolute inset-0 -z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
          {slide.kind === "tribute" ? (
            <TributeBackdrop thumbs={thumbs} />
          ) : (
            <ClipBackdrop
              data={data}
              src={previewOn && data ? previewSource(data) : null}
              muted={muted}
              videoRef={videoRef}
              onPlaying={() => setPlaying(true)}
              onEnded={() => (hover ? (setPlaying(false), setPreviewOn(false)) : go(1))}
              onFail={() => (setPlaying(false), setPreviewOn(false))}
            />
          )}
        </motion.div>
      </AnimatePresence>
      {/* Shading for legibility */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/45 to-transparent sm:from-black/85 sm:via-black/35" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-gradient-to-t from-ink via-ink/60 to-transparent" />

      <div className="relative z-10 flex h-full items-end px-[clamp(1.1rem,4vw,3.5rem)] pb-[calc(6.5rem+5svh)] sm:pb-[calc(7.5rem+7svh)]">
        <div className="w-full">
          <AnimatePresence mode="wait">
            <motion.div key={slide.key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }} className="max-w-[min(40rem,92%)]" aria-live="polite">
              {slide.kind === "tribute" && <OwenPortrait fallback={null} className="mb-4 size-16 rounded-2xl ring-2 ring-gold/80 sm:size-20 lg:hidden" />}
              <p className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.32em] text-white/85">
                <Mark /> {view.kicker}
              </p>
              <h1 className={`mt-3 line-clamp-3 font-bold leading-[1.02] tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,.55)] ${view.title.length > 28 ? "text-[clamp(2rem,4.3vw,3.7rem)]" : "text-[clamp(2.3rem,5.4vw,4.6rem)]"}`}>{view.title}</h1>
              <motion.p animate={{ opacity: playing ? 0 : 1, height: playing ? 0 : "auto", marginTop: playing ? 0 : 16 }} transition={{ duration: 0.8, delay: playing ? 2.5 : 0 }} className="line-clamp-3 max-w-xl overflow-hidden text-sm leading-relaxed text-white/90 drop-shadow sm:text-base lg:text-lg">
                {view.description}
              </motion.p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center gap-3">
            <button onClick={watch} className="inline-flex items-center gap-2.5 rounded-md bg-white px-5 py-2.5 text-base font-semibold text-black transition hover:bg-white/80 sm:px-7 sm:py-3 sm:text-lg">
              <Play className="size-5 fill-current sm:size-6" /> Play
            </button>
            <button onClick={() => (play("click"), setInfo(slide.kind === "tribute" ? { kind: "tribute" } : { kind: "post", id: slide.post.id }))} className="inline-flex items-center gap-2.5 rounded-md bg-white/25 px-5 py-2.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/15 sm:px-7 sm:py-3 sm:text-lg">
              <Info className="size-5 sm:size-6" /> More Info
            </button>

            <div className="-mr-[clamp(1.1rem,4vw,3.5rem)] ml-auto flex items-center gap-2.5">
              {playing && (
                <button onClick={() => (play("click"), setMuted((m) => !m))} aria-label={muted ? "Turn preview sound on" : "Mute preview"} aria-pressed={!muted} className={round}>
                  {muted ? <VolumeX className="size-[18px]" /> : <Volume2 className="size-[18px]" />}
                </button>
              )}
              <button onClick={() => (play("tick"), go(-1))} aria-label="Previous featured title" className={`${round} hidden sm:grid`}>
                <ChevronLeft className="size-5" />
              </button>
              <button onClick={() => (play("tick"), go(1))} aria-label="Next featured title" className={`${round} hidden sm:grid`}>
                <ChevronRight className="size-5" />
              </button>
              <span className="ml-1 border-l-[3px] border-white/80 bg-black/35 py-1.5 pl-3 pr-[clamp(1.1rem,4vw,3.5rem)] text-sm font-medium text-white backdrop-blur-sm sm:text-base" title="Gambling content: for adults only">
                18+
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-1.5" aria-hidden>
            {SLIDES.map((s, n) => (
              <span key={s.key} className={`h-[3px] rounded-full transition-all duration-500 ${n === i ? "w-7 bg-white" : "w-3 bg-white/30"}`} />
            ))}
          </div>
        </div>
      </div>

      <InfoModal target={info} thumbs={thumbs} onClose={() => setInfo(null)} />
    </section>
  );
}
