import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { AppContext } from "./lib/app";
import { store } from "./lib/storage";
import Intro from "./components/Intro";
import Home from "./pages/Home";
import Trailer from "./components/Trailer";
import BirthdayFinale from "./components/BirthdayFinale";
import { ClipModal } from "./components/VideoArchive";
import { MovieModal } from "./components/MovieCarousel";

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [trailer, setTrailer] = useState(false);
  const [finale, setFinale] = useState(false);
  const [clipId, setClipId] = useState<string | null>(null);
  const [movieId, setMovieId] = useState<string | null>(null);
  const [foundTicket, setFoundTicketState] = useState(() => store.get("golden-ticket", false));

  const setFoundTicket = useCallback((v: boolean) => {
    setFoundTicketState(v);
    store.set("golden-ticket", v);
  }, []);

  const replayIntro = useCallback(() => {
    setFinale(false);
    setTrailer(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setIntroKey((k) => k + 1);
    setIntroDone(false);
  }, []);

  const actions = useMemo(
    () => ({
      openTrailer: () => setTrailer(true),
      openFinale: () => setFinale(true),
      openClip: (id: string) => {
        setMovieId(null);
        setClipId(id);
      },
      openMovie: (id: string) => setMovieId(id),
      replayIntro,
      foundTicket,
      setFoundTicket,
    }),
    [replayIntro, foundTicket, setFoundTicket],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider value={actions}>
        <motion.div initial={false} animate={{ opacity: introDone ? 1 : 0 }} transition={{ duration: 1.2 }} aria-hidden={!introDone} inert={!introDone || undefined}>
          <Home />
        </motion.div>

        <AnimatePresence>{!introDone && <Intro key={introKey} onEnter={() => setIntroDone(true)} />}</AnimatePresence>

        <Trailer open={trailer} onClose={() => setTrailer(false)} />
        <MovieModal id={movieId} onClose={() => setMovieId(null)} />
        <ClipModal id={clipId} onClose={() => setClipId(null)} />
        <AnimatePresence>{finale && <BirthdayFinale onClose={() => setFinale(false)} onReplay={replayIntro} />}</AnimatePresence>
      </AppContext.Provider>
    </MotionConfig>
  );
}
