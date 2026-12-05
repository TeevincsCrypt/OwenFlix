import { PALETTES, type ArtKey, type Palette } from "./art";

/**
 * The OwenSlots Originals: personalised tribute "productions".
 * These are not real films. Where one is inspired by an archived clip,
 * `clipId` points to it in clips.ts so the card can link to the original.
 */
export interface Movie {
  id: string;
  title: string;
  genres: string[];
  description: string;
  logline: string;
  art: ArtKey;
  palette: Palette;
  clipId?: string;
  badge?: string;
  /** Optional poster image in public/images (one you have permission to use). Falls back to the drawn artwork. */
  poster?: string;
  /** Optional wide image for the featured carousel, e.g. "images/backdrop-slot-king.jpg". Falls back to the drawn artwork. */
  backdrop?: string;
}

export const MOVIES: Movie[] = [
  {
    id: "the-slot-king",
    title: "The Slot King",
    genres: ["Documentary", "Entertainment"],
    description: "Step into the world of OwenSlots, where every stream brings another story.",
    logline: "A cinematic portrait of a streamer surrounded by golden lights.",
    art: "spotlight",
    palette: PALETTES.gold,
    badge: "Flagship",
  },
  {
    id: "the-bonus-hunt",
    title: "The Bonus Hunt",
    genres: ["Adventure", "Drama"],
    description: "Every bonus has a story. Every hunt has a moment worth remembering.",
    logline: "Behind the vault door, the symbols are already glowing.",
    art: "vault",
    palette: PALETTES.steel,
  },
  {
    id: "max-win-chronicles",
    title: "Max Win: The Chronicles",
    genres: ["Action", "Documentary"],
    description: "From close calls to memorable moments, the archives tell the story.",
    logline: "The lights come up and the archive starts to talk.",
    art: "jackpot",
    palette: PALETTES.gold,
    badge: "Series",
  },
  {
    id: "highway-to-hell",
    title: "Highway to Hell",
    genres: ["Action", "Thriller"],
    description: "One of the memorable moments from the OwenSlots archives.",
    logline: "A burning road, casino lights and no brakes.",
    art: "highway",
    palette: PALETTES.inferno,
    clipId: "highway-to-hell",
    badge: "Based on an archived clip",
  },
  {
    id: "apocalypse",
    title: "Apocalypse: The Max Win",
    genres: ["Action", "Sci-Fi"],
    description: "When the reels deliver a moment worth remembering.",
    logline: "The world ends in gold.",
    art: "apocalypse",
    palette: PALETTES.ember,
    clipId: "apocalypse",
    badge: "Based on an archived clip",
  },
  {
    id: "fire-portals",
    title: "Fire Portals",
    genres: ["Fantasy", "Adventure"],
    description: "Some moments deserve their own cinematic universe.",
    logline: "Step through. Something golden is on the other side.",
    art: "portal",
    palette: PALETTES.violet,
    clipId: "fire-portals",
    badge: "Based on an archived clip",
  },
  {
    id: "midas-touch",
    title: "Midas Touch",
    genres: ["Fantasy", "Comedy"],
    description: "Everything turns golden in this episode.",
    logline: "Careful what you touch.",
    art: "midas",
    palette: PALETTES.gold,
    clipId: "midas",
    badge: "Based on an archived clip",
  },
  {
    id: "pray-for-three",
    title: "Pray for Three",
    genres: ["Drama", "Entertainment"],
    description: "Sometimes the best moments are the ones nobody sees coming.",
    logline: "Three lights. One wish.",
    art: "three",
    palette: PALETTES.royal,
    clipId: "pray-for-three",
    badge: "Based on an archived clip",
  },
  {
    id: "the-community",
    title: "The Community",
    genres: ["Documentary"],
    description: "Behind every great stream is a community that makes it special.",
    logline: "Every message on screen is someone who showed up.",
    art: "community",
    palette: PALETTES.emerald,
  },
  {
    id: "the-next-session",
    title: "The Next Session",
    genres: ["Coming-of-age", "Inspiration"],
    description: "Another stream. Another chapter. The story continues.",
    logline: "Sunrise over the city, and the next stream is already calling.",
    art: "sunrise",
    palette: PALETTES.dusk,
    badge: "New Season",
  },
];

/** "Coming soon": good wishes dressed as fictional upcoming productions. */
export const COMING_SOON: { id: string; title: string; wish: string; art: ArtKey; palette: Palette; when: string }[] = [
  { id: "next-level", title: "The Next Level", wish: "A year of levelling up, on stream and off.", art: "stairs", palette: PALETTES.gold, when: "This year" },
  { id: "bigger-adventures", title: "Bigger Adventures", wish: "New places, new people, new stories worth telling.", art: "mountains", palette: PALETTES.royal, when: "Soon" },
  { id: "new-memories", title: "New Memories", wish: "More of the moments you'll still be talking about years from now.", art: "polaroids", palette: PALETTES.rose, when: "Every day" },
  { id: "more-sessions", title: "More Legendary Sessions", wish: "Streams that chat clips, rewatches and quotes for weeks.", art: "reels", palette: PALETTES.emerald, when: "Next stream" },
  { id: "next-chapter", title: "The Next Chapter", wish: "A fresh page, written however you want it.", art: "book", palette: PALETTES.violet, when: "Starting today" },
  { id: "best-yet", title: "The Best Is Yet To Come", wish: "Everything so far was just the trailer.", art: "horizon", palette: PALETTES.midnight, when: "Always" },
];
