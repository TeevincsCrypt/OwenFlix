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
}

type State = { status: "loading" } | { status: "ok"; data: PostData } | { status: "error" };

const cache = new Map<string, Promise<PostData | null>>();

/** Loads a post's caption and thumbnail from /api/post (Vercel). Resolves null when unavailable, e.g. in local dev. */
export function loadPost(id: string): Promise<PostData | null> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`/api/post?id=${encodeURIComponent(id)}`)
      .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : null))
      .then((d) => (d && typeof d.text === "string" ? (d as PostData) : null))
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
