import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { audio, type SoundName } from "./audio";
import { store } from "./storage";

interface SoundCtx {
  soundOn: boolean;
  musicOn: boolean;
  setSoundOn: (v: boolean) => void;
  setMusicOn: (v: boolean) => void;
  play: (name: SoundName) => void;
  /** Call inside a click handler: enables audio and starts music if it's switched on. */
  unlock: () => void;
}

const Ctx = createContext<SoundCtx | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOnState] = useState(() => store.get("sound", true));
  const [musicOn, setMusicOnState] = useState(() => store.get("music", true));
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    audio.setMuted(!soundOn);
    store.set("sound", soundOn);
  }, [soundOn]);

  useEffect(() => {
    store.set("music", musicOn);
    if (!unlocked) return;
    if (musicOn && soundOn) audio.startMusic();
    else audio.stopMusic();
  }, [musicOn, soundOn, unlocked]);

  // Pause music while the tab is hidden.
  useEffect(() => {
    const onVis = () => {
      if (!unlocked) return;
      if (document.hidden) audio.stopMusic();
      else if (musicOn && soundOn) audio.startMusic();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [musicOn, soundOn, unlocked]);

  const unlock = useCallback(() => {
    audio.unlock();
    setUnlocked(true);
  }, []);

  const play = useCallback((name: SoundName) => {
    if (!audio.ready) audio.unlock();
    audio.play(name);
  }, []);

  const value = useMemo(
    () => ({
      soundOn,
      musicOn,
      setSoundOn: (v: boolean) => {
        audio.unlock();
        setUnlocked(true);
        setSoundOnState(v);
      },
      setMusicOn: (v: boolean) => {
        audio.unlock();
        setUnlocked(true);
        setMusicOnState(v);
      },
      play,
      unlock,
    }),
    [soundOn, musicOn, play, unlock],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSound() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSound must be used inside <SoundProvider>");
  return c;
}
