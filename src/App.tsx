import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { AppContext } from "./lib/app";
import { store } from "./lib/storage";
import Intro from "./components/Intro";
import Home from "./pages/Home";
import Trailer from "./components/Trailer";
import Finale from "./components/Finale";
import { ClipModal } from "./components/VideoArchive";
import { MovieModal } from "./components/MovieCarousel";
import Search from "./components/Search";
import { PostModal } from "./components/Posts";

export default function App() {
  // The intro plays when someone lands on the home page (once per visit). Links to other pages open straight away.
  const [introDone, setIntroDone] = useState(() => {
    try {
      return window.location.pathname !== "/" || sessionStorage.getItem("owenslots:intro-seen") === "1";
    } catch {
      return window.location.pathname !== "/";
    }
  });
  const finishIntro = useCallback(() => {
    setIntroDone(true);
    try {
      sessionStorage.setItem("owenslots:intro-seen", "1");
    } catch {
      /* private mode */
    }
  }, []);
  const [introKey, setIntroKey] = useState(0);
  const [trailer, setTrailer] = useState(false);
  const [finale, setFinale] = useState(false);
  const [clipId, setClipId] = useState<string | null>(null);
  const [movieId, setMovieId] = useState<string | null>(null);
  const [postId, setPostId] = useState<string | null>(null);
  const [search, setSearch] = useState(false);
  const [foundTicket, setFoundTicketState] = useState(() => store.get("golden-ticket", false));
  const [myList, setMyList] = useState<string[]>(() => store.get<string[]>("my-list", []));

  const toggleList = useCallback((id: string) => {
    setMyList((l) => {
      const next = l.includes(id) ? l.filter((x) => x !== id) : [id, ...l];
      store.set("my-list", next);
      return next;
    });
  }, []);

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
      openPost: (id: string) => setPostId(id),
      openSearch: () => setSearch(true),
      replayIntro,
      foundTicket,
      setFoundTicket,
      myList,
      toggleList,
    }),
    [replayIntro, foundTicket, setFoundTicket, myList, toggleList],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider value={actions}>
        <motion.div initial={false} animate={{ opacity: introDone ? 1 : 0 }} transition={{ duration: 1.2 }} aria-hidden={!introDone} inert={!introDone || undefined}>
          <Home />
        </motion.div>

        <AnimatePresence>{!introDone && <Intro key={introKey} onEnter={finishIntro} />}</AnimatePresence>

        <Search open={search} onClose={() => setSearch(false)} />
        <Trailer open={trailer} onClose={() => setTrailer(false)} />
        <PostModal id={postId} onClose={() => setPostId(null)} />
        <MovieModal id={movieId} onClose={() => setMovieId(null)} />
        <ClipModal id={clipId} onClose={() => setClipId(null)} />
        <AnimatePresence>{finale && <Finale onClose={() => setFinale(false)} onReplay={replayIntro} />}</AnimatePresence>
      </AppContext.Provider>
    </MotionConfig>
  );
}
