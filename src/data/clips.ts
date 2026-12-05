import { PALETTES, type ArtKey, type Palette } from "./art";

/**
 * ============================================================
 *  THE LEGENDARY MOMENTS ARCHIVE: one file to update
 * ============================================================
 *
 * Titles come from the publicly indexed clip archive for the channel.
 * Dates are month-level reference points from that index. They are not exact.
 *
 * To finish an entry, fill in what you can confirm:
 *   url        the clip's own page, e.g. "https://kick.com/owenslots/clips/clip_XXXX"
 *   embedUrl   a player URL that the source allows to be embedded (optional)
 *   thumbnail  an image in public/images/, e.g. "images/clips/highway.jpg" (optional)
 *   duration   e.g. "0:58"
 *   date       "YYYY-MM" or "YYYY-MM-DD"
 *
 * Leave anything you can't confirm as null. Cards then link to the public archive
 * instead of inventing a link.
 */

export type ClipCategory = "big-moments" | "close-calls" | "classic-sessions" | "funny-moments" | "the-unexpected";

export const CLIP_CATEGORIES: { id: ClipCategory; label: string; blurb: string }[] = [
  { id: "big-moments", label: "Big Moments", blurb: "The clips that made chat lose it." },
  { id: "close-calls", label: "Close Calls", blurb: "So close you could feel it." },
  { id: "classic-sessions", label: "Classic Sessions", blurb: "Archive favourites worth a rewatch." },
  { id: "funny-moments", label: "The Funny Moments", blurb: "Chaos, reactions and pure entertainment." },
  { id: "the-unexpected", label: "The Unexpected", blurb: "Nobody saw these coming." },
];

export interface Clip {
  id: string;
  title: string;
  /** "YYYY-MM" or "YYYY-MM-DD"; null if unknown */
  date: string | null;
  duration: string | null;
  url: string | null;
  embedUrl: string | null;
  thumbnail: string | null;
  categories: ClipCategory[];
  art: ArtKey;
  palette: Palette;
  /** Short curator note: describes the archive entry, never invents results. */
  note: string;
}

export const CLIPS: Clip[] = [
  {
    id: "highway-to-hell",
    title: "MAX WIN HIGHWAY TO HELL 20066X",
    date: "2025-05",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["big-moments"],
    art: "highway",
    palette: PALETTES.inferno,
    note: "The archived max-win clip that inspired the Original “Highway to Hell”.",
  },
  {
    id: "apocalypse",
    title: "Max Win on Apocalypse Super xNudge",
    date: "2025-05",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["big-moments"],
    art: "apocalypse",
    palette: PALETTES.ember,
    note: "An archived max-win moment and the spark behind “Apocalypse: The Max Win”.",
  },
  {
    id: "beheaded",
    title: "MAX WIN BEHEADED",
    date: "2025-05",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["big-moments"],
    art: "blade",
    palette: PALETTES.steel,
    note: "One of the May 2025 max-win clips in the archive.",
  },
  {
    id: "fire-portals",
    title: "2.8k Fire Portals",
    date: "2025-04",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["big-moments", "the-unexpected"],
    art: "portal",
    palette: PALETTES.violet,
    note: "The archived clip behind the Original “Fire Portals”.",
  },
  {
    id: "pray-for-three",
    title: "Max Win Pray for Three",
    date: null,
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["big-moments", "the-unexpected"],
    art: "three",
    palette: PALETTES.royal,
    note: "The archived max-win clip that inspired “Pray for Three”.",
  },
  {
    id: "midas",
    title: "Midas 2.2k",
    date: "2025-04",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["classic-sessions"],
    art: "midas",
    palette: PALETTES.gold,
    note: "The archived clip behind the Original “Midas Touch”.",
  },
  {
    id: "owen-hits-big-again",
    title: "Owen Hits Big Again",
    date: "2025-03",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["big-moments", "classic-sessions"],
    art: "jackpot",
    palette: PALETTES.gold,
    note: "One of the earliest entries in the indexed archive.",
  },
  {
    id: "almost-max",
    title: "Almost Max",
    date: "2025-08",
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["close-calls"],
    art: "gauge",
    palette: PALETTES.emerald,
    note: "The title says it all.",
  },
  {
    id: "hot-fiesta",
    title: "Crazy Win on Hot Fiesta",
    date: null,
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["funny-moments", "the-unexpected"],
    art: "fiesta",
    palette: PALETTES.dusk,
    note: "Filed under “crazy” by the archive itself.",
  },
  {
    id: "owen-hits-big",
    title: "Owen Hits Big",
    date: null,
    duration: null,
    url: null,
    embedUrl: null,
    thumbnail: null,
    categories: ["classic-sessions", "funny-moments"],
    art: "spotlight",
    palette: PALETTES.midnight,
    note: "The original “Owen Hits Big”, before there was an “Again”.",
  },
];

export const clipById = (id: string) => CLIPS.find((c) => c.id === id);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2025-05" becomes "May 2025"; "2025-05-14" becomes "14 May 2025"; null becomes "Date not yet added". */
export function formatClipDate(date: string | null): string {
  if (!date) return "Date not yet added";
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m) return date;
  return d ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${y}`;
}
