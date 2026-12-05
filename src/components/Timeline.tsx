import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ChevronDown, ExternalLink, Play } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { Disclaimer, SectionHeading } from "./ui";
import { TIMELINE, type TimelineEntry } from "../data/timeline";
import { clipById } from "../data/clips";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";

function Entry({ e, i }: { e: TimelineEntry; i: number }) {
  const [open, setOpen] = useState(false);
  const { openClip } = useApp();
  const { play } = useSound();
  const right = i % 2 === 1;

  return (
    <li className="relative grid grid-cols-[2.5rem_1fr] gap-4 md:grid-cols-[1fr_4rem_1fr] md:gap-0">
      {/* marker */}
      <div className="relative flex justify-center md:col-start-2 md:row-start-1">
        <motion.span initial={{ scale: 0, rotate: 45 }} whileInView={{ scale: 1, rotate: 45 }} viewport={{ once: true, margin: "-120px" }} transition={{ type: "spring", stiffness: 220, damping: 14 }} className="mt-6 block size-4 bg-gradient-to-br from-gold-bright to-gold-deep shadow-[0_0_20px_rgba(242,194,122,.8)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, x: right ? 40 : -40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
        className={`pb-12 md:row-start-1 ${right ? "md:col-start-3 md:pl-6" : "md:col-start-1 md:pr-6"}`}
      >
        <p className={`font-display text-sm font-bold tracking-[0.3em] text-gold ${right ? "" : "md:text-right"}`}>{e.date.toUpperCase()}</p>
        <div className="glass mt-3 overflow-hidden rounded-2xl">
          <div className="relative aspect-[21/9] overflow-hidden">
            <PosterArt art={e.art} palette={e.palette} variant="landscape" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
            <h3 className="absolute bottom-3 left-4 right-4 font-display text-xl font-bold tracking-wide sm:text-2xl">{e.title}</h3>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-white/75">{e.summary}</p>
            <button onClick={() => (play("tick"), setOpen((o) => !o))} aria-expanded={open} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-bright">
              {open ? "Show less" : "Read more"} <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="pt-3 text-sm leading-relaxed text-white/60">{e.details}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {e.clipIds.map((id) => {
                      const c = clipById(id);
                      return (
                        c && (
                          <button key={id} onClick={() => openClip(id)} className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/5 px-3 py-1.5 text-xs text-white/85 transition hover:border-gold hover:bg-gold/15">
                            <Play className="size-3 fill-current text-gold" /> {c.title}
                          </button>
                        )
                      );
                    })}
                    {e.link && (
                      <a href={e.link.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-casino/40 px-3 py-1.5 text-xs text-casino transition hover:bg-casino/10">
                        {e.link.label} <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </li>
  );
}

export default function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <section id="history" className="section" aria-labelledby="history-title">
      <div className="container-x">
        <SectionHeading id="history-title" align="center" kicker="The stream history" title={<span className="font-serif italic">&ldquo;Previously on <span className="text-gold not-italic font-display">OwenSlots</span>&hellip;&rdquo;</span>} sub="A documentary-style look back at reference points from the public archive." />

        <div className="relative mx-auto max-w-5xl">
          <div className="absolute bottom-0 left-[1.25rem] top-0 w-px bg-white/10 md:left-1/2" aria-hidden />
          <motion.div style={{ scaleY }} className="absolute bottom-0 left-[1.25rem] top-0 w-px origin-top bg-gradient-to-b from-gold-bright via-gold to-gold-deep shadow-[0_0_12px_rgba(242,194,122,.7)] md:left-1/2" aria-hidden />
          <ol ref={ref} className="relative">
            {TIMELINE.map((e, i) => (
              <Entry key={e.id} e={e} i={i} />
            ))}
          </ol>
          <div className="relative flex justify-start pl-1 md:justify-center md:pl-0">
            <span className="font-display text-xs tracking-[0.4em] text-white/40">TO BE CONTINUED…</span>
          </div>
        </div>

        <Disclaimer className="mx-auto mt-10 max-w-2xl text-center">These dates are reference points from publicly indexed archives. They are not a complete history or biography. Edit them in <code className="text-gold/80">src/data/timeline.ts</code>.</Disclaimer>
      </div>
    </section>
  );
}
