import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clapperboard, Film, LayoutGrid, Search as SearchIcon, X } from "lucide-react";
import { Modal } from "./ui";
import { PosterArt } from "./PosterArt";
import { MOVIES } from "../data/movies";
import { CLIPS, formatClipDate } from "../data/clips";
import { goTo, useApp } from "../lib/app";

const SECTIONS = [
  { id: "latest", title: "Latest Clips", text: "Owen's newest videos from X" },
  { id: "community", title: "Giveaways & Milestones", text: "Giveaways, leaderboards and milestones" },
  { id: "originals", title: "OwenSlots Originals", text: "Ten tribute productions" },
  { id: "archives", title: "Legendary Moments", text: "The clip archive" },
  { id: "history", title: "Previously on OwenSlots", text: "The timeline" },
  { id: "bonus-hunts", title: "The Bonus Hunt Room", text: "Cards and the hunt journey" },
  { id: "slot", title: "The Golden Machine", text: "Every spin wins" },
  { id: "chat", title: "Chat replay & Message Wall", text: "Leave a message for Owen" },
  { id: "hall-of-fame", title: "Hall of Fame", text: "Leaderboard and the awards" },
  { id: "vip", title: "VIP Lounge", text: "The VIP card and Fortune Machine" },
  { id: "vault", title: "The Gift Vault", text: "Open the vault" },
  { id: "coming-soon", title: "Coming Soon", text: "The next chapter" },
];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, "");

export default function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const { openMovie, openClip } = useApp();

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const r = useMemo(() => {
    const t = norm(q.trim());
    const has = (...xs: string[]) => !t || xs.some((x) => norm(x).includes(t));
    return {
      movies: MOVIES.filter((m) => has(m.title, m.genres.join(" "), m.description)),
      clips: CLIPS.filter((c) => has(c.title, c.note ?? "")),
      sections: SECTIONS.filter((s) => has(s.title, s.text)),
    };
  }, [q]);

  const none = !r.movies.length && !r.clips.length && !r.sections.length;
  const pick = (fn: () => void) => {
    onClose();
    window.setTimeout(fn, 60);
  };

  return (
    <Modal open={open} onClose={onClose} label="Search" wide>
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/10 bg-ink-2/95 px-5 py-4 backdrop-blur sm:px-6">
        <SearchIcon className="size-5 shrink-0 text-gold" />
        <input
          data-autofocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search Originals, clips and specials…"
          aria-label="Search"
          className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-white/35"
        />
        <button onClick={onClose} aria-label="Close search" className="grid size-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-7 p-5 sm:p-6">
        {none && <p className="py-10 text-center text-white/50">Nothing matches &ldquo;{q}&rdquo;. Try &ldquo;max&rdquo;, &ldquo;vault&rdquo; or &ldquo;portal&rdquo;.</p>}

        {!!r.movies.length && (
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              <Film className="size-3.5" /> Originals
            </p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {r.movies.map((m) => (
                <button key={m.id} onClick={() => pick(() => openMovie(m.id))} className="group text-left">
                  <div className="aspect-[4/5] overflow-hidden rounded-xl ring-1 ring-white/10 transition group-hover:ring-gold">
                    <PosterArt art={m.art} palette={m.palette} className="transition duration-500 group-hover:scale-105" />
                  </div>
                  <p className="mt-2 truncate text-sm text-white/85">{m.title}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {!!r.clips.length && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              <Clapperboard className="size-3.5" /> Clips
            </p>
            <ul className="divide-y divide-white/5">
              {r.clips.map((c) => (
                <li key={c.id}>
                  <button onClick={() => pick(() => openClip(c.id))} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition hover:bg-white/5">
                    <span className="min-w-0 flex-1 truncate text-sm text-white/90">{c.title}</span>
                    <span className="shrink-0 text-xs text-white/40">{formatClipDate(c.date)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!!r.sections.length && (
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              <LayoutGrid className="size-3.5" /> On this page
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {r.sections.map((s) => (
                <button key={s.id} onClick={() => pick(() => goTo(s.id))} className="group flex items-center gap-3 rounded-xl border border-white/[0.07] px-4 py-3 text-left transition hover:border-gold/50 hover:bg-white/[0.03]">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-white">{s.title}</span>
                    <span className="block text-xs text-white/45">{s.text}</span>
                  </span>
                  <ArrowRight className="size-4 text-white/30 transition group-hover:translate-x-0.5 group-hover:text-gold" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
