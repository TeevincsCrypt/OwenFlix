import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clapperboard, Crown, ExternalLink, Gift, History, Play, Plus, Trophy, X } from "lucide-react";
import { ClipTile, Mark, XLogo } from "./Posts";
import TributeBackdrop from "./TributeBackdrop";
import { X_POSTS, formatPostDate, postUrl } from "../data/posts";
import { compact, formatDuration, headline, usePost } from "../lib/xpost";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { Link } from "../lib/router";
import { OWEN } from "../config";

export type InfoTarget = { kind: "tribute" } | { kind: "post"; id: string };

const TOUR = [
  { to: "/clips", label: "Clips", text: "Owen's moments, playable right here", icon: Clapperboard },
  { to: "/giveaways", label: "Giveaways & Milestones", text: "What he has given back", icon: Gift },
  { to: "/timeline", label: "Timeline", text: "Previously on OwenSlots", icon: History },
  { to: "/hall-of-fame", label: "Hall of Fame", text: "The leaderboard and the awards", icon: Trophy },
  { to: "/vip", label: "VIP Lounge", text: "The card, the fortune machine, the vault", icon: Crown },
];

const white = "inline-flex items-center gap-2 rounded-md bg-white px-5 py-2 text-base font-semibold text-black transition hover:bg-white/80 sm:px-6";
const circle = "grid size-10 place-items-center rounded-full border-2 border-white/50 bg-black/40 text-white transition hover:border-white";

/** The "More Info" window: a big picture, Play, + My List, the details and more clips. */
export default function InfoModal({ target, thumbs, onClose }: { target: InfoTarget | null; thumbs: string[]; onClose: () => void }) {
  useEffect(() => {
    if (!target) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = o;
    };
  }, [target, onClose]);

  return createPortal(
    <AnimatePresence>
      {target && (
        <motion.div className="fixed inset-0 z-[110] overflow-y-auto bg-black/75 px-2 py-6 backdrop-blur-sm sm:px-6 sm:py-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={target.kind === "tribute" ? "About the tribute" : "Clip details"}
            className="relative mx-auto w-full max-w-[52rem] overflow-hidden rounded-lg bg-ink-2 shadow-[0_30px_100px_-20px_rgba(0,0,0,1)]"
            initial={{ y: 30, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
          >
            <button onClick={onClose} aria-label="Close" autoFocus className="absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-full bg-ink-2/90 text-white transition hover:bg-ink-3">
              <X className="size-5" />
            </button>
            {target.kind === "tribute" ? <TributeInfo thumbs={thumbs} onClose={onClose} /> : <PostInfo id={target.id} onClose={onClose} />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Header({ kicker, title, children, backdrop }: { kicker: string; title: string; children: React.ReactNode; backdrop: React.ReactNode }) {
  return (
    <div className="relative aspect-[16/10] min-h-[15rem] w-full overflow-hidden sm:aspect-video">
      {backdrop}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/30 to-transparent" />
      <div className="absolute inset-x-5 bottom-5 sm:inset-x-10 sm:bottom-8">
        <p className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.3em] text-white/85">
          <Mark /> {kicker}
        </p>
        <h2 className="mt-2 max-w-xl text-2xl font-bold leading-tight tracking-tight text-white drop-shadow sm:text-4xl">{title}</h2>
        <div className="mt-4 flex items-center gap-2.5">{children}</div>
      </div>
    </div>
  );
}

function PostInfo({ id, onClose }: { id: string; onClose: () => void }) {
  const { openPost, myList, toggleList } = useApp();
  const { play } = useSound();
  const post = X_POSTS.find((p) => p.id === id)!;
  const s = usePost(id);
  const d = s.status === "ok" ? s.data : null;
  const title = post.title ?? (d?.text ? headline(d.text, 70) : `Clip from ${formatPostDate(post.date)}`);
  const key = `x:${id}`;
  const saved = myList.includes(key);
  const tall = !!d?.width && !!d?.height && d.height > d.width;
  const n = X_POSTS.indexOf(post);
  const others = [...X_POSTS.slice(n + 1), ...X_POSTS.slice(0, n)].slice(0, 6);
  const playIt = (pid: string) => (play("click"), onClose(), openPost(pid));

  return (
    <>
      <Header
        kicker={n === 0 ? "New clip" : "Clip"}
        title={title}
        backdrop={
          d?.thumb ? (
            <>
              {tall && <img src={d.thumb} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />}
              <img src={d.thumb} alt="" referrerPolicy="no-referrer" className={`absolute inset-0 h-full w-full ${tall ? "object-contain" : "object-cover"}`} />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_25%_0%,rgba(217,161,78,.3),transparent_60%),linear-gradient(160deg,#1d1a14,#0b0b0b)]" />
          )
        }
      >
        <button onClick={() => playIt(id)} className={white}>
          <Play className="size-5 fill-current" /> Play
        </button>
        <button onClick={() => (play(saved ? "click" : "coin"), toggleList(key))} aria-pressed={saved} aria-label={saved ? "Remove from My List" : "Add to My List"} title={saved ? "In My List" : "Add to My List"} className={circle}>
          {saved ? <Check className="size-5" /> : <Plus className="size-5" />}
        </button>
      </Header>

      <div className="grid gap-6 px-5 pb-8 pt-2 sm:grid-cols-[1.7fr_1fr] sm:gap-10 sm:px-10">
        <div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/60">
            <span className="font-semibold text-gold">{formatPostDate(post.date)}</span>
            {d?.durationMs ? <span>{formatDuration(d.durationMs)}</span> : null}
            <span className="rounded border border-white/40 px-1.5 text-[0.7rem] text-white/75">18+</span>
            {d?.views != null && <span>{compact(d.views)} views</span>}
          </p>
          <p className="mt-4 whitespace-pre-line text-[0.95rem] leading-relaxed text-white/90">{d?.text || "The caption loads from X when the site is online."}</p>
        </div>
        <div className="space-y-2.5 text-sm">
          <p>
            <span className="text-white/45">Posted by: </span>
            <span className="text-white/85">@{OWEN.handle} on X</span>
          </p>
          {d?.likes != null && (
            <p>
              <span className="text-white/45">Likes: </span>
              <span className="text-white/85">{compact(d.likes)}</span>
            </p>
          )}
          {d?.replies != null && (
            <p>
              <span className="text-white/45">Replies: </span>
              <span className="text-white/85">{compact(d.replies)}</span>
            </p>
          )}
          <a href={postUrl(id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 pt-1 text-white/70 transition hover:text-gold">
            <XLogo className="size-3.5" /> View on X <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>

      <div className="px-5 pb-10 sm:px-10">
        <h3 className="text-xl font-semibold text-white sm:text-2xl">More Clips</h3>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 [&_.tile]:!w-full">
          {others.map((p) => (
            <ClipTile key={p.id} post={p} onOpen={() => playIt(p.id)} />
          ))}
        </div>
      </div>
    </>
  );
}

function TributeInfo({ thumbs, onClose }: { thumbs: string[]; onClose: () => void }) {
  const { openTrailer } = useApp();
  const { play } = useSound();
  return (
    <>
      <Header kicker="Tribute" title="The Owen Slots Experience" backdrop={<TributeBackdrop thumbs={thumbs} portrait={false} />}>
        <button onClick={() => (play("click"), onClose(), openTrailer())} className={white}>
          <Play className="size-5 fill-current" /> Play trailer
        </button>
      </Header>

      <div className="grid gap-6 px-5 pb-8 pt-2 sm:grid-cols-[1.7fr_1fr] sm:gap-10 sm:px-10">
        <div>
          <p className="flex flex-wrap items-center gap-x-3 text-sm text-white/60">
            <span className="font-semibold text-gold">Made by fans</span>
            <span>{X_POSTS.length} clips</span>
            <span className="rounded border border-white/40 px-1.5 text-[0.7rem] text-white/75">18+</span>
          </p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-white/90">
            From legendary spins to unforgettable streams, every session has a story. OwenFlix collects Owen&rsquo;s clips, the giveaways he has hosted and the moments along the way, in one place. A tribute made for Owen.
          </p>
        </div>
        <div className="space-y-2.5 text-sm">
          <p>
            <span className="text-white/45">Starring: </span>
            <span className="text-white/85">{OWEN.name} (@{OWEN.handle})</span>
          </p>
          <p>
            <span className="text-white/45">Watch live: </span>
            <a href={OWEN.links.kick} target="_blank" rel="noopener noreferrer" className="text-white/85 underline-offset-2 hover:text-gold hover:underline">
              Kick
            </a>
          </p>
          <p className="text-white/45">Not a gambling site. Not affiliated with Kick, X or any casino.</p>
        </div>
      </div>

      <div className="px-5 pb-10 sm:px-10">
        <h3 className="text-xl font-semibold text-white sm:text-2xl">Inside OwenFlix</h3>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {TOUR.map(({ to, label, text, icon: I }) => (
            <Link key={to} to={to} onClick={() => (play("click"), onClose())} className="flex items-center gap-4 rounded-md bg-white/[0.04] p-4 transition hover:bg-white/[0.08]">
              <I className="size-6 shrink-0 text-gold" strokeWidth={1.6} />
              <span>
                <span className="block font-medium text-white">{label}</span>
                <span className="block text-xs text-white/50">{text}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
