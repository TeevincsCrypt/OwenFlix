import { useState } from "react";
import { motion } from "framer-motion";
import { SectionHeading } from "./ui";
import { PHOTOS } from "../data/photos";
import { asset } from "../config";

function Photo({ src, caption, i }: { src: string; caption?: string; i: number }) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  if (state === "error") return null;
  return (
    <motion.figure initial={{ opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ rotate: 0, scale: 1.03 }} className="mb-5 break-inside-avoid rounded-xl bg-[#f4ecd8] p-2.5 pb-3 shadow-2xl">
      <div className="relative min-h-40 overflow-hidden rounded-md bg-ink-3">
        {state === "loading" && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-ink-3 to-black" />}
        <img src={src.startsWith("http") ? src : asset(src)} alt={caption ?? "Photo"} loading="lazy" decoding="async" onLoad={() => setState("ok")} onError={() => setState("error")} className="w-full" />
      </div>
      {caption && <figcaption className="mt-2 text-center font-serif text-sm italic text-black/75">{caption}</figcaption>}
    </motion.figure>
  );
}

/** Appears only once photos are listed in src/data/photos.ts. */
export default function PhotoWall() {
  if (PHOTOS.length === 0) return null;
  return (
    <section id="photos" className="section" aria-labelledby="photos-title">
      <div className="container-x">
        <SectionHeading id="photos-title" kicker="The Birthday Photo Wall" title={<>Snapshots of a <span className="text-gold">legend</span></>} />
        <div className="columns-2 gap-5 md:columns-3 lg:columns-4">
          {PHOTOS.map((p, i) => (
            <Photo key={p.src} {...p} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
