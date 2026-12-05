/** Confetti, fireworks and gold rain. canvas-confetti loads only the first time it's needed. */
type Confetti = typeof import("canvas-confetti");

let lib: Promise<Confetti> | null = null;
const load = () => (lib ??= import("canvas-confetti").then((m) => (m.default ?? m) as unknown as Confetti));

const GOLD = ["#F5D76E", "#D4AF37", "#FFF3C4", "#8B6914", "#FFFFFF"];
const PARTY = [...GOLD, "#00C853", "#D71920"];
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export async function goldBurst(origin = { x: 0.5, y: 0.55 }) {
  const confetti = await load();
  const scale = reduced() ? 0.3 : 1;
  const base = { origin, colors: GOLD, zIndex: 200, disableForReducedMotion: false };
  confetti({ ...base, particleCount: Math.round(90 * scale), spread: 75, startVelocity: 48, scalar: 1.1 });
  confetti({ ...base, particleCount: Math.round(50 * scale), spread: 120, startVelocity: 30, shapes: ["circle"], scalar: 0.8 });
}

export async function confettiCannons() {
  const confetti = await load();
  const n = reduced() ? 30 : 110;
  confetti({ particleCount: n, angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, colors: PARTY, zIndex: 200 });
  confetti({ particleCount: n, angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, colors: PARTY, zIndex: 200 });
}

/** Fireworks bursting at random points for `ms` milliseconds. Returns a stop function. */
export function fireworks(ms = 4000): () => void {
  let stopped = false;
  const end = Date.now() + ms;
  void load().then((confetti) => {
    const step = () => {
      if (stopped || Date.now() > end) return;
      confetti({
        particleCount: reduced() ? 12 : 46,
        startVelocity: 26,
        spread: 360,
        ticks: 80,
        gravity: 0.7,
        decay: 0.92,
        scalar: 0.9,
        origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.4 },
        colors: Math.random() > 0.4 ? GOLD : PARTY,
        zIndex: 200,
      });
      window.setTimeout(step, 380 + Math.random() * 320);
    };
    step();
  });
  return () => {
    stopped = true;
  };
}

/** Gentle shower of gold falling from the top of the screen. */
export function goldRain(ms = 2500) {
  const end = Date.now() + ms;
  void load().then((confetti) => {
    const frame = () => {
      confetti({
        particleCount: 3,
        startVelocity: 0,
        ticks: 260,
        gravity: 0.5,
        origin: { x: Math.random(), y: -0.05 },
        colors: GOLD,
        shapes: ["square", "circle"],
        scalar: 0.9,
        drift: (Math.random() - 0.5) * 0.6,
        zIndex: 200,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  });
}
