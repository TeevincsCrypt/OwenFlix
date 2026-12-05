import { useEffect, useRef, useState } from "react";
import { Award, ExternalLink, Gift, Heart, MessageCircle, Play, Radio, Trophy, Users } from "lucide-react";
import { Modal } from "./ui";
import { X_POSTS, formatPostDate, postUrl, type XPost } from "../data/posts";
import type { CommunityItem } from "../data/community";
import { headline, usePost } from "../lib/xpost";

/** The X logo, used only to label links to X. */
export function XLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

const tile =
  "group relative block aspect-[4/5] w-[clamp(8.75rem,34vw,11.75rem)] shrink-0 snap-start overflow-hidden rounded-xl bg-ink-3 text-left ring-1 ring-white/[0.06] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-14px_rgba(217,161,78,.55)] hover:ring-[1.5px] hover:ring-gold focus-visible:ring-[1.5px] focus-visible:ring-gold";

// ---------------------------------------------------------------- Video tile
export function ClipTile({ post, onOpen }: { post: XPost; onOpen: () => void }) {
  const s = usePost(post.id);
  const [imgFailed, setImgFailed] = useState(false);
  const data = s.status === "ok" ? s.data : null;
  const caption = post.title ?? (data?.text ? headline(data.text, 80) : "");
  const thumb = !imgFailed ? data?.thumb : null;

  return (
    <button onClick={onOpen} className={tile} aria-label={`Video posted on ${formatPostDate(post.date)}${caption ? `: ${caption}` : ""}. Play`}>
      {thumb ? (
        <img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImgFailed(true)} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_0%,rgba(217,161,78,.28),transparent_60%),linear-gradient(160deg,#1d1a14,#0b0b0b)]">
          <XLogo className="absolute -right-6 -top-6 size-32 text-white/[0.04]" />
          {s.status === "loading" && <div className="absolute inset-0 animate-pulse bg-white/[0.03]" />}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30" />

      <span className="absolute left-2.5 top-2.5 rounded-md bg-black/60 px-2 py-1 text-[0.68rem] font-medium text-white/90 backdrop-blur">{formatPostDate(post.date, false)}</span>
      <XLogo className="absolute right-2.5 top-3 size-3.5 text-white/80" />

      <span className="absolute left-1/2 top-[42%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold/90 text-ink shadow-[0_8px_24px_-6px_rgba(217,161,78,.8)] transition duration-300 group-hover:scale-110">
        <Play className="ml-0.5 size-5 fill-current" />
      </span>

      <div className="absolute inset-x-3 bottom-3">
        {caption ? (
          <p className="line-clamp-2 text-[0.8rem] font-medium leading-snug text-white drop-shadow">{caption}</p>
        ) : (
          <p className="text-[0.8rem] font-medium uppercase tracking-[0.16em] text-white">Watch on X</p>
        )}
        {data && (data.likes != null || data.replies != null) && (
          <p className="mt-1.5 flex items-center gap-3 text-[0.68rem] text-white/60">
            {data.likes != null && (
              <span className="inline-flex items-center gap-1">
                <Heart className="size-3" /> {data.likes.toLocaleString()}
              </span>
            )}
            {data.replies != null && (
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="size-3" /> {data.replies.toLocaleString()}
              </span>
            )}
          </p>
        )}
      </div>
    </button>
  );
}

// ---------------------------------------------------------------- Giveaway / milestone tile
const KIND_ICON = { Giveaway: Gift, Leaderboard: Trophy, Milestone: Award, "Stream series": Radio } as const;

export function CommunityTile({ item }: { item: CommunityItem }) {
  const Icon = item.id === "kick-followers" ? Users : KIND_ICON[item.kind];
  return (
    <a href={item.href} target="_blank" rel="noopener noreferrer" className={`${tile} flex flex-col p-4`} aria-label={`${item.kind}: ${item.figure} ${item.title}. ${item.detail} Source: ${item.source}`}>
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_80%_0%,rgba(217,161,78,.30),transparent_65%),linear-gradient(180deg,#17140f,#0c0c0c)]" />
      <Icon className="absolute -bottom-4 -right-4 size-28 text-gold/[0.07]" strokeWidth={1.2} />
      <span className="relative inline-flex items-center gap-1.5 self-start rounded-full border border-gold/40 px-2 py-0.5 text-[0.65rem] font-medium text-gold">
        <Icon className="size-3" /> {item.kind}
      </span>
      <p className="relative mt-auto text-[2.1rem] font-semibold leading-none tracking-tight text-gold">{item.figure}</p>
      <p className="relative mt-2 text-[0.95rem] font-medium leading-tight text-white">{item.title}</p>
      <p className="relative mt-1.5 line-clamp-3 text-[0.72rem] leading-snug text-white/55">{item.detail}</p>
      <p className="relative mt-3 flex items-center gap-1.5 text-[0.65rem] text-white/40">
        {item.when} <ExternalLink className="size-3" />
      </p>
    </a>
  );
}

// ---------------------------------------------------------------- Player
type Twttr = { widgets: { createTweet: (id: string, el: HTMLElement, opts: Record<string, unknown>) => Promise<HTMLElement | undefined> } };
let widgets: Promise<Twttr> | null = null;

/** X's official embed script, loaded once on first use. */
function loadWidgets(): Promise<Twttr> {
  const w = window as unknown as { twttr?: Twttr };
  if (w.twttr?.widgets) return Promise.resolve(w.twttr);
  widgets ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://platform.twitter.com/widgets.js";
    s.async = true;
    s.onload = () => (w.twttr?.widgets ? resolve(w.twttr) : reject(new Error("no widgets")));
    s.onerror = () => {
      widgets = null;
      reject(new Error("blocked"));
    };
    document.head.appendChild(s);
  });
  return widgets;
}

function Embed({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");

  useEffect(() => {
    let alive = true;
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    setState("loading");
    const timeout = window.setTimeout(() => alive && setState((s) => (s === "loading" ? "failed" : s)), 12000);
    loadWidgets()
      .then((t) => t.widgets.createTweet(id, el, { theme: "dark", dnt: true, align: "center", conversation: "none" }))
      .then((node) => alive && setState(node ? "ok" : "failed"))
      .catch(() => alive && setState("failed"));
    return () => {
      alive = false;
      clearTimeout(timeout);
    };
  }, [id]);

  return (
    <div className="relative min-h-[16rem]">
      <div ref={ref} className="[&_iframe]:!mx-auto" />
      {state === "loading" && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-gold" aria-label="Loading video" />
        </div>
      )}
      {state === "failed" && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <div>
            <XLogo className="mx-auto size-8 text-white/70" />
            <p className="mt-3 text-sm text-white/65">The player couldn&rsquo;t load here (an ad or privacy blocker can stop it).</p>
            <a href={postUrl(id)} target="_blank" rel="noopener noreferrer" className="btn-gold mt-5" data-autofocus>
              <Play className="size-4 fill-current" /> Watch on X
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function PostModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const post = X_POSTS.find((p) => p.id === id);
  const index = post ? X_POSTS.indexOf(post) : -1;
  return (
    <Modal open={!!post} onClose={onClose} label={post ? `Video from ${formatPostDate(post.date)}` : "Video"}>
      {post && (
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
            <XLogo className="size-4 text-white" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white">
                @owenslots · Clip {String(X_POSTS.length - index).padStart(2, "0")}
              </p>
              <p className="text-xs text-white/50">Posted {formatPostDate(post.date)}</p>
            </div>
            <a href={postUrl(post.id)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 transition hover:border-gold hover:text-gold">
              Open on X <ExternalLink className="size-3" />
            </a>
          </div>
          <div className="bg-black/40 px-3 py-5 sm:px-6">
            <Embed id={post.id} />
          </div>
        </div>
      )}
    </Modal>
  );
}
