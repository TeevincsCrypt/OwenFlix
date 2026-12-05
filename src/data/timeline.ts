import type { ArtKey } from "./art";
import { PALETTES, type Palette } from "./art";

/**
 * "PREVIOUSLY ON OWENSLOTS…"
 * Reference points from publicly indexed archives. This is not a complete
 * biography. Add, remove or reword entries freely.
 */
export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  summary: string;
  details: string;
  clipIds: string[];
  link?: { label: string; href: string };
  art: ArtKey;
  palette: Palette;
}

export const TIMELINE: TimelineEntry[] = [
  {
    id: "2025-03",
    date: "March 2025",
    title: "The Archive Opens",
    summary: "Archived clips, including “Owen Hits Big Again”, start filling the highlight reel.",
    details: "The earliest month in the indexed clip archive. Along with “Owen Hits Big Again”, it holds other streaming highlights that set the tone for the rest of the year.",
    clipIds: ["owen-hits-big-again"],
    art: "jackpot",
    palette: PALETTES.gold,
  },
  {
    id: "2025-04",
    date: "April 2025",
    title: "Portals & Gold",
    summary: "“2.8k Fire Portals” and “Midas 2.2k” join the archive.",
    details: "Two clips from this month later inspired a pair of Originals, “Fire Portals” and “Midas Touch”.",
    clipIds: ["fire-portals", "midas"],
    art: "portal",
    palette: PALETTES.violet,
  },
  {
    id: "2025-05",
    date: "May 2025",
    title: "The Max-Win Month",
    summary: "“MAX WIN BEHEADED”, “Apocalypse Super xNudge” and “Highway to Hell”.",
    details: "Three of the archive's max-win titles are indexed in this month, which makes it one of the busiest chapters in the clip history.",
    clipIds: ["beheaded", "apocalypse", "highway-to-hell"],
    art: "highway",
    palette: PALETTES.inferno,
  },
  {
    id: "2025-08",
    date: "August 2025",
    title: "So Close",
    summary: "“Almost Max” enters the archive.",
    details: "Not every great clip ends at the top. Sometimes “almost” is the whole story.",
    clipIds: ["almost-max"],
    art: "gauge",
    palette: PALETTES.emerald,
  },
  {
    id: "2026-11",
    date: "November 2026",
    title: "Slots With Owen",
    summary: "Repeated “SLOTS WITH OWEN” broadcasts, leaderboard promotions and giveaway streams.",
    details: "Publicly indexed stream history for this month shows repeated “SLOTS WITH OWEN” broadcasts, with stream titles mentioning $3,000 leaderboard promotions and $500 giveaway streams.",
    clipIds: [],
    link: { label: "Visit the Kick channel", href: "https://kick.com/owenslots" },
    art: "community",
    palette: PALETTES.emerald,
  },
];
