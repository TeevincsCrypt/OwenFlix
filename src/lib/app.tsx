import { createContext, useContext } from "react";

export interface AppActions {
  openTrailer: () => void;
  openFinale: () => void;
  openClip: (id: string) => void;
  /** Plays one of Owen's X videos (data/posts.ts). */
  openPost: (id: string) => void;
  openSearch: () => void;
  replayIntro: () => void;
  /** False while the intro is playing over the page. */
  introDone: boolean;
  foundTicket: boolean;
  setFoundTicket: (v: boolean) => void;
  /** Clips saved with the "+" button, newest first, as "x:<post id>". */
  myList: string[];
  toggleList: (id: string) => void;
}

export const AppContext = createContext<AppActions | null>(null);

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used inside <AppContext.Provider>");
  return c;
}

/** Goes to a section by id, on whichever page it lives. */
export { goToSection as goTo } from "./router";
