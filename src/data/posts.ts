/**
 * Owen's video posts on X, newest first. Add a post by pasting its ID (the number after /status/).
 * `date` is decoded from the post ID itself (X IDs contain the posting time, in UTC).
 * Captions and thumbnails load live from X on the deployed site (see api/post.ts).
 * `title` is optional: set it to override the caption on the tile.
 */
export interface XPost {
  id: string;
  date: string;
  title?: string;
}

export const X_POSTS: XPost[] = [
  { id: "2128959643317584342", date: "2026-12-04T21:08:00Z" },
  { id: "2128771243562369530", date: "2026-12-04T08:39:00Z" },
  { id: "2128229137680912873", date: "2026-12-02T20:45:00Z" },
  { id: "2128054893147541981", date: "2026-12-02T09:13:00Z" },
  { id: "2127896474222535068", date: "2026-12-01T22:43:00Z" },
  { id: "2125212070216122748", date: "2026-11-24T12:56:00Z" },
  { id: "2124776400070799501", date: "2026-11-23T08:05:00Z" },
  { id: "2120346666586845365", date: "2026-11-11T02:43:00Z" },
  { id: "2117369720647422128", date: "2026-11-02T21:34:00Z" },
  { id: "2117048067904172074", date: "2026-11-02T00:16:00Z" },
];

export const postUrl = (id: string) => `https://x.com/owenslots/status/${id}`;

export const formatPostDate = (iso: string, withYear = true) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
