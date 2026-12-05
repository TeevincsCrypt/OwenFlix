import { ExternalLink, PartyPopper } from "lucide-react";
import { motion } from "framer-motion";
import { Logo, Particles } from "./ui";
import { MESSAGES, OWEN } from "../config";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { Link, PAGES } from "../lib/router";

export default function Footer({ cta = false }: { cta?: boolean }) {
  const { openFinale } = useApp();
  const { play } = useSound();
  return (
    <>
      {/* Grand finale call-to-action (home page) */}
      {cta && (
      <section id="finale" className="section relative overflow-hidden text-center" aria-labelledby="finale-title">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_60%,rgba(217,161,78,.2),transparent_70%)]" />
        <Particles density={60} />
        <div className="container-x relative">
          <p className="kicker">The Grand Finale</p>
          <h2 id="finale-title" className="mt-4 font-display text-4xl font-black tracking-wide sm:text-6xl">
            Ready for <span className="text-gold">the last scene?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-white/60">Turn the sound up. The lights are about to go down.</p>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={() => (play("click"), openFinale())} className="btn-gold animate-pulse-gold mt-10 px-10 py-5 text-sm sm:text-base">
            <PartyPopper className="size-5" /> Begin the grand finale
          </motion.button>
        </div>
      </section>
      )}

      <footer className="border-t border-gold/10 bg-black">
        <div className="container-x grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm font-serif italic text-white/60">&ldquo;{MESSAGES.tagline}&rdquo;</p>
            <p className="mt-2 text-sm text-white/40">Also streaming as OWENFLIX.</p>
          </div>
          <nav aria-label="Pages">
            <p className="kicker !text-[0.62rem]">Pages</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {PAGES.map((p) => (
                <li key={p.path}>
                  <Link to={p.path} className="text-white/70 transition hover:text-gold-bright">
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="kicker !text-[0.62rem]">The real thing</p>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                ["Kick", OWEN.links.kick],
                ["X", OWEN.links.x],
                ["Public clip archive", OWEN.links.clipArchive],
              ].map(([label, href]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-white/70 transition hover:text-gold-bright">
                    {label} <ExternalLink className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-3 text-xs leading-relaxed text-white/40">
            <p>
              <span className="text-white/60">Not a gambling site.</span> No deposits, wagers or real-money prizes. Everything here is a fan tribute.
            </p>
            <p>A fan-made tribute. Not affiliated with Kick, X, or any casino or game provider. Game names that appear in clip titles belong to their owners.</p>
            <p>
              If gambling stops being fun, free confidential help is available at{" "}
              <a href="https://www.begambleaware.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-gold-bright">
                BeGambleAware.org
              </a>
              .
            </p>
          </div>
        </div>
        <div className="border-t border-white/5 py-6 text-center font-display text-[0.6rem] tracking-[0.4em] text-white/30">MADE WITH LOVE FOR OWEN</div>
      </footer>
    </>
  );
}
