import { useEffect, useState } from "react";

export interface PostData {
  id: string;
  text: string;
  createdAt: string | null;
  thumb: string | null;
  width: number | null;
  height: number | null;
  likes: number | null;
  replies: number | null;
  /** Playable MP4 files on X's video server, best quality first. */
  mp4: { url: string; bitrate: number | null; res: number[] | null }[];
  hls: string | null;
  durationMs: number | null;
  views: number | null;
}

type State = { status: "loading" } | { status: "ok"; data: PostData } | { status: "error" };

const cache = new Map<string, Promise<PostData | null>>();

/** Loads a post's caption and thumbnail from /api/post (Vercel). Resolves null when unavailable, e.g. in local dev. */
export function loadPost(id: string): Promise<PostData | null> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/api/post?id=${encodeURIComponent(id)}`)
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : null))
      .then((d) => (d && typeof d.text === "string" ? ({ mp4: [], hls: null, durationMs: null, views: null, ...d } as PostData) : null))
      .catch(() => null);
    cache.set(id, p);
  }
  return p;
}

export function usePost(id: string): State {
  const [s, setS] = useState<State>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    void loadPost(id).then((d) => alive && setS(d ? { status: "ok", data: d } : { status: "error" }));
    return () => {
      alive = false;
    };
  }, [id]);
  return s;
}

/** First line of a caption, trimmed for a tile or headline. */
export function headline(text: string, max = 70) {
  const line = text.split("\n").find((l) => l.trim()) ?? "";
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line;
}

/** 31033 → "0:31" */
export function formatDuration(ms: number | null) {
  if (!ms) return "";
  const t = Math.round(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

/** 15234 → "15.2K" */
export const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
