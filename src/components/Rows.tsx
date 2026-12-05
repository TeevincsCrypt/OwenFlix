import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ClipTile, CommunityTile } from "./Posts";
import { PictureTile, PictureViewer, usePictures } from "./Pictures";
import { X_POSTS, type XPost } from "../data/posts";
import { COMMUNITY } from "../data/community";
import { PosterArt } from "./PosterArt";
import { useApp } from "../lib/app";
import { Link } from "../lib/router";
import { PALETTES, type ArtKey, type Palette } from "../data/art";
import { useSound } from "../lib/sound";

/** A titled, horizontally scrolling row of tiles. */
export function Row({ id, title, sub, children, count, href }: { id: string; title: string; sub?: string; children: ReactNode; count: number; href?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const { play } = useSound();

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(update, [count]);

  const scroll = (dir: number) => {
    play("tick");
    const el = track.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const pad = "px-[clamp(1.1rem,4vw,3.5rem)]";
  const edge = "absolute bottom-6 top-3 z-20 hidden w-[clamp(1.1rem,4vw,3.5rem)] place-items-center bg-black/55 text-white opacity-0 transition hover:bg-black/75 focus-visible:opacity-100 disabled:!hidden group-hover/row:opacity-100 sm:grid";

  return (
    <section id={id} className="group/row relative py-2 sm:py-3" aria-labelledby={`${id}-title`}>
      <div className={`flex items-baseline gap-3 ${pad}`}>
        <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight text-white sm:text-xl">
          {title}
        </h2>
        {href && (
          <Link to={href} className="inline-flex items-center gap-0.5 text-xs font-semibold text-gold transition sm:-translate-x-2 sm:opacity-0 sm:group-hover/row:translate-x-0 sm:group-hover/row:opacity-100 sm:focus-visible:opacity-100">
            See all <ChevronRight className="size-3.5" />
          </Link>
        )}
        {sub && <p className="hidden text-xs text-white/40 sm:block">{sub}</p>}
      </div>
      <div className="relative">
        <button onClick={() => scroll(-1)} disabled={edges.start} aria-label={`Scroll ${title} left`} className={`${edge} left-0 rounded-r-md`}>
          <ChevronLeft className="size-8 transition group-hover/row:scale-110" />
        </button>
        <div ref={track} onScroll={update} className={`no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth ${pad} pb-6 pt-3 [scroll-padding-inline:clamp(1.1rem,4vw,3.5rem)]`} role="list" aria-label={title}>
          {children}
        </div>
        <button onClick={() => scroll(1)} disabled={edges.end} aria-label={`Scroll ${title} right`} className={`${edge} right-0 rounded-l-md`}>
          <ChevronRight className="size-8 transition group-hover/row:scale-110" />
        </button>
      </div>
    </section>
  );
}

/** Shortcuts on the home page to the feature pages. */
const EXPLORE: { to: string; title: string; text: string; art: ArtKey; palette: Palette }[] = [
  { to: "/specials#slot", title: "The Golden Machine", text: "Pull the lever. Every spin wins.", art: "jackpot", palette: PALETTES.gold },
  { to: "/hall-of-fame", title: "Hall of Fame", text: "The leaderboard and the awards night", art: "sunburst", palette: PALETTES.dusk },
  { to: "/vip", title: "VIP Lounge", text: "Your card, your fortune, the vault", art: "spotlight", palette: PALETTES.royal },
  { to: "/timeline", title: "Previously on OwenSlots", text: "The story so far", art: "archive", palette: PALETTES.steel },
  { to: "/specials#bonus-hunts", title: "The Bonus Hunt Room", text: "Six chapters of the hunt", art: "map", palette: PALETTES.ember },
  { to: "/specials#chat", title: "Message Wall", text: "Leave a message for Owen", art: "community", palette: PALETTES.emerald },
  { to: "/vip#vault", title: "The Gift Vault", text: "One more thing, waiting for you", art: "vault", palette: PALETTES.midnight },
];

function ExploreTile({ item }: { item: (typeof EXPLORE)[number] }) {
  const { play } = useSound();
  return (
    <Link to={item.to} onClick={() => play("click")} className="tile group relative block aspect-video w-[clamp(10rem,44vw,22rem)] shrink-0 snap-start overflow-hidden rounded-md bg-ink-3 transition duration-300 ease-out hover:z-10 hover:scale-[1.05] hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:w-[30vw] lg:w-[16.4vw]">
      <PosterArt art={item.art} palette={item.palette} variant="landscape" className="absolute inset-0 transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      <div className="absolute inset-x-4 bottom-3.5">
        <p className="text-sm font-semibold text-white sm:text-base">{item.title}</p>
        <p className="text-xs text-white/60">{item.text}</p>
      </div>
    </Link>
  );
}

/** The rows on the home page. Each one leads to its own page. */
export default function HomeRows() {
  const { myList, openPost } = useApp();
  const { play } = useSound();
  const saved = useSaved(myList);
  const postTile = (p: XPost) => <ClipTile post={p} onOpen={() => (play("click"), openPost(p.id))} />;
  const pics = usePictures();
  const [viewing, setViewing] = useState<number | null>(null);

  return (
    <div className="relative z-10 -mt-20 sm:-mt-24">
      <Row id="latest-row" title="Trending Now" count={X_POSTS.length} href="/clips">
        {X_POSTS.map((p) => (
          <div role="listitem" key={p.id}>
            {postTile(p)}
          </div>
        ))}
      </Row>
      {pics.length > 0 && (
        <Row id="pictures-row" title="Owen in Pictures" count={pics.length}>
          {pics.map((pic, n) => (
            <div role="listitem" key={pic.key}>
              <PictureTile pic={pic} onOpen={() => (play("click"), setViewing(n))} />
            </div>
          ))}
        </Row>
      )}
      <PictureViewer pics={pics} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
      {saved.length > 0 && (
        <Row id="my-list-row" title="My List" count={saved.length} href="/my-list">
          {saved.map((x) => (
            <div role="listitem" key={x.id}>
              {postTile(x)}
            </div>
          ))}
        </Row>
      )}
      <Row id="community-row" title="Giveaways & Milestones" count={COMMUNITY.length} href="/giveaways">
        {COMMUNITY.map((c) => (
          <div role="listitem" key={c.id}>
            <CommunityTile item={c} />
          </div>
        ))}
      </Row>
      <Row id="explore-row" title="Explore OwenFlix" count={EXPLORE.length}>
        {EXPLORE.map((e) => (
          <div role="listitem" key={e.to}>
            <ExploreTile item={e} />
          </div>
        ))}
      </Row>
    </div>
  );
}

/** Resolves My List keys ("x:<post id>") to Owen's clips. Unknown keys are ignored. */
export function useSaved(myList: string[]) {
  return myList.map((key) => (key.startsWith("x:") ? X_POSTS.find((p) => p.id === key.slice(2)) : undefined)).filter(Boolean) as XPost[];
}
