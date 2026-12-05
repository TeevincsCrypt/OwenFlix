/** Names of the original artwork motifs drawn by <PosterArt />. */
export type ArtKey =
  | "spotlight"
  | "vault"
  | "jackpot"
  | "highway"
  | "apocalypse"
  | "portal"
  | "midas"
  | "three"
  | "community"
  | "sunrise"
  | "stairs"
  | "mountains"
  | "polaroids"
  | "reels"
  | "book"
  | "horizon"
  | "map"
  | "burst"
  | "gauge"
  | "spin"
  | "sunburst"
  | "archive"
  | "blade"
  | "fiesta";

/** Colours for a poster: background top/bottom, main glow, and an accent. */
export interface Palette {
  top: string;
  bottom: string;
  glow: string;
  accent: string;
}

export const PALETTES = {
  gold: { top: "#1a1408", bottom: "#050505", glow: "#f2c27a", accent: "#d9a14e" },
  ember: { top: "#2a0a05", bottom: "#070302", glow: "#ff7a1a", accent: "#d71920" },
  inferno: { top: "#3a0805", bottom: "#090202", glow: "#ffb02e", accent: "#d71920" },
  emerald: { top: "#03241a", bottom: "#030806", glow: "#5cffb0", accent: "#00c853" },
  violet: { top: "#1c0b2e", bottom: "#060309", glow: "#f2c27a", accent: "#9b5cff" },
  royal: { top: "#0b1430", bottom: "#03050c", glow: "#f2c27a", accent: "#4f7dff" },
  dusk: { top: "#2b1405", bottom: "#07050a", glow: "#ffcf70", accent: "#ff7b54" },
  steel: { top: "#151a1f", bottom: "#050607", glow: "#f2c27a", accent: "#9fb3c8" },
  rose: { top: "#2a0714", bottom: "#070205", glow: "#ffd1a8", accent: "#ff4d7a" },
  midnight: { top: "#0a0f1a", bottom: "#030304", glow: "#cfe3ff", accent: "#d9a14e" },
} satisfies Record<string, Palette>;
