import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Crown, Gem, Send, ShieldCheck, Star, Sword } from "lucide-react";
import { PosterArt } from "./PosterArt";
import { Disclaimer, SectionHeading } from "./ui";
import { CHAT_SEED, type ChatSeed } from "../data/messages";
import { MOVIES } from "../data/movies";
import { messageStore, type BirthdayMessage } from "../lib/messageStore";
import { useSound } from "../lib/sound";
import { goldBurst } from "../lib/celebrate";

interface Line extends ChatSeed {
  key: string;
  mine?: boolean;
}

const BADGES = { vip: { Icon: Gem, c: "text-[#9fe8ff]" }, og: { Icon: Crown, c: "text-gold-bright" }, mod: { Icon: Sword, c: "text-casino" }, sub: { Icon: Star, c: "text-[#ff9ec0]" } };

function ChatLine({ l }: { l: Line }) {
  const B = l.badge ? BADGES[l.badge] : null;
  return (
    <motion.li layout initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className={`rounded-lg px-2.5 py-1.5 text-[0.86rem] leading-snug ${l.mine ? "bg-gold/15 ring-1 ring-gold/40" : "hover:bg-white/5"}`}>
      {B && <B.Icon className={`mr-1 inline size-3.5 -translate-y-px ${B.c}`} aria-label={l.badge} />}
      <span className="font-semibold" style={{ color: l.color }}>
        {l.user}
      </span>
      <span className="text-white/40">: </span>
      <span className="break-words text-white/90">{l.text}</span>
    </motion.li>
  );
}

export default function ChatReplay() {
  const [lines, setLines] = useState<Line[]>([]);
  const [wall, setWall] = useState<BirthdayMessage[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [trap, setTrap] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const openedAt = useRef(Date.now());
  const listRef = useRef<HTMLUListElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { margin: "-20% 0px" });
  const seedIdx = useRef(0);
  const { play } = useSound();
  const [scene, setScene] = useState(0);

  useEffect(() => {
    void messageStore.list().then(setWall);
  }, []);

  // Messages arrive gradually like a live chat, but only while the section is on screen.
  useEffect(() => {
    if (!inView) return;
    let id: number;
    const push = () => {
      const s = CHAT_SEED[seedIdx.current % CHAT_SEED.length];
      seedIdx.current++;
      setLines((l) => [...l.slice(-40), { ...s, key: `s${seedIdx.current}` }]);
      id = window.setTimeout(push, 700 + Math.random() * 1500);
    };
    id = window.setTimeout(push, 300);
    return () => clearTimeout(id);
  }, [inView]);

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => setScene((s) => (s + 1) % MOVIES.length), 5000);
    return () => clearInterval(id);
  }, [inView]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await messageStore.add({ name, text, honeypot: trap, openedAt: openedAt.current });
    setBusy(false);
    if (!res.ok) {
      setStatus({ ok: false, msg: res.reason });
      play("click");
      return;
    }
    const m = res.message!;
    setWall((w) => [...w, m]);
    setLines((l) => [...l.slice(-40), { user: m.name, text: m.text, color: "#F5D76E", badge: "vip", key: m.id, mine: true }]);
    setText("");
    setStatus({ ok: true, msg: "Message posted. Owen will love it." });
    play("coin");
    void goldBurst({ x: 0.75, y: 0.7 });
  };

  const m = MOVIES[scene];

  return (
    <section ref={sectionRef} id="chat" className="section" aria-labelledby="chat-title">
      <div className="container-x">
        <SectionHeading id="chat-title" kicker="The community chat replay" title={<>&ldquo;The chat <span className="text-gold">never forgets.</span>&rdquo;</>} sub="A simulated replay of the energy that comes with every stream. Then add your own birthday message." />

        <div className="grid overflow-hidden rounded-3xl border border-white/10 bg-ink-2 lg:grid-cols-[1.6fr_1fr]">
          {/* "Stream" */}
          <div className="relative aspect-video bg-black lg:aspect-auto lg:min-h-[30rem]">
            <AnimatePresence mode="sync">
              <motion.div key={m.id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4 }}>
                <PosterArt art={m.art} palette={m.palette} variant="landscape" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
            <div className="absolute left-4 top-4 flex items-center gap-2">
              <span className="rounded bg-casino px-2 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.2em] text-black">REPLAY</span>
              <span className="rounded bg-black/60 px-2 py-0.5 text-xs text-white/80 backdrop-blur">Birthday Special</span>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <p className="font-display text-xs tracking-[0.3em] text-gold-bright">NOW SHOWING</p>
              <p className="font-display text-xl font-bold tracking-wide sm:text-2xl">{m.title}</p>
            </div>
          </div>

          {/* Chat */}
          <div className="flex h-[30rem] flex-col border-t border-white/10 lg:h-auto lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="font-display text-xs font-bold tracking-[0.25em]">STREAM CHAT</p>
              <span className="flex items-center gap-1.5 text-[0.65rem] text-white/50">
                <span className="size-1.5 animate-pulse rounded-full bg-casino" /> simulated replay
              </span>
            </div>
            <ul ref={listRef} className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto p-2" aria-live="off" aria-label="Chat messages">
              {lines.map((l) => (
                <ChatLine key={l.key} l={l} />
              ))}
            </ul>
            <form onSubmit={submit} className="border-t border-white/10 p-3">
              <div className="flex gap-2">
                <label className="sr-only" htmlFor="chat-name">
                  Your name
                </label>
                <input id="chat-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Name (optional)" autoComplete="nickname" className="w-[38%] min-w-0 rounded-lg border border-white/10 bg-black/50 px-3 py-2.5 text-sm outline-none placeholder:text-white/35 focus:border-gold" />
                <label className="sr-only" htmlFor="chat-text">
                  Birthday message
                </label>
                <input id="chat-text" value={text} onChange={(e) => (setText(e.target.value), setStatus(null))} maxLength={160} required placeholder="Send a birthday message…" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/50 px-3 py-2.5 text-sm outline-none placeholder:text-white/35 focus:border-gold" />
              </div>
              {/* Honeypot: hidden from people, tempting for bots */}
              <input tabIndex={-1} aria-hidden autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className={`min-h-[1rem] text-xs ${status ? (status.ok ? "text-casino" : "text-[#ff8a80]") : "text-white/35"}`} role="status">
                  {status?.msg ?? `${text.length}/160 · slow mode 20s`}
                </p>
                <button disabled={busy || !text.trim()} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-casino px-4 py-2 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-40">
                  <Send className="size-4" /> Chat
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Birthday wall */}
        <div className="mt-12">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h3 className="font-display text-xl font-bold tracking-wide">The Birthday Wall</h3>
            <p className="flex items-center gap-1.5 text-xs text-white/45">
              <ShieldCheck className="size-4 text-casino" /> Filtered for links, spam and bad language before posting
            </p>
          </div>
          {wall.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-gold/25 p-8 text-center text-white/50">Be the first to leave a message on the wall.</p>
          ) : (
            <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
              <AnimatePresence>
                {wall
                  .slice()
                  .reverse()
                  .map((w) => (
                    <motion.li key={w.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-4 break-inside-avoid">
                      <div className="relative rounded-2xl rounded-bl-sm bg-gradient-to-br from-gold/20 via-gold/5 to-transparent p-4 gold-frame">
                        <p className="font-serif text-lg leading-snug text-white">{w.text}</p>
                        <p className="mt-2 text-xs tracking-wide text-gold-bright">— {w.name}</p>
                      </div>
                    </motion.li>
                  ))}
              </AnimatePresence>
            </ul>
          )}
          <Disclaimer className="mt-4">
            Local demo: messages are saved in this browser only, so each visitor sees their own. Chat usernames above are made up for the replay. To share one wall between everyone, connect a hosted store in <code className="text-gold/80">src/lib/messageStore.ts</code> (instructions are in that file).
          </Disclaimer>
        </div>
      </div>
    </section>
  );
}
