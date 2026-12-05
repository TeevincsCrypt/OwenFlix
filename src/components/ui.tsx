import { Component, useEffect, useId, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { asset, OWEN } from "../config";
import { useAvatar } from "../lib/xpost";

// ---------------------------------------------------------------- Modal
export function Modal({ open, onClose, children, label, wide = false }: { open: boolean; onClose: () => void; children: ReactNode; label: string; wide?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,iframe,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus],button")?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={`relative max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-ink-2 shadow-2xl shadow-black sm:rounded-3xl gold-frame ${wide ? "sm:max-w-4xl" : "sm:max-w-2xl"}`}
            initial={{ y: 40, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 260 }}
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-gold hover:text-black">
              <X className="size-5" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------- Golden particles (canvas)
export function Particles({ density = 60, className = "", color = "245,215,110", rise = true }: { density?: number; className?: string; color?: string; rise?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.innerWidth < 640;
    const count = Math.round(density * (mobile ? 0.5 : 1) * (reduced ? 0.3 : 1));
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const parts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.4 + Math.random() * 1.9,
      vy: (rise ? -1 : 1) * (0.12 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.18,
      a: Math.random(),
      tw: 0.004 + Math.random() * 0.012,
      ph: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          p.ph += p.tw;
          if (p.y < -10) p.y = h + 10;
          if (p.y > h + 10) p.y = -10;
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }
        const alpha = 0.25 + 0.75 * Math.abs(Math.sin(p.ph)) * p.a;
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        grd.addColorStop(0, `rgba(${color},${alpha})`);
        grd.addColorStop(1, `rgba(${color},0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const onVis = () => {
      visible = !document.hidden;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density, color, rise]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}

// ---------------------------------------------------------------- Ambient glow
/** Soft warm light behind a section (replaces the old marble texture). */
export function Marble({ className = "" }: { className?: string; opacity?: number }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ background: "radial-gradient(60% 50% at 20% 0%, rgba(217,161,78,.12), transparent 70%), radial-gradient(50% 45% at 85% 100%, rgba(217,161,78,.08), transparent 70%)" }}
    />
  );
}

// ---------------------------------------------------------------- Brand
export function Logo({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {compact && <Monogram className="size-9 shrink-0" />}
      {!compact && <span className="text-xl font-semibold tracking-tight text-gold">OwenFlix</span>}
    </span>
  );
}

/** The app mark: an amber rounded square with a bold "O". */
export function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#d9a14e" />
      <circle cx="32" cy="32" r="13" fill="none" stroke="#1a1105" strokeWidth="7" />
    </svg>
  );
}

/** Owen's photo from config. Falls back to a golden crest until the file is added. */
/**
 * Owen's picture: public/images/owen.jpg if you've added one, otherwise his current X profile photo.
 * Shows `fallback` (the golden crest by default) when neither is available.
 */
export function OwenPortrait({ className = "", fallback }: { className?: string; fallback?: ReactNode }) {
  const [localFailed, setLocalFailed] = useState(!OWEN.profileImage);
  const [xFailed, setXFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const avatar = useAvatar();
  const src = !localFailed ? asset(OWEN.profileImage) : avatar && !xFailed ? avatar : null;
  const waiting = localFailed && avatar === undefined;
  if (!src && !waiting) return <>{fallback === undefined ? <Crest className={className} /> : fallback}</>;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-ink-3 to-black" />}
      {src && (
        <img
          key={src}
          src={src}
          alt={OWEN.name}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => (localFailed ? setXFailed(true) : setLocalFailed(true))}
          className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}

export function Crest({ className = "" }: { className?: string }) {
  const id = `crest${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const g = `url(#${id})`;
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#2a2008,#0a0a0a_70%)] ${className}`} role="img" aria-label="OwenSlots crest">
      <svg viewBox="0 0 200 200" className="h-[78%] w-[78%]" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbe3b8" />
            <stop offset=".4" stopColor="#f2c27a" />
            <stop offset=".7" stopColor="#d9a14e" />
            <stop offset="1" stopColor="#8a5a1f" />
          </linearGradient>
        </defs>
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <circle key={i} cx={100 + Math.cos(a) * 86} cy={108 + Math.sin(a) * 86} r={2.6} fill={g} opacity={i % 2 ? 0.5 : 1} />;
        })}
        <circle cx="100" cy="108" r="70" fill="none" stroke={g} strokeWidth="3" />
        <circle cx="100" cy="108" r="62" fill="none" stroke={g} strokeWidth="1" opacity=".5" />
        <path d="M66,46 L74,22 L88,38 L100,14 L112,38 L126,22 L134,46 Z" fill={g} />
        <text x="100" y="140" textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight="700" fontSize="92" fill={g}>
          O
        </text>
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------- Section heading
export function SectionHeading({ kicker, title, sub, align = "left", id }: { kicker: string; title: ReactNode; sub?: ReactNode; align?: "left" | "center"; id?: string }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
      className={`mb-8 sm:mb-10 ${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}
    >
      <p className="kicker">{kicker}</p>
      <h2 id={id} className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-[2rem]">
        {title}
      </h2>
      {sub && <p className="mt-3 text-sm leading-relaxed text-white/55 sm:text-base">{sub}</p>}
    </motion.header>
  );
}

export function Disclaimer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-xs leading-relaxed tracking-wide text-white/45 ${className}`}>{children}</p>;
}

// ---------------------------------------------------------------- Error boundary
export class SafeSection extends Component<{ children: ReactNode; name: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.name}]`, error, info.componentStack);
  }
  render() {
    if (this.state.failed)
      return (
        <div className="container-x py-16 text-center text-muted">
          <p className="kicker">Intermission</p>
          <p className="mt-3">The {this.props.name} is taking a short break. Everything else is still running.</p>
        </div>
      );
    return this.props.children;
  }
}
