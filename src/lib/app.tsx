import { createContext, useContext } from "react";

export interface AppActions {
  openTrailer: () => void;
  openFinale: () => void;
  openClip: (id: string) => void;
  openMovie: (id: string) => void;
  replayIntro: () => void;
  foundTicket: boolean;
  setFoundTicket: (v: boolean) => void;
}

export const AppContext = createContext<AppActions | null>(null);

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used inside <AppContext.Provider>");
  return c;
}
