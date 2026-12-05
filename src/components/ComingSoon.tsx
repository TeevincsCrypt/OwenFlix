import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, BellRing, Ticket } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { Disclaimer, Modal, SectionHeading } from "./ui";
import { COMING_SOON } from "../data/movies";
import { MESSAGES } from "../config";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { fireworks, goldBurst } from "../lib/celebrate";
import { store } from "../lib/storage";

function GoldenTicket() {
  const { foundTicket, setFoundTicket } = useApp();
  const [open, setOpen] = useState(false);
  const { play } = useSound();
  const find = () => {
    setOpen(true);
    setFoundTicket(true);
    play("jackpot");
    void goldBurst();
    fireworks(2500);
  };
  return (
    <>
      <button onClick={find} aria-label="A golden ticket" title="Hmm, what's this?" className={`group absolute -bottom-3 right-6 z-10 rotate-[-12deg] transition duration-500 hover:rotate-0 hover:scale-125 sm:right-16 ${foundTicket ? "opacity-70" : "opacity-30 hover:opacity-100"}`}>
        <span className="flex items-center gap-1.5 rounded-md border border-gold-bright/60 bg-gradient-to-r from-gold-deep via-gold-bright to-gold px-2.5 py-1 font-display text-[0.55rem] font-black tracking-[0.25em] text-black shadow-[0_0_20px_rgba(245,215,110,.5)]">
          <Ticket className="size-3.5" /> ADMIT ONE
        </span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} label="Golden ticket">
        <div className="relative overflow-hidden p-8 text-center sm:p-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,215,110,.3),transparent_60%)]" />
          <div className="relative">
            <div className="mx-auto w-fit rotate-[-4deg] rounded-xl border-2 border-dashed border-black/40 bg-gradient-to-r from-gold-deep via-gold-bright to-gold px-8 py-5 shadow-[0_20px_60px_-10px_rgba(245,215,110,.7)]">
              <p className="font-display text-[0.6rem] font-bold tracking-[0.5em] text-black/70">OWENSLOTS ORIGINALS</p>
              <p className="font-display text-3xl font-black tracking-[0.15em] text-black">GOLDEN TICKET</p>
              <p className="font-display text-[0.6rem] font-bold tracking-[0.5em] text-black/70">ADMIT ONE · FOREVER</p>
            </div>
            <h3 className="mt-8 font-display text-2xl font-bold text-gold">{MESSAGES.goldenTicket.title}</h3>
            <p className="mx-auto mt-4 max-w-md font-serif text-lg leading-relaxed text-white/80">{MESSAGES.goldenTicket.body}</p>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default function ComingSoon() {
  const [reminders, setReminders] = useState<string[]>(() => store.get("reminders", []));
  const { play } = useSound();
  const toggle = (id: string) => {
    play("click");
    setReminders((r) => {
      const next = r.includes(id) ? r.filter((x) => x !== id) : [...r, id];
      store.set("reminders", next);
      return next;
    });
  };

  return (
    <section id="coming-soon" className="section relative" aria-labelledby="soon-title">
      <div className="container-x">
        <SectionHeading id="soon-title" kicker="Coming soon" title={<>The <span className="text-gold">Next Chapter</span></>} sub="Fictional upcoming productions. Really, they're birthday wishes." />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
          {COMING_SOON.map((c, i) => {
            const on = reminders.includes(c.id);
            return (
              <motion.article key={c.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: (i % 3) * 0.1, duration: 0.7 }} className="group relative overflow-hidden rounded-2xl bg-ink-2 gold-frame">
                <div className="relative aspect-[2/3] overflow-hidden sm:aspect-[4/5]">
                  <PosterArt art={c.art} palette={c.palette} variant="portrait" className="transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <span className="absolute left-3 top-3 rounded bg-ruby px-2 py-0.5 font-display text-[0.55rem] font-bold tracking-[0.25em]">COMING SOON</span>
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="font-display text-[0.6rem] tracking-[0.3em] text-gold-bright">{c.when.toUpperCase()}</p>
                    <h3 className="mt-1 font-display text-lg font-bold leading-tight tracking-wide sm:text-2xl">{c.title}</h3>
                    <p className="mt-2 hidden text-sm text-white/65 sm:block">{c.wish}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 p-3 sm:p-4">
                  <p className="text-xs text-white/55 sm:hidden">{c.wish}</p>
                  <button onClick={() => toggle(c.id)} aria-pressed={on} className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${on ? "border-gold bg-gold/15 text-gold-bright" : "border-white/20 text-white/70 hover:border-gold/60"}`}>
                    {on ? <BellRing className="size-3.5" /> : <Bell className="size-3.5" />} <span className="hidden sm:inline">{on ? "Wished" : "Make a wish"}</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
        <Disclaimer className="mt-8">Birthday wishes presented as fictional productions. They are not predictions or promises.</Disclaimer>
      </div>
      <GoldenTicket />
    </section>
  );
}
