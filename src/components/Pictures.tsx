import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import { PHOTOS } from "../data/photos";
import { X_POSTS, formatPostDate, postUrl } from "../data/posts";
import { headline, largeImage, loadAvatar, loadPost } from "../lib/xpost";
import { useApp } from "../lib/app";
import { useSound } from "../lib/sound";
import { asset, OWEN } from "../config";

export interface Pic {
  key: string;
  src: string;
  full: string;
  ratio: number;
  title: string;
  sub: string;
  /** For stills: the clip they come from. */
  postId?: string;
  href?: string;
  profile?: boolean;
}

/** Keeps very tall or very wide pictures from breaking the row. */
const clampRatio = (w: number | null, h: number | null, fallback: number) => (w && h ? Math.min(1.78, Math.max(0.62, w / h)) : fallback);

/**
 * Owen's pictures, in this order:
 * 1. photos you add in src/data/photos.ts,
 * 2. his X profile photo,
 * 3. photos he attached to the listed X posts,
 * 4. stills from his clips.
 * Everything from X loads live through /api/post, so nothing is copied into the site.
 */
export function usePictures() {
  const [pics, setPics] = useState<Pic[]>(() => own());

  useEffect(() => {
    let alive = true;
    void Promise.all([loadAvatar(), Promise.all(X_POSTS.map((p) => loadPost(p.id)))]).then(([avatar, posts]) => {
      if (!alive) return;
      const list = own();
      if (avatar)
        list.push({ key: "avatar", src: avatar, full: largeImage(avatar), ratio: 1, title: OWEN.name, sub: `@${OWEN.handle} · profile photo on X`, href: OWEN.links.x, profile: true });
      const stills: Pic[] = [];
      posts.forEach((d, n) => {
        if (!d) return;
        const post = X_POSTS[n];
        const date = formatPostDate(post.date);
        const title = post.title ?? (d.text ? headline(d.text, 60) : `Clip from ${date}`);
        d.photos.forEach((ph, k) =>
          list.push({ key: `${post.id}-p${k}`, src: ph.url, full: largeImage(ph.url), ratio: clampRatio(ph.width, ph.height, 1), title, sub: `Posted on X · ${date}`, href: postUrl(post.id) }),
        );
        if (d.thumb) stills.push({ key: `${post.id}-still`, src: d.thumb, full: largeImage(d.thumb), ratio: clampRatio(d.width, d.height, 16 / 9), title, sub: `Still from his clip · ${date}`, postId: post.id });
      });
      setPics([...list, ...stills]);
    });
    return () => {
      alive = false;
    };
  }, []);

  return pics;
}

function own(): Pic[] {
  return PHOTOS.map((p, i) => {
    const src = p.src.startsWith("http") ? p.src : asset(p.src);
    return { key: `own-${i}`, src, full: src, ratio: 0.8, title: p.caption ?? OWEN.name, sub: "Photo" };
  });
}

export function PictureTile({ pic, onOpen }: { pic: Pic; onOpen: () => void }) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  if (state === "error") return null;
  return (
    <button
      onClick={onOpen}
      aria-label={`View picture: ${pic.title}`}
      style={{ aspectRatio: String(pic.ratio) }}
      className={`group relative block h-[clamp(8.5rem,30vw,12rem)] shrink-0 snap-start overflow-hidden rounded-md bg-ink-3 transition duration-300 ease-out hover:z-10 hover:scale-[1.05] hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,.95)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${pic.profile ? "ring-2 ring-gold" : ""}`}
    >
      {state === "loading" && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-ink-3 to-black" />}
      <img
        src={pic.src}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setState("ok")}
        onError={() => setState("error")}
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
      {pic.profile && <span className="absolute left-2.5 top-2.5 rounded-md bg-gold px-2 py-0.5 text-[0.66rem] font-semibold text-ink">Owen</span>}
      {pic.postId && (
        <span className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-full bg-black/55 text-white/90 backdrop-blur">
          <Play className="ml-px size-3 fill-current" />
        </span>
      )}
      <div className="absolute inset-x-3 bottom-2.5 text-left">
        <p className="line-clamp-1 text-[0.8rem] font-medium text-white drop-shadow">{pic.profile ? `@${OWEN.handle}` : pic.title}</p>
        <p className="text-[0.66rem] text-white/55">{pic.profile ? "Profile photo" : pic.sub.split(" · ").pop()}</p>
      </div>
    </button>
  );
}

/** Full-screen picture viewer with previous/next. */
export function PictureViewer({ pics, index, onIndex, onClose }: { pics: Pic[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const { openPost } = useApp();
  const { play } = useSound();
  const pic = index == null ? null : pics[index];
  const step = (d: number) => index != null && (play("tick"), onIndex((index + d + pics.length) % pics.length));

  useEffect(() => {
    if (index == null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", key);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = o;
    };
  });

  const btn = "grid size-11 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-gold hover:text-ink";

  // Rendered at the top level of the page so the nav bars can't cover it.
  return createPortal(
    <AnimatePresence>
      {pic && (
        <motion.div className="fixed inset-0 z-[120] flex flex-col bg-black/95 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={`Picture: ${pic.title}`}>
          <div className="flex items-center justify-between gap-3 p-4 sm:p-6">
            <p className="text-sm tabular-nums text-white/50">
              {index! + 1} / {pics.length}
            </p>
            <button onClick={onClose} aria-label="Close picture" className={btn} autoFocus>
              <X className="size-5" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <AnimatePresence mode="wait">
              <motion.img
                key={pic.key}
                src={pic.full}
                onError={(e) => {
                  if (e.currentTarget.src !== pic.src) e.currentTarget.src = pic.src;
                }}
                alt={pic.title}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`max-h-full max-w-full object-contain shadow-2xl ${pic.profile ? "rounded-3xl ring-2 ring-gold" : "rounded-xl"}`}
              />
            </AnimatePresence>
            {pics.length > 1 && (
              <>
                <button onClick={() => step(-1)} aria-label="Previous picture" className={`${btn} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}>
                  <ChevronLeft className="size-5" />
                </button>
                <button onClick={() => step(1)} aria-label="Next picture" className={`${btn} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}>
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
            <div className="min-w-0">
              <p className="truncate text-base font-medium text-white">{pic.title}</p>
              <p className="text-sm text-white/50">{pic.sub}</p>
            </div>
            <div className="flex gap-3">
              {pic.postId && (
                <button onClick={() => (play("click"), onClose(), openPost(pic.postId!))} className="btn-gold">
                  <Play className="size-4 fill-current" /> Play this clip
                </button>
              )}
              {pic.href && (
                <a href={pic.href} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  View on X <ExternalLink className="size-4" />
                </a>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
