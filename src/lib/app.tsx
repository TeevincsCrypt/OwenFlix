import { createContext, useContext } from "react";

export interface AppActions {
  openTrailer: () => void;
  openFinale: () => void;
  openClip: (id: string) => void;
  openMovie: (id: string) => void;
  openSearch: () => void;
  replayIntro: () => void;
  foundTicket: boolean;
  setFoundTicket: (v: boolean) => void;
  /** Originals saved with the "+" button, newest first. */
  myList: string[];
  toggleList: (movieId: string) => void;
}

export const AppContext = createContext<AppActions | null>(null);

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used inside <AppContext.Provider>");
  return c;
}

/** Smoothly scrolls to a section by id. */
export const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
