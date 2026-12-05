import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Clock, ExternalLink, Play } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { Disclaimer, Modal, SectionHeading } from "./ui";
import { CLIP_CATEGORIES, CLIPS, clipById, formatClipDate, type Clip, type ClipCategory } from "../data/clips";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { asset, OWEN } from "../config";

function Thumb({ clip, className = "" }: { clip: Clip; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (clip.thumbnail && !failed)
    return <img src={clip.thumbnail.startsWith("http") ? clip.thumbnail : asset(clip.thumbnail)} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />;
  return <PosterArt art={clip.art} palette={clip.palette} variant="landscape" className={className} />;
}

function ClipCard({ clip, featured, index }: { clip: Clip; featured?: boolean; index: number }) {
  const { openClip } = useApp();
  const { play } = useSound();
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ duration: 0.45, delay: index * 0.04 }}
      className={`group relative overflow-hidden rounded-2xl bg-ink-2 gold-frame ${featured ? "sm:col-span-2 sm:row-span-2" : ""}`}
    >
      <button onClick={() => (play("click"), openClip(clip.id))} className="block w-full text-left" aria-label={`Play ${clip.title}`}>
        <div className={`relative overflow-hidden ${featured ? "aspect-video sm:aspect-auto sm:h-[22rem] lg:h-[26rem]" : "aspect-video"}`}>
          <Thumb clip={clip} className="transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
          <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold-bright/60 bg-black/50 text-gold-bright backdrop-blur transition duration-300 group-hover:scale-110 group-hover:bg-gold group-hover:text-black sm:size-16">
            <Play className="ml-1 size-6 fill-current" />
          </span>
          {clip.duration && <span className="absolute bottom-3 right-3 rounded bg-black/75 px-1.5 py-0.5 text-xs tabular-nums">{clip.duration}</span>}
          {featured && <span className="absolute left-4 top-4 rounded-full bg-ruby px-3 py-1 font-display text-[0.6rem] font-bold tracking-[0.2em]">FEATURED MOMENT</span>}
        </div>
        <div className="p-4 sm:p-5">
          <h3 className={`font-display font-bold leading-snug tracking-wide text-white ${featured ? "text-xl sm:text-2xl" : "text-base"}`}>{clip.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" /> {formatClipDate(clip.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" /> {clip.duration ?? "Duration not yet added"}
            </span>
          </div>
          {featured && <p className="mt-3 text-sm text-white/60">{clip.note}</p>}
        </div>
      </button>
      <a href={clip.url ?? OWEN.links.clipArchive} target="_blank" rel="noopener noreferrer" className="mx-4 mb-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold hover:text-gold-bright sm:mx-5">
        {clip.url ? "Source clip" : "Find in public archive"} <ExternalLink className="size-3" />
      </a>
    </motion.article>
  );
}

export default function VideoArchive() {
  const [cat, setCat] = useState<ClipCategory | "all">("all");
  const { play } = useSound();
  const clips = useMemo(() => (cat === "all" ? CLIPS : CLIPS.filter((c) => c.categories.includes(cat))), [cat]);
  const blurb = cat === "all" ? "Every archived moment, in one place." : CLIP_CATEGORIES.find((c) => c.id === cat)?.blurb;

  return (
    <section id="archives" className="section overflow-hidden" aria-labelledby="archives-title">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_40%_at_50%_0%,rgba(212,175,55,.12),transparent)]" />
      <div className="container-x">
        <SectionHeading id="archives-title" kicker="The Legendary Moments Archive" title={<>Real moments. <span className="text-gold">Real archive.</span></>} sub="Clip titles from the channel's publicly indexed archive. Every card links back to the source." />

        <div role="tablist" aria-label="Clip categories" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ id: "all" as const, label: "All Moments" }, ...CLIP_CATEGORIES].map((c) => {
            const count = c.id === "all" ? CLIPS.length : CLIPS.filter((x) => x.categories.includes(c.id)).length;
            const on = cat === c.id;
            return (
              <button key={c.id} role="tab" aria-selected={on} onClick={() => (play("tick"), setCat(c.id))} className={`shrink-0 rounded-full border px-4 py-2.5 font-display text-[0.7rem] font-semibold tracking-[0.18em] transition ${on ? "border-gold bg-gold text-black" : "border-white/15 text-white/70 hover:border-gold/60 hover:text-white"}`}>
                {c.label.toUpperCase()} <span className={on ? "text-black/60" : "text-white/40"}>{count}</span>
              </button>
            );
          })}
        </div>
        <p className="mb-8 text-sm text-white/50">{blurb}</p>

        <motion.div layout className="grid grid-flow-dense gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {clips.map((c, i) => (
              <ClipCard key={c.id} clip={c} index={i} featured={i === 0 && cat === "all"} />
            ))}
          </AnimatePresence>
        </motion.div>

        <Disclaimer className="mt-10 max-w-3xl">
          Dates are month-level reference points from publicly indexed archives, not exact timestamps. Clips without their own link yet point to the public clip index. To add exact links, dates, durations or thumbnails, edit <code className="text-gold/80">src/data/clips.ts</code>.
        </Disclaimer>
      </div>
    </section>
  );
}

export function ClipModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const clip = id ? clipById(id) : undefined;
  return (
    <Modal open={!!clip} onClose={onClose} label={clip?.title ?? "Clip"} wide>
      {clip && (
        <div>
          <div className="relative aspect-video bg-black">
            {clip.embedUrl ? (
              <iframe src={clip.embedUrl} title={clip.title} className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
            ) : (
              <>
                <Thumb clip={clip} />
                <div className="absolute inset-0 grid place-items-center bg-black/55 p-6 text-center backdrop-blur-[2px]">
                  <div className="max-w-md">
                    <p className="kicker">This moment lives on its original platform</p>
                    <p className="mt-3 text-sm text-white/75">Watch it at the source so the credit (and the views) go where they belong.</p>
                    <a href={clip.url ?? OWEN.links.clipArchive} target="_blank" rel="noopener noreferrer" className="btn-gold mt-5" data-autofocus>
                      <Play className="size-4 fill-current" /> {clip.url ? "Watch the original clip" : "Open the public clip archive"}
                    </a>
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="p-5 sm:p-8">
            <p className="kicker">From the archive</p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-wide sm:text-3xl">{clip.title}</h3>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/55">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4" /> {formatClipDate(clip.date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" /> {clip.duration ?? "Duration not yet added"}
              </span>
            </div>
            <p className="mt-4 text-white/70">{clip.note}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {clip.categories.map((c) => (
                <span key={c} className="rounded-full border border-gold/30 px-3 py-1 text-xs text-gold-bright">
                  {CLIP_CATEGORIES.find((x) => x.id === c)?.label}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <a href={clip.url ?? OWEN.links.clipArchive} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-gold-bright hover:underline">
                {clip.url ? "Source link" : "Public clip archive"} <ExternalLink className="size-3.5" />
              </a>
              <a href={OWEN.links.kick} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-white/60 hover:text-white">
                Kick channel <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
