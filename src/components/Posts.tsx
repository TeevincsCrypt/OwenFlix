import { useEffect, useMemo, useRef, useState } from "react";
import { Award, ChevronLeft, ChevronRight, ExternalLink, Eye, Gift, Heart, MessageCircle, Play, Radio, Trophy, Users } from "lucide-react";
import { Modal } from "./ui";
import { X_POSTS, formatPostDate, postUrl, type XPost } from "../data/posts";
import type { CommunityItem } from "../data/community";
import { compact, formatDuration, headline, usePost, type PostData } from "../lib/xpost";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { audio } from "../lib/audio";

/** The X logo, used only to label links to X. */
export function XLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

const tileBase =
  "tile group relative block shrink-0 snap-start overflow-hidden rounded-md bg-ink-3 text-left transition duration-300 ease-out hover:z-10 hover:scale-[1.05] hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
/** Poster-shaped tile (giveaways and milestones). */
const tile = `${tileBase} aspect-[4/5] w-[clamp(9rem,34vw,12.5rem)]`;
/** Landscape tile for clips, about five and a half to a row on a laptop. */
const wideTile = `${tileBase} aspect-video w-[clamp(10rem,44vw,22rem)] sm:w-[30vw] lg:w-[16.4vw]`;

/** The small "O" mark in a tile's corner. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`grid size-[1.1rem] place-items-center rounded-[4px] bg-gold shadow ${className}`}>
      <span className="size-[0.55rem] rounded-full border-[2.5px] border-ink" />
    </span>
  );
}

// ---------------------------------------------------------------- Video tile
export function ClipTile({ post, onOpen }: { post: XPost; onOpen: () => void }) {
  const s = usePost(post.id);
  const [imgFailed, setImgFailed] = useState(false);
  const data = s.status === "ok" ? s.data : null;
  const caption = post.title ?? (data?.text ? headline(data.text, 80) : "");
  const thumb = !imgFailed ? data?.thumb : null;
  const tall = !!data?.width && !!data?.height && data.height > data.width;

  return (
    <button onClick={onOpen} className={wideTile} aria-label={`Clip posted on ${formatPostDate(post.date)}${caption ? `: ${caption}` : ""}. Play here`}>
      {thumb ? (
        <>
          {tall && <img src={thumb} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-xl" />}
          <img
            src={thumb}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105 ${tall ? "object-contain" : "object-cover"}`}
          />
        </>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_25%_0%,rgba(217,161,78,.28),transparent_60%),linear-gradient(160deg,#1d1a14,#0b0b0b)]">
          <XLogo className="absolute -right-4 -top-4 size-24 text-white/[0.05]" />
          {s.status === "loading" && <div className="absolute inset-0 animate-pulse bg-white/[0.03]" />}
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
      <Mark className="absolute left-2 top-2" />
      {data?.durationMs ? <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[0.65rem] font-medium tabular-nums text-white/90">{formatDuration(data.durationMs)}</span> : null}

      <span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white/90 bg-black/40 text-white opacity-0 backdrop-blur-sm transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <Play className="ml-0.5 size-4 fill-current" />
      </span>

      <div className="absolute bottom-2 left-2.5 right-14">
        <p className="truncate text-[0.8rem] font-semibold leading-tight text-white drop-shadow">{caption || "Play clip"}</p>
        <p className="mt-0.5 flex items-center gap-2 text-[0.66rem] text-white/60">
          {formatPostDate(post.date, false)}
          {data?.views != null && (
            <span className="inline-flex items-center gap-1">
              <Eye className="size-3" /> {compact(data.views)}
            </span>
          )}
          {data?.likes != null && (
            <span className="inline-flex items-center gap-1">
              <Heart className="size-3" /> {compact(data.likes)}
            </span>
          )}
        </p>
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

// ---------------------------------------------------------------- In-site player
/** Plays the clip's MP4 straight from X's video server. Picks a lighter file on small screens and data saver. */
function VideoPlayer({ data, onEnded, onFail }: { data: PostData; onEnded: () => void; onFail: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { musicOn, soundOn } = useSound();
  const sources = useMemo(() => {
    const light = window.matchMedia("(max-width: 640px)").matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!light) return data.mp4;
    const i = data.mp4.findIndex((v) => (v.bitrate ?? 0) <= 1_000_000);
    return i > 0 ? [...data.mp4.slice(i), ...data.mp4.slice(0, i)] : data.mp4;
  }, [data]);
  const [n, setN] = useState(0);
  const w = data.width ?? data.mp4[0]?.res?.[0] ?? 16;
  const h = data.height ?? data.mp4[0]?.res?.[1] ?? 9;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.play().catch(() => undefined);
  }, [n, data.id]);

  // Let the clip's own sound through: pause the lounge music while it plays.
  useEffect(() => () => void (musicOn && soundOn && audio.startMusic()), [musicOn, soundOn]);

  return (
    <div className="relative mx-auto overflow-hidden rounded-xl bg-black shadow-2xl shadow-black" style={{ aspectRatio: `${w} / ${h}`, width: `min(100%, calc(68svh * ${w / h}))` }}>
      <video
        key={sources[n]?.url}
        ref={ref}
        src={sources[n]?.url}
        poster={data.thumb ?? undefined}
        controls
        playsInline
        autoPlay
        preload="metadata"
        className="h-full w-full bg-black object-contain"
        onPlay={() => audio.stopMusic()}
        onEnded={onEnded}
        onError={() => (n + 1 < sources.length ? setN(n + 1) : onFail())}
      />
    </div>
  );
}

function UpNextItem({ post, active, onPick }: { post: XPost; active: boolean; onPick: () => void }) {
  const s = usePost(post.id);
  const d = s.status === "ok" ? s.data : null;
  const caption = post.title ?? (d?.text ? headline(d.text, 60) : "Watch the clip");
  return (
    <button onClick={onPick} aria-current={active ? "true" : undefined} className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition ${active ? "bg-gold/10 ring-1 ring-gold/40" : "hover:bg-white/5"}`}>
      <span className="relative aspect-[4/5] w-11 shrink-0 overflow-hidden rounded-md bg-ink-3">
        {d?.thumb ? <img src={d.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" /> : <XLogo className="absolute inset-0 m-auto size-4 text-white/25" />}
        {active && <span className="absolute inset-0 grid place-items-center bg-black/50"><span className="size-2 animate-pulse rounded-full bg-gold" /></span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`line-clamp-2 text-[0.8rem] leading-snug ${active ? "text-gold" : "text-white/85"}`}>{caption}</span>
        <span className="mt-0.5 block text-[0.7rem] text-white/40">
          {formatPostDate(post.date, false)}
          {d?.durationMs ? ` · ${formatDuration(d.durationMs)}` : ""}
        </span>
      </span>
    </button>
  );
}

export function PostModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { openPost } = useApp();
  const post = X_POSTS.find((p) => p.id === id);
  const index = post ? X_POSTS.indexOf(post) : -1;
  const s = usePost(id ?? "");
  const data = s.status === "ok" ? s.data : null;
  const [embedOnly, setEmbedOnly] = useState(false);
  // Countdown to the next clip, tied to the clip that just ended so it can never fire twice.
  const [cd, setCd] = useState<{ from: string; n: number } | null>(null);
  const countdown = cd && cd.from === id ? cd.n : null;
  const next = index >= 0 && index < X_POSTS.length - 1 ? X_POSTS[index + 1] : null;
  const prev = index > 0 ? X_POSTS[index - 1] : null;

  useEffect(() => {
    setEmbedOnly(false);
  }, [id]);

  // After a clip ends, roll on to the next one (cancellable).
  useEffect(() => {
    if (countdown == null || !next) return;
    if (countdown <= 0) {
      setCd(null);
      openPost(next.id);
      return;
    }
    const t = window.setTimeout(() => setCd((c) => (c ? { ...c, n: c.n - 1 } : c)), 1000);
    return () => clearTimeout(t);
  }, [countdown, next, openPost]);

  const playable = !!data?.mp4.length && !embedOnly;
  const caption = post?.title ?? data?.text ?? "";
  const navBtn = "grid size-9 place-items-center rounded-full border border-white/15 text-white/75 transition hover:border-gold hover:text-gold disabled:pointer-events-none disabled:opacity-25";

  return (
    <Modal open={!!post} onClose={onClose} label={post ? `Clip from ${formatPostDate(post.date)}` : "Clip"} wide>
      {post && (
        <div className="grid lg:grid-cols-[1fr_17rem]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 border-b border-white/10 py-3 pl-4 pr-16 sm:pl-5 lg:pr-5">
              <XLogo className="size-4 shrink-0 text-white" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">
                  @owenslots · Clip {String(index + 1).padStart(2, "0")} of {X_POSTS.length}
                </p>
                <p className="text-xs text-white/50">Posted {formatPostDate(post.date)}</p>
              </div>
              <button onClick={() => prev && openPost(prev.id)} disabled={!prev} aria-label="Previous clip" className={navBtn}>
                <ChevronLeft className="size-4" />
              </button>
              <button onClick={() => next && openPost(next.id)} disabled={!next} aria-label="Next clip" className={navBtn}>
                <ChevronRight className="size-4" />
              </button>
            </div>

            <div className="relative bg-black/50 px-3 py-4 sm:px-5 sm:py-5">
              {s.status === "loading" ? (
                <div className="grid min-h-[16rem] place-items-center">
                  <span className="size-8 animate-spin rounded-full border-2 border-white/15 border-t-gold" aria-label="Loading clip" />
                </div>
              ) : playable ? (
                <VideoPlayer key={post.id} data={data!} onEnded={() => next && setCd({ from: post.id, n: 4 })} onFail={() => setEmbedOnly(true)} />
              ) : (
                <Embed id={post.id} />
              )}

              {countdown != null && next && (
                <div className="absolute inset-x-0 bottom-8 mx-auto flex w-fit items-center gap-3 rounded-full border border-white/10 bg-ink/90 py-1.5 pl-4 pr-1.5 text-sm shadow-xl backdrop-blur">
                  Next clip in {countdown}s
                  <button onClick={() => openPost(next.id)} className="rounded-full bg-gold px-3 py-1 text-xs font-medium text-ink">
                    Play now
                  </button>
                  <button onClick={() => setCd(null)} className="rounded-full px-3 py-1 text-xs text-white/70 hover:bg-white/10">
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="px-4 py-4 sm:px-5">
              {caption && <p className="whitespace-pre-line text-[0.95rem] leading-relaxed text-white/85">{caption}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/50">
                {data?.views != null && (
                  <span className="inline-flex items-center gap-1">
                    <Eye className="size-3.5" /> {compact(data.views)} views
                  </span>
                )}
                {data?.likes != null && (
                  <span className="inline-flex items-center gap-1">
                    <Heart className="size-3.5" /> {compact(data.likes)}
                  </span>
                )}
                {data?.replies != null && (
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="size-3.5" /> {compact(data.replies)}
                  </span>
                )}
                <a href={postUrl(post.id)} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 text-white/45 hover:text-gold">
                  View on X <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          </div>

          <aside className="border-t border-white/10 p-3 lg:max-h-[86svh] lg:overflow-y-auto lg:border-l lg:border-t-0" aria-label="More clips">
            <p className="flex min-h-11 items-center px-2 pb-2 text-xs font-medium uppercase tracking-[0.16em] text-white/40 lg:pr-12">More moments</p>
            <div className="space-y-1">
              {X_POSTS.map((p) => (
                <UpNextItem key={p.id} post={p} active={p.id === post.id} onPick={() => openPost(p.id)} />
              ))}
            </div>
          </aside>
        </div>
      )}
    </Modal>
  );
}
