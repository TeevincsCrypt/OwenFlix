/**
 * Lightweight client-side moderation for birthday messages.
 * It catches the obvious problems; any shared/hosted version must re-check on the server.
 */
export type ModerationResult = { ok: true; name: string; text: string } | { ok: false; reason: string };

// Kept short and generic on purpose. Extend it as needed.
/** Blocked wherever they appear, even inside another word. */
const ANYWHERE = ["fuck", "shit", "bitch", "nigga", "retard", "whore", "bastard", "onlyfans", "airdrop"];
/** Blocked only at the start of a word, so "Scunthorpe", "peacock" or "grape" stay fine. */
const WORD_START = ["cunt", "cock", "dick", "pussy", "slut", "fag", "rape", "nazi", "porn", "kys", "crypto", "deposit", "referral"];
/** Blocked as phrases. */
const PHRASES = ["kill yourself", "free money", "promo code"];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i" };

/**
 * Lowercases, undoes leetspeak, squashes 3+ repeated letters ("fuuuck" becomes "fuck") and
 * joins runs of single letters ("f u c k" becomes "fuck") into one word.
 */
function words(s: string): string[] {
  const raw = s
    .toLowerCase()
    .replace(/[013457@$!]/g, (c) => LEET[c] ?? c)
    .replace(/[^a-z]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  const out: string[] = [];
  let run = "";
  for (const t of raw) {
    if (t.length === 1) {
      run += t;
      continue;
    }
    if (run) out.push(run);
    run = "";
    out.push(t);
  }
  if (run) out.push(run);
  return out.map((w) => w.replace(/(.)\1{2,}/g, "$1"));
}

const clean = (s: string) =>
  s
    .normalize("NFKC")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ")
    .replace(/(.)\1{7,}/g, "$1$1$1$1$1$1$1") // OWENNNNNNNNNNNNNN → keep it fun, cap the spam
    .trim();

function isBlocked(text: string) {
  const w = words(text);
  const joined = ` ${w.join(" ")} `;
  return (
    w.some((x) => ANYWHERE.some((b) => x.includes(b)) || WORD_START.some((b) => x.startsWith(b))) ||
    PHRASES.some((p) => joined.includes(` ${p} `) || joined.replace(/ /g, "").includes(p.replace(/ /g, "")))
  );
}

export function moderate(rawName: string, rawText: string): ModerationResult {
  const name = clean(rawName).slice(0, 24) || "Anonymous fan";
  const text = clean(rawText);

  if (text.length < 2) return { ok: false, reason: "Write a little more first." };
  if (text.length > 160) return { ok: false, reason: "Keep it under 160 characters." };
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|xyz|ru|tv|co|me|link|bet|casino)\b)/i.test(`${name} ${text}`))
    return { ok: false, reason: "Links aren't allowed in birthday messages." };
  if (/@\w{3,}|discord\.gg|t\.me/i.test(text)) return { ok: false, reason: "Please keep handles and invites out of messages." };

  if (isBlocked(`${name} ${text}`))
    return { ok: false, reason: "Let's keep it a celebration. Please rephrase that." };

  const letters = text.replace(/[^\p{L}\p{N}]/gu, "");
  if (letters.length === 0 && text.length > 12) return { ok: false, reason: "Add a few words alongside the emojis." };

  return { ok: true, name, text };
}
