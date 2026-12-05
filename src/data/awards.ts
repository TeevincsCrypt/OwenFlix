/** The Annual OwenSlots Awards. Citations are ours, not quotes from Owen. */
export type TrophyTopper = "crown" | "star" | "flame" | "gem" | "heart" | "bolt" | "mic" | "laurel";

export interface Award {
  id: string;
  title: string;
  citation: string;
  topper: TrophyTopper;
}

export const AWARDS: Award[] = [
  { id: "main-character", title: "The Main Character Award", citation: "For walking into every stream like the opening scene of a blockbuster.", topper: "star" },
  { id: "stream-king", title: "The Stream King Award", citation: "For countless sessions, late nights and “just one more”.", topper: "crown" },
  { id: "legendary-moment", title: "The Legendary Moment Award", citation: "For an archive full of clips that still get rewatched.", topper: "flame" },
  { id: "bonus-hunt", title: "The Bonus Hunt Specialist Award", citation: "For turning every hunt into a story worth following.", topper: "gem" },
  { id: "community-favourite", title: "The Community Favourite Award", citation: "Voted unanimously by every OWENNNNN in the chat.", topper: "heart" },
  { id: "golden-energy", title: "The Golden Energy Award", citation: "For bringing the energy, every single stream.", topper: "bolt" },
  { id: "never-dull", title: "The Never-A-Dull-Moment Award", citation: "For proving that anything can happen, and usually does.", topper: "mic" },
];

export const FINAL_AWARD: Award = {
  id: "legend-of-the-year",
  title: "The Legend of the Year",
  citation: "For everything above, and everything still to come.",
  topper: "laurel",
};
