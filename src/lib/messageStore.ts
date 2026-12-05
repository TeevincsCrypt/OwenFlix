/**
 * Birthday message storage.
 *
 * This is the LOCAL DEMO version: messages are saved in this browser's localStorage,
 * so each visitor only sees their own. To share messages between everyone, swap
 * `localStore` for a hosted store (Supabase, Firebase or a small API) that implements
 * the same `MessageStore` interface. Keep the moderation step server-side as well:
 * save new rows as status "pending" and show only "approved" ones.
 */
import { store } from "./storage";
import { moderate, type ModerationResult } from "./moderation";

export interface BirthdayMessage {
  id: string;
  name: string;
  text: string;
  createdAt: number;
  status: "approved" | "pending";
}

export interface MessageStore {
  list(): Promise<BirthdayMessage[]>;
  add(input: { name: string; text: string; honeypot: string; openedAt: number }): Promise<ModerationResult & { message?: BirthdayMessage }>;
  clear(): Promise<void>;
}

const KEY = "wall";
const RATE_KEY = "wall-rate";
const COOLDOWN_MS = 20_000;
const DAILY_LIMIT = 10;

export const localStore: MessageStore = {
  async list() {
    return store.get<BirthdayMessage[]>(KEY, []).filter((m) => m.status === "approved");
  },

  async add({ name, text, honeypot, openedAt }) {
    // Spam protection: honeypot field, too-fast submits, cooldown, daily cap, duplicates.
    if (honeypot.trim()) return { ok: false, reason: "Message blocked." };
    if (Date.now() - openedAt < 1500) return { ok: false, reason: "That was fast! Give it a second and try again." };

    const rate = store.get<number[]>(RATE_KEY, []).filter((t) => Date.now() - t < 86_400_000);
    const last = rate[rate.length - 1] ?? 0;
    if (Date.now() - last < COOLDOWN_MS) {
      const wait = Math.ceil((COOLDOWN_MS - (Date.now() - last)) / 1000);
      return { ok: false, reason: `Slow mode is on. Try again in ${wait}s.` };
    }
    if (rate.length >= DAILY_LIMIT) return { ok: false, reason: "You've hit today's message limit. Thank you for the love!" };

    const result = moderate(name, text);
    if (!result.ok) return result;

    const all = store.get<BirthdayMessage[]>(KEY, []);
    if (all.some((m) => m.text.toLowerCase() === result.text.toLowerCase())) return { ok: false, reason: "That exact message is already on the wall." };

    const message: BirthdayMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: result.name,
      text: result.text,
      createdAt: Date.now(),
      status: "approved", // local demo: approved once it passes the filters
    };
    store.set(KEY, [...all, message].slice(-100));
    store.set(RATE_KEY, [...rate, Date.now()]);
    return { ...result, message };
  },

  async clear() {
    store.set(KEY, []);
  },
};

export const messageStore: MessageStore = localStore;
