/**
 * GET /api/post?id=<post id>
 * Returns the caption, thumbnail, video files and pictures of one of Owen's X posts listed in src/data/posts.ts,
 * plus his current profile photo.
 * Runs on Vercel at the edge and only answers for those posts, so it is not an open proxy.
 * Promo codes and links are stripped from captions to keep the site non-commercial.
 */
import { X_POSTS } from "../src/data/posts";

export const config = { runtime: "edge" };

const ALLOWED = new Set(X_POSTS.map((p) => p.id));

/** The token X's own embed code sends with this request. */
const token = (id: string) => ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, "");

const json = (body: unknown, status = 200, cache = "public, s-maxage=3600, stale-while-revalidate=86400") =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": status === 200 ? cache : "public, s-maxage=300" } });

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** Casino sponsors tagged in captions. Their shout-outs are dropped so the site stays non-commercial. */
const SPONSOR = /@thrill_com\b/i;

export function cleanCaption(raw: string, range?: [number, number]): string {
  const chars = Array.from(raw);
  const visible = range ? chars.slice(range[0], range[1]).join("") : raw;
  const text = decode(visible)
    .replace(/\bhttps?\S*/g, "")
    .replace(/\b(?:use\s+)?(?:promo\s+)?code\s*[:\-]?\s*["“]?[\w-]+["”]?/gi, "");
  return text
    .split("\n")
    .map((l) => l.replace(new RegExp(`\\s*${SPONSOR.source}[\\s!.]*$`, "i"), "").replace(/[ \t]{2,}/g, " ").trimEnd())
    .filter((l) => {
      const t = l.trim();
      if (!t) return true; // paragraph breaks, collapsed below
      if (/[-–—:]$/.test(t)) return false; // a label whose link was removed, e.g. "Where I Play -"
      if (SPONSOR.test(t)) return false; // a sponsor shout-out
      if (/^[a-z]{1,2}$/i.test(t)) return false; // the stub of a cut-off link
      return true;
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

interface Variant {
  bitrate?: number;
  content_type?: string;
  url?: string;
}
interface Media {
  media_url_https?: string;
  type?: string;
  original_info?: { width: number; height: number };
  video_info?: { aspect_ratio?: [number, number]; duration_millis?: number; variants?: Variant[] };
}

/** Only images on X's own image server are passed on. */
const onPbs = (u?: unknown) => (typeof u === "string" && /^https:\/\/pbs\.twimg\.com\//.test(u) ? u : null);

/** MP4 files, best quality first, plus the HLS stream if there is one. */
function videoSources(media: Media | undefined, top: { variants?: { type?: string; src?: string }[] } | undefined) {
  const variants: Variant[] = media?.video_info?.variants ?? (top?.variants ?? []).map((v) => ({ content_type: v.type, url: v.src }));
  const onX = (u?: string) => !!u && /^https:\/\/video\.twimg\.com\//.test(u);
  const mp4 = variants
    .filter((v) => v.content_type === "video/mp4" && onX(v.url))
    .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))
    .map((v) => ({ url: v.url!, bitrate: v.bitrate ?? null, res: v.url!.match(/\/(\d+)x(\d+)\//)?.slice(1).map(Number) ?? null }));
  const hls = variants.find((v) => v.content_type === "application/x-mpegURL" && onX(v.url))?.url ?? null;
  return { mp4, hls };
}

export default async function handler(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!ALLOWED.has(id)) return json({ error: "Unknown post" }, 404);
  try {
    const r = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=${token(id)}`, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; OwenFlix/1.0)" },
    });
    if (!r.ok) return json({ error: `X answered ${r.status}` }, 502);
    const t = await r.json();
    if (!t || t.__typename === "TweetTombstone") return json({ error: "Post unavailable" }, 404);
    const media: Media | undefined = t.mediaDetails?.find((m: Media) => m.type === "video" || m.type === "animated_gif") ?? t.mediaDetails?.[0];
    const { mp4, hls } = videoSources(media, t.video);
    return json({
      id,
      mp4,
      hls,
      durationMs: media?.video_info?.duration_millis ?? t.video?.durationMs ?? null,
      // X reports 0 when it has no count, so 0 is treated as unknown.
      views: typeof t.video?.viewCount === "number" && t.video.viewCount > 0 ? t.video.viewCount : null,
      text: cleanCaption(t.text ?? "", t.display_text_range),
      createdAt: t.created_at ?? null,
      thumb: media?.media_url_https ?? t.video?.poster ?? null,
      width: media?.original_info?.width ?? null,
      height: media?.original_info?.height ?? null,
      likes: typeof t.favorite_count === "number" ? t.favorite_count : null,
      replies: typeof t.conversation_count === "number" ? t.conversation_count : null,
      avatar: onPbs(t.user?.profile_image_url_https)?.replace(/_normal(\.\w+)$/, "_400x400$1") ?? null,
      photos: ((t.mediaDetails ?? []) as Media[])
        .filter((m) => m.type === "photo" && onPbs(m.media_url_https))
        .map((m) => ({ url: m.media_url_https!, width: m.original_info?.width ?? null, height: m.original_info?.height ?? null })),
    });
  } catch {
    return json({ error: "Could not reach X" }, 502);
  }
}
