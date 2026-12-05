import { PALETTES, type ArtKey, type Palette } from "./art";

/** "Coming soon": good wishes dressed as fictional upcoming productions. */
export const COMING_SOON: { id: string; title: string; wish: string; art: ArtKey; palette: Palette; when: string }[] = [
  { id: "next-level", title: "The Next Level", wish: "A year of levelling up, on stream and off.", art: "stairs", palette: PALETTES.gold, when: "This year" },
  { id: "bigger-adventures", title: "Bigger Adventures", wish: "New places, new people, new stories worth telling.", art: "mountains", palette: PALETTES.royal, when: "Soon" },
  { id: "new-memories", title: "New Memories", wish: "More of the moments you'll still be talking about years from now.", art: "polaroids", palette: PALETTES.rose, when: "Every day" },
  { id: "more-sessions", title: "More Legendary Sessions", wish: "Streams that chat clips, rewatches and quotes for weeks.", art: "reels", palette: PALETTES.emerald, when: "Next stream" },
  { id: "next-chapter", title: "The Next Chapter", wish: "A fresh page, written however you want it.", art: "book", palette: PALETTES.violet, when: "Starting today" },
  { id: "best-yet", title: "The Best Is Yet To Come", wish: "Everything so far was just the trailer.", art: "horizon", palette: PALETTES.midnight, when: "Always" },
];
