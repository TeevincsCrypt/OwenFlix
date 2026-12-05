import { motion } from "framer-motion";
import { PosterArt } from "./PosterArt";
import { OwenPortrait } from "./ui";
import { PALETTES } from "../data/art";

/** A tilted wall of stills from Owen's clips. Falls back to drawn artwork until they load. */
export default function TributeBackdrop({ thumbs, portrait = true }: { thumbs: string[]; portrait?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {thumbs.length >= 3 ? (
        <motion.div
          className="absolute left-1/2 top-1/2 grid w-[170%] grid-cols-4 gap-2 sm:w-[135%] sm:grid-cols-6"
          initial={{ x: "-50%", y: "-50%", rotate: -11 }}
          animate={{ x: ["-50%", "-53%"], y: "-50%", rotate: -11 }}
          transition={{ duration: 30, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
        >
          {Array.from({ length: 36 }, (_, k) => (
            <img key={k} src={thumbs[k % thumbs.length]} alt="" referrerPolicy="no-referrer" className="aspect-video w-full rounded-md object-cover brightness-[.55] saturate-[.85]" />
          ))}
        </motion.div>
      ) : (
        <>
          <PosterArt art="spotlight" palette={PALETTES.gold} variant="wide" bare className="absolute inset-0 hidden sm:block" />
          <PosterArt art="spotlight" palette={PALETTES.gold} variant="square" bare className="absolute inset-0 sm:hidden" />
        </>
      )}
      {portrait && (
        <div className="absolute right-[clamp(2.5rem,9vw,10rem)] top-[44%] hidden -translate-y-1/2 lg:block">
          <div className="absolute -inset-12 -z-10 rounded-full bg-black/60 blur-3xl" />
          <OwenPortrait fallback={null} className="size-[clamp(13rem,19vw,18rem)] rotate-[2.5deg] rounded-[1.75rem] shadow-[0_30px_80px_-20px_rgba(0,0,0,.95)] ring-2 ring-gold/80" />
        </div>
      )}
    </div>
  );
}

