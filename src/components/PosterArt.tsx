import { memo, useId, useMemo, type ReactNode } from "react";
import type { ArtKey, Palette } from "../data/art";
import { hash, seeded } from "../lib/storage";

/**
 * Original, code-drawn poster artwork. Every motif lives in a 400×400 space and is
 * placed inside portrait (2:3), landscape (16:9) or square frames.
 */

type Variant = "portrait" | "landscape" | "square" | "wide";
const DIMS: Record<Variant, [number, number]> = { portrait: [300, 450], landscape: [480, 270], square: [400, 400], wide: [960, 400] };

interface Ctx {
  g: (name: string) => string;
  p: Palette;
  r: () => number;
}

// ---------- shape helpers ----------
const star = (cx: number, cy: number, R: number, points = 5, inner = 0.45) => {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? R * inner : R;
    const a = (Math.PI / points) * i - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }
  return d + "Z";
};
const sparkle = (cx: number, cy: number, R: number) => star(cx, cy, R, 4, 0.22);
const diamond = (cx: number, cy: number, w: number, h = w * 1.3) => `M${cx},${cy - h / 2}L${cx + w / 2},${cy}L${cx},${cy + h / 2}L${cx - w / 2},${cy}Z`;
const crown = (cx: number, cy: number, w: number) => {
  const h = w * 0.62;
  const l = cx - w / 2;
  return `M${l},${cy}L${l + w * 0.06},${cy - h}L${l + w * 0.3},${cy - h * 0.45}L${cx},${cy - h * 1.15}L${l + w * 0.7},${cy - h * 0.45}L${l + w * 0.94},${cy - h}L${l + w},${cy}Z`;
};
const ring = (n: number, cx: number, cy: number, r: number, from = 0, to = Math.PI * 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = from + ((to - from) * i) / (to - from >= Math.PI * 2 - 0.001 ? n : n - 1);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  });

function Bulbs({ pts, c, r = 5 }: { pts: (readonly [number, number])[]; c: Ctx; r?: number }) {
  return (
    <g>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r * 2.6} fill={c.p.glow} opacity={0.18} />
          <circle cx={x} cy={y} r={r} fill={c.g("gold")} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#fff" opacity={0.8} />
        </g>
      ))}
    </g>
  );
}

function Sparkles({ c, n = 6, area = [40, 40, 360, 360] }: { c: Ctx; n?: number; area?: number[] }) {
  return (
    <g fill={c.p.glow}>
      {Array.from({ length: n }, (_, i) => {
        const x = area[0] + c.r() * (area[2] - area[0]);
        const y = area[1] + c.r() * (area[3] - area[1]);
        return <path key={i} d={sparkle(x, y, 5 + c.r() * 9)} opacity={0.5 + c.r() * 0.5} />;
      })}
    </g>
  );
}

// ---------- motifs ----------
const MOTIFS: Record<ArtKey, (c: Ctx) => ReactNode> = {
  spotlight: (c) => (
    <>
      <path d="M200,-60 L90,400 L310,400 Z" fill={c.p.glow} opacity={0.07} />
      <circle cx={200} cy={190} r={125} fill={c.p.glow} opacity={0.28} filter={c.g("blur")} />
      <Bulbs pts={ring(28, 200, 190, 150)} c={c} r={4.5} />
      <path d={crown(200, 112, 74)} fill={c.g("gold")} stroke="#fbe3b8" strokeWidth={1} />
      <circle cx={200} cy={56} r={4} fill="#fff" />
      <circle cx={200} cy={170} r={38} fill="#060606" stroke={c.g("gold")} strokeWidth={2} />
      <path d="M108,340 Q116,246 200,236 Q284,246 292,340 Z" fill="#060606" stroke={c.g("gold")} strokeWidth={2} />
      <path d="M158,168 A42,42 0 0 1 242,168" fill="none" stroke={c.g("gold")} strokeWidth={6} strokeLinecap="round" />
      <rect x={150} y={160} width={14} height={28} rx={6} fill={c.g("gold")} />
      <rect x={236} y={160} width={14} height={28} rx={6} fill={c.g("gold")} />
      <path d="M158,186 Q166,214 194,210" fill="none" stroke={c.g("gold")} strokeWidth={3} strokeLinecap="round" />
      <circle cx={197} cy={209} r={5} fill={c.g("gold")} />
      <rect x={120} y={330} width={160} height={10} rx={5} fill={c.g("gold")} opacity={0.8} />
    </>
  ),

  vault: (c) => (
    <>
      <circle cx={200} cy={200} r={170} fill={c.p.glow} opacity={0.18} filter={c.g("blur")} />
      <circle cx={200} cy={200} r={152} fill="#141414" stroke={c.g("gold")} strokeWidth={6} />
      <circle cx={200} cy={200} r={128} fill="none" stroke="#2a2a2a" strokeWidth={12} />
      {ring(18, 200, 200, 140).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={5} fill={c.g("gold")} />
      ))}
      <circle cx={200} cy={200} r={108} fill={c.g("steel")} />
      <circle cx={200} cy={200} r={80} fill="none" stroke={c.g("gold")} strokeWidth={7} />
      {ring(6, 200, 200, 80).map(([x, y], i) => (
        <line key={i} x1={200} y1={200} x2={x} y2={y} stroke={c.g("gold")} strokeWidth={8} strokeLinecap="round" />
      ))}
      <circle cx={200} cy={200} r={24} fill={c.g("gold")} stroke="#fbe3b8" />
      {ring(6, 200, 200, 186, -Math.PI / 2).map(([x, y], i) => (
        <g key={i} filter={c.g("soft")}>
          <path d={i % 2 ? diamond(x, y, 16) : star(x, y, 11)} fill={c.p.glow} />
        </g>
      ))}
      {ring(6, 200, 200, 186, -Math.PI / 2).map(([x, y], i) => (
        <path key={i} d={i % 2 ? diamond(x, y, 12) : star(x, y, 8)} fill="#fff8de" />
      ))}
    </>
  ),

  jackpot: (c) => (
    <>
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} d="M200,210 L188,-200 L212,-200 Z" fill={c.p.glow} opacity={0.08} transform={`rotate(${i * 20} 200 210)`} />
      ))}
      <circle cx={200} cy={205} r={150} fill={c.p.glow} opacity={0.2} filter={c.g("blur")} />
      <Bulbs pts={ring(13, 200, 215, 155, Math.PI * 1.1, Math.PI * 1.9)} c={c} r={5} />
      <rect x={64} y={130} width={272} height={150} rx={20} fill="#0a0a0a" stroke={c.g("gold")} strokeWidth={6} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={84 + i * 82} y={150} width={68} height={110} rx={10} fill="#f6efd9" />
          <text x={118 + i * 82} y={228} textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight={700} fontSize={70} fill="#d71920" stroke="#8a5a1f" strokeWidth={2}>
            7
          </text>
        </g>
      ))}
      <rect x={70} y={202} width={260} height={3} fill="#d71920" opacity={0.6} />
      {[[90, 330], [140, 352], [255, 340], [310, 360], [200, 365]].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={16} ry={6} fill="#8a5a1f" />
          <ellipse cx={x} cy={y - 3} rx={16} ry={6} fill={c.g("gold")} />
        </g>
      ))}
    </>
  ),

  highway: (c) => (
    <>
      <rect x={-200} y={0} width={800} height={235} fill={c.g("fire")} opacity={0.75} />
      <circle cx={200} cy={222} r={110} fill={c.p.glow} opacity={0.4} filter={c.g("blur")} />
      <circle cx={200} cy={222} r={62} fill={c.p.glow} />
      <path d="M-200,235 L-150,190 L-110,215 L-60,160 L-20,210 L30,150 L70,205 L110,170 L150,212 L250,212 L290,165 L330,205 L370,145 L420,210 L470,170 L520,215 L600,180 L600,235 Z" fill={c.p.accent} opacity={0.9} />
      <path d="M-200,235 L-140,210 L-80,225 L-20,195 L40,225 L110,205 L160,228 L240,228 L290,206 L350,225 L410,198 L470,225 L600,210 L600,235 Z" fill="#ff9f1a" opacity={0.85} />
      <rect x={-200} y={234} width={800} height={200} fill="#070303" />
      <path d="M194,236 L206,236 L340,410 L60,410 Z" fill="#181212" />
      <path d="M194,236 L60,410 M206,236 L340,410" stroke={c.g("gold")} strokeWidth={3} filter={c.g("soft")} />
      <path d="M194,236 L60,410 M206,236 L340,410" stroke="#fbe3b8" strokeWidth={1.2} />
      {[244, 256, 272, 294, 324, 364].map((y, i) => {
        const w = 1 + i * 1.6;
        const h = 4 + i * 4.5;
        return <rect key={i} x={200 - w / 2} y={y} width={w} height={h} fill={c.p.glow} />;
      })}
      {[248, 262, 282, 310, 348, 396].map((y, i) => {
        const off = ((y - 236) / 174) * 140 + 16;
        return (
          <g key={i}>
            <circle cx={200 - off} cy={y - 6 - i * 2} r={2 + i * 1.2} fill={c.p.glow} />
            <circle cx={200 + off} cy={y - 6 - i * 2} r={2 + i * 1.2} fill={c.p.glow} />
          </g>
        );
      })}
    </>
  ),

  apocalypse: (c) => (
    <>
      <ellipse cx={200} cy={250} rx={240} ry={90} fill={c.p.glow} opacity={0.35} filter={c.g("blur")} />
      {[[330, 20, 230, 140], [380, 60, 300, 150], [120, 10, 60, 90]].map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.p.glow} strokeWidth={3 - i * 0.6} opacity={0.75} strokeLinecap="round" />
          <circle cx={x2} cy={y2} r={4 - i} fill="#fff8de" />
        </g>
      ))}
      <path d="M-200,300 L-200,250 L-170,250 L-170,220 L-140,220 L-140,260 L-100,260 L-100,190 L-80,180 L-60,190 L-60,265 L-20,265 L-20,230 L10,230 L10,200 L20,195 L30,200 L30,270 L60,270 L60,215 L90,215 L90,240 L120,240 L120,170 L130,160 L140,170 L140,260 L170,260 L170,225 L210,225 L210,260 L240,260 L240,185 L262,165 L280,185 L280,268 L310,268 L310,228 L340,228 L340,200 L365,200 L365,262 L400,262 L400,236 L430,236 L430,205 L460,205 L460,270 L600,270 L600,300 Z" fill="#050202" />
      <circle cx={200} cy={560} r={300} fill="#120604" stroke={c.p.accent} strokeWidth={2} />
      <g stroke={c.p.glow} fill="none" strokeLinecap="round">
        <path d="M200,262 L190,300 L215,330 L200,380 L220,420" strokeWidth={4} filter={c.g("soft")} />
        <path d="M200,262 L190,300 L215,330 L200,380 L220,420" strokeWidth={1.5} stroke="#fbe3b8" />
        <path d="M120,276 L140,310 L120,345 L150,400" strokeWidth={3} filter={c.g("soft")} />
        <path d="M290,278 L270,315 L300,350 L280,400" strokeWidth={3} filter={c.g("soft")} />
        <path d="M60,300 L80,330 L70,370" strokeWidth={2} opacity={0.7} />
        <path d="M345,300 L330,330 L350,375" strokeWidth={2} opacity={0.7} />
      </g>
      <Sparkles c={c} n={10} area={[20, 60, 380, 260]} />
    </>
  ),

  portal: (c) => (
    <>
      <circle cx={200} cy={185} r={165} fill={c.p.accent} opacity={0.25} filter={c.g("blur")} />
      {[150, 128, 106, 86, 66].map((r, i) => (
        <ellipse
          key={i}
          cx={200}
          cy={185}
          rx={r}
          ry={r * 1.08}
          fill="none"
          stroke={i % 2 ? c.p.accent : c.g("gold")}
          strokeWidth={6 - i * 0.8}
          strokeDasharray={i % 2 ? "40 18 6 18" : "120 20"}
          opacity={0.95 - i * 0.12}
          transform={`rotate(${i * 37} 200 185)`}
        />
      ))}
      <circle cx={200} cy={185} r={58} fill={c.g("core")} />
      <circle cx={200} cy={185} r={22} fill="#fff" opacity={0.9} filter={c.g("soft")} />
      {Array.from({ length: 40 }, (_, i) => {
        const a = c.r() * Math.PI * 2;
        const rr = 70 + c.r() * 110;
        return <circle key={i} cx={200 + Math.cos(a) * rr} cy={185 + Math.sin(a) * rr * 1.08} r={0.8 + c.r() * 2.2} fill={i % 3 ? c.p.glow : "#fff"} opacity={0.4 + c.r() * 0.6} />;
      })}
      <ellipse cx={200} cy={372} rx={120} ry={12} fill={c.p.glow} opacity={0.25} filter={c.g("soft")} />
      <path d="M200,330 m-7,0 a7,7 0 1,0 14,0 a7,7 0 1,0 -14,0 M190,342 L210,342 L214,372 L206,372 L203,356 L197,356 L194,372 L186,372 Z" fill="#050505" />
    </>
  ),

  midas: (c) => (
    <>
      <circle cx={200} cy={170} r={150} fill={c.p.glow} opacity={0.25} filter={c.g("blur")} />
      {[52, 312].map((x) => (
        <g key={x}>
          <rect x={x - 6} y={70} width={48} height={14} fill={c.g("gold")} />
          <rect x={x} y={84} width={36} height={256} fill={c.g("goldH")} opacity={0.85} />
          {[8, 18, 28].map((dx) => (
            <line key={dx} x1={x + dx} y1={88} x2={x + dx} y2={336} stroke="#8a5a1f" strokeWidth={2} />
          ))}
          <rect x={x - 6} y={338} width={48} height={14} fill={c.g("gold")} />
        </g>
      ))}
      <path d="M120,300 Q126,228 200,220 Q274,228 280,300 Z" fill={c.g("gold")} />
      <rect x={186} y={200} width={28} height={30} fill={c.g("gold")} />
      <ellipse cx={200} cy={168} rx={40} ry={46} fill={c.g("gold")} />
      <path d="M168,150 Q200,112 232,150" fill="none" stroke="#fbe3b8" strokeWidth={2} opacity={0.7} />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <ellipse cx={156 + i * 2} cy={190 - i * 12} rx={9} ry={4} fill="#8a5a1f" transform={`rotate(${-50 + i * 8} ${156 + i * 2} ${190 - i * 12})`} />
          <ellipse cx={244 - i * 2} cy={190 - i * 12} rx={9} ry={4} fill="#8a5a1f" transform={`rotate(${50 - i * 8} ${244 - i * 2} ${190 - i * 12})`} />
        </g>
      ))}
      <rect x={130} y={300} width={140} height={20} fill={c.g("gold")} />
      <rect x={140} y={320} width={120} height={36} fill={c.g("goldH")} />
      <Sparkles c={c} n={9} area={[90, 60, 310, 330]} />
    </>
  ),

  three: (c) => (
    <>
      <path d="M110,380 L110,200 A90,90 0 0 1 290,200 L290,380 Z" fill={c.g("door")} stroke={c.g("gold")} strokeWidth={5} />
      <path d="M130,380 L130,205 A70,70 0 0 1 270,205 L270,380 Z" fill="none" stroke={c.g("gold")} strokeWidth={1.5} opacity={0.6} />
      {[[200, 170], [160, 238], [240, 238]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 6},${y} L${x - 40},380 L${x + 40},380 L${x + 6},${y} Z`} fill={c.p.glow} opacity={0.08} />
          <circle cx={x} cy={y} r={34} fill={c.p.glow} opacity={0.35} filter={c.g("blur")} />
          <circle cx={x} cy={y} r={15} fill={c.g("core")} />
        </g>
      ))}
      <ellipse cx={200} cy={382} rx={150} ry={10} fill={c.p.glow} opacity={0.3} filter={c.g("soft")} />
      <path d="M200,338 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 M191,348 L209,348 L212,378 L188,378 Z" fill="#050505" />
      <Sparkles c={c} n={6} area={[60, 40, 340, 140]} />
    </>
  ),

  community: (c) => (
    <>
      <circle cx={200} cy={210} r={160} fill={c.p.accent} opacity={0.2} filter={c.g("blur")} />
      {[
        [40, 60, 120, "#f2c27a"],
        [250, 40, 110, "#00c853"],
        [70, 112, 90, "#ffffff"],
        [262, 98, 96, "#f2c27a"],
        [150, 20, 100, "#ffffff"],
      ].map(([x, y, w, col], i) => (
        <g key={i} opacity={0.92 - i * 0.08}>
          <rect x={x as number} y={y as number} width={w as number} height={34} rx={12} fill="#0d0d0d" stroke={col as string} strokeWidth={2} />
          <circle cx={(x as number) + 16} cy={(y as number) + 17} r={7} fill={col as string} />
          <rect x={(x as number) + 30} y={(y as number) + 11} width={(w as number) * 0.55} height={5} rx={2.5} fill={col as string} opacity={0.9} />
          <rect x={(x as number) + 30} y={(y as number) + 20} width={(w as number) * 0.35} height={4} rx={2} fill="#fff" opacity={0.4} />
        </g>
      ))}
      <rect x={84} y={160} width={232} height={146} rx={12} fill="#0b0b0b" stroke={c.g("gold")} strokeWidth={5} />
      <rect x={96} y={172} width={208} height={122} rx={6} fill={c.g("screen")} />
      <path d={`M185,212 L225,233 L185,254 Z`} fill="#fff" opacity={0.9} />
      <rect x={185} y={306} width={30} height={30} fill="#111" />
      <rect x={140} y={334} width={120} height={10} rx={5} fill={c.g("gold")} />
      <rect x={60} y={356} width={280} height={22} rx={6} fill="#0d0d0d" stroke={c.p.accent} strokeWidth={1.5} />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={68 + i * 20.5} y={362} width={16} height={10} rx={2} fill={c.p.accent} opacity={0.35 + (i % 3) * 0.15} />
      ))}
      <rect x={330} y={210} width={22} height={50} rx={11} fill={c.g("gold")} />
      <path d="M322,248 Q341,282 360,248 M341,268 L341,300 M326,300 L356,300" stroke={c.g("gold")} strokeWidth={4} fill="none" strokeLinecap="round" />
    </>
  ),

  sunrise: (c) => (
    <>
      <rect x={-200} y={60} width={800} height={210} fill={c.g("fire")} opacity={0.6} />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d="M200,262 L196,40 L204,40 Z" fill={c.p.glow} opacity={0.25} transform={`rotate(${-78 + i * 12} 200 262)`} />
      ))}
      <circle cx={200} cy={262} r={150} fill={c.p.glow} opacity={0.35} filter={c.g("blur")} />
      <circle cx={200} cy={262} r={84} fill={c.g("gold")} />
      {(() => {
        const out: ReactNode[] = [];
        let x = -200;
        let k = 0;
        while (x < 600) {
          const w = 18 + c.r() * 30;
          const h = 30 + c.r() * (Math.abs(x - 200) < 80 ? 50 : 140);
          out.push(<rect key={`b${k}`} x={x} y={270 - h} width={w} height={h + 2} fill="#08060a" />);
          for (let wy = 270 - h + 8; wy < 262; wy += 10)
            for (let wx = x + 4; wx < x + w - 4; wx += 7) if (c.r() > 0.72) out.push(<rect key={`w${k}-${wx}-${wy}`} x={wx} y={wy} width={3} height={4} fill={c.p.glow} opacity={0.75} />);
          x += w + 2;
          k++;
        }
        return out;
      })()}
      <rect x={-200} y={270} width={800} height={140} fill="#060407" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={200 - (70 - i * 6)} y={282 + i * 12} width={(70 - i * 6) * 2} height={3} rx={1.5} fill={c.p.glow} opacity={0.65 - i * 0.06} />
      ))}
    </>
  ),

  stairs: (c) => (
    <>
      <rect x={244} y={40} width={84} height={130} rx={4} fill={c.p.glow} opacity={0.5} filter={c.g("blur")} />
      <rect x={254} y={50} width={64} height={112} rx={3} fill={c.g("core")} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = 40 + i * 30;
        const y = 360 - i * 26;
        return (
          <g key={i}>
            <path d={`M${x},${y} L${x + 120},${y} L${x + 120},${y + 26} L${x},${y + 26} Z`} fill="#0d0b08" stroke={c.g("gold")} strokeWidth={1.5} />
            <line x1={x} y1={y} x2={x + 120} y2={y} stroke="#fbe3b8" strokeWidth={2} opacity={0.5 + i * 0.06} />
          </g>
        );
      })}
      <path d="M90,346 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 M82,356 L98,356 L100,384 L80,384 Z" fill="#050505" />
      <Sparkles c={c} n={7} area={[220, 20, 380, 200]} />
    </>
  ),

  mountains: (c) => (
    <>
      {Array.from({ length: 50 }, (_, i) => (
        <circle key={i} cx={c.r() * 400} cy={c.r() * 200} r={0.6 + c.r() * 1.4} fill="#fff" opacity={0.3 + c.r() * 0.7} />
      ))}
      <circle cx={300} cy={80} r={30} fill={c.g("gold")} />
      <circle cx={300} cy={80} r={60} fill={c.p.glow} opacity={0.2} filter={c.g("blur")} />
      <path d="M-200,300 L0,180 L80,240 L180,120 L260,210 L330,160 L600,300 L600,400 L-200,400 Z" fill="#141b33" />
      <path d="M-200,330 L40,240 L140,300 L200,90 L270,250 L360,210 L600,330 L600,400 L-200,400 Z" fill="#0b1020" stroke={c.g("gold")} strokeWidth={1.5} />
      <path d="M200,90 L184,148 L198,138 L210,150 L216,130 Z" fill="#e9eef7" opacity={0.85} />
      <line x1={200} y1={90} x2={200} y2={58} stroke={c.g("gold")} strokeWidth={2.5} />
      <path d="M200,58 L228,66 L200,74 Z" fill={c.g("gold")} />
      <path d="M-200,380 L60,320 L160,350 L260,310 L600,380 L600,400 L-200,400 Z" fill="#05070d" />
      <path d="M120,400 Q170,350 150,300 Q130,250 180,200 Q196,170 200,100" fill="none" stroke={c.g("gold")} strokeWidth={2.5} strokeDasharray="2 8" strokeLinecap="round" />
    </>
  ),

  polaroids: (c) => (
    <>
      <circle cx={200} cy={200} r={160} fill={c.p.accent} opacity={0.18} filter={c.g("blur")} />
      {[
        [-14, 96, 120, "sun"],
        [9, 214, 110, "heart"],
        [-3, 150, 176, "star"],
      ].map(([rot, x, y, kind], i) => (
        <g key={i} transform={`rotate(${rot} ${(x as number) + 65} ${(y as number) + 80})`}>
          <rect x={(x as number) + 4} y={(y as number) + 6} width={130} height={156} rx={4} fill="#000" opacity={0.45} />
          <rect x={x as number} y={y as number} width={130} height={156} rx={4} fill="#f4ecd8" />
          <rect x={(x as number) + 10} y={(y as number) + 10} width={110} height={110} fill={c.g("photo")} />
          {kind === "sun" && <circle cx={(x as number) + 65} cy={(y as number) + 70} r={22} fill={c.g("gold")} />}
          {kind === "heart" && (
            <path d={`M${(x as number) + 65},${(y as number) + 92} C${(x as number) + 20},${(y as number) + 62} ${(x as number) + 45},${(y as number) + 30} ${(x as number) + 65},${(y as number) + 52} C${(x as number) + 85},${(y as number) + 30} ${(x as number) + 110},${(y as number) + 62} ${(x as number) + 65},${(y as number) + 92} Z`} fill={c.p.accent} />
          )}
          {kind === "star" && <path d={star((x as number) + 65, (y as number) + 65, 30)} fill={c.g("gold")} />}
          <rect x={(x as number) + 40} y={(y as number) - 8} width={50} height={16} fill={c.p.glow} opacity={0.55} />
        </g>
      ))}
    </>
  ),

  reels: (c) => (
    <>
      <circle cx={200} cy={200} r={160} fill={c.p.accent} opacity={0.2} filter={c.g("blur")} />
      <rect x={70} y={40} width={260} height={320} rx={18} fill="#070707" stroke={c.g("gold")} strokeWidth={5} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={88 + i * 78} y={58} width={68} height={284} rx={8} fill="#f6efd9" />
          {Array.from({ length: 5 }, (_, k) => {
            const cx = 122 + i * 78;
            const cy = 78 + k * 60 + ((i * 23) % 40);
            const kind = (k + i) % 3;
            return kind === 0 ? (
              <path key={k} d={star(cx, cy, 16)} fill="#d9a14e" opacity={k === 2 ? 1 : 0.45} />
            ) : kind === 1 ? (
              <path key={k} d={diamond(cx, cy, 24)} fill={c.p.accent} opacity={k === 2 ? 1 : 0.45} />
            ) : (
              <circle key={k} cx={cx} cy={cy} r={12} fill="#d71920" opacity={k === 2 ? 1 : 0.45} />
            );
          })}
          <rect x={88 + i * 78} y={58} width={68} height={284} rx={8} fill={c.g("reelShade")} />
        </g>
      ))}
      <line x1={70} y1={200} x2={330} y2={200} stroke={c.p.accent} strokeWidth={3} opacity={0.8} />
    </>
  ),

  book: (c) => (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M200,230 L194,0 L206,0 Z" fill={c.p.glow} opacity={0.12} transform={`rotate(${-66 + i * 12} 200 230)`} />
      ))}
      <circle cx={200} cy={220} r={110} fill={c.p.glow} opacity={0.4} filter={c.g("blur")} />
      <path d="M200,250 Q140,220 60,236 L60,330 Q140,314 200,344 Z" fill={c.g("page")} stroke="#8a5a1f" strokeWidth={2} />
      <path d="M200,250 Q260,220 340,236 L340,330 Q260,314 200,344 Z" fill={c.g("page")} stroke="#8a5a1f" strokeWidth={2} />
      <path d="M200,250 Q250,170 300,150 Q262,214 200,250" fill="#f3ead2" opacity={0.85} />
      <path d="M200,250 Q240,150 268,120 Q240,200 200,250" fill="#f3ead2" opacity={0.6} />
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          <line x1={80} y1={260 + i * 13} x2={180} y2={270 + i * 13} stroke="#8a5a1f" strokeWidth={1.5} opacity={0.4} />
          <line x1={220} y1={270 + i * 13} x2={320} y2={260 + i * 13} stroke="#8a5a1f" strokeWidth={1.5} opacity={0.4} />
        </g>
      ))}
      <Sparkles c={c} n={10} area={[100, 60, 300, 220]} />
    </>
  ),

  horizon: (c) => (
    <>
      {Array.from({ length: 80 }, (_, i) => (
        <circle key={i} cx={c.r() * 400} cy={c.r() * 290} r={0.5 + c.r() * 1.5} fill="#fff" opacity={0.25 + c.r() * 0.75} />
      ))}
      <line x1={360} y1={40} x2={210} y2={150} stroke={c.g("trail")} strokeWidth={4} strokeLinecap="round" />
      <path d={star(205, 154, 12, 4, 0.3)} fill="#fff" />
      <path d={star(200, 110, 34, 4, 0.18)} fill={c.g("gold")} />
      <circle cx={200} cy={110} r={50} fill={c.p.glow} opacity={0.25} filter={c.g("blur")} />
      <ellipse cx={200} cy={300} rx={260} ry={26} fill={c.p.accent} opacity={0.45} filter={c.g("blur")} />
      <rect x={-200} y={300} width={800} height={110} fill="#030304" />
      <line x1={-200} y1={300} x2={600} y2={300} stroke={c.g("goldH")} strokeWidth={2} />
      <path d="M197,300 L203,300 L280,410 L120,410 Z" fill="#0c0c10" />
      <path d="M197,300 L120,410 M203,300 L280,410" stroke={c.p.accent} strokeWidth={1.5} opacity={0.8} />
    </>
  ),

  map: (c) => (
    <>
      <g transform="rotate(-6 200 200)">
        <path d="M60,90 L120,80 L180,94 L250,78 L340,92 L346,170 L336,250 L344,320 L280,330 L210,318 L140,332 L64,320 L72,240 L58,170 Z" fill={c.g("parchment")} stroke="#8a5a1f" strokeWidth={2} />
        <path d="M100,280 Q140,200 190,240 Q240,280 250,190 Q258,140 300,130" fill="none" stroke="#7a1c10" strokeWidth={3.5} strokeDasharray="10 8" strokeLinecap="round" />
        <path d="M288,118 L312,142 M312,118 L288,142" stroke="#d71920" strokeWidth={6} strokeLinecap="round" />
        <circle cx={100} cy={282} r={6} fill="#7a1c10" />
        <g transform="translate(110 140)">
          <circle r={26} fill="none" stroke="#8a5a1f" strokeWidth={2} />
          <path d={star(0, 0, 24, 4, 0.25)} fill="#8a5a1f" />
        </g>
        <path d="M200,140 q20,-14 40,0 q-20,14 -40,0" fill="none" stroke="#8a5a1f" strokeWidth={1.5} opacity={0.6} />
        <path d="M150,300 q20,-14 40,0" fill="none" stroke="#8a5a1f" strokeWidth={1.5} opacity={0.6} />
      </g>
      <g transform="translate(276 288)">
        <rect x={0} y={20} width={70} height={44} rx={4} fill="#5a3410" stroke={c.g("gold")} strokeWidth={3} />
        <path d="M0,24 Q35,-6 70,24 Z" fill="#6e4216" stroke={c.g("gold")} strokeWidth={3} />
        <rect x={30} y={26} width={10} height={14} fill={c.g("gold")} />
        <circle cx={35} cy={26} r={40} fill={c.p.glow} opacity={0.25} filter={c.g("blur")} />
      </g>
    </>
  ),

  burst: (c) => (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M200,230 L190,-40 L210,-40 Z" fill={c.p.glow} opacity={i % 2 ? 0.12 : 0.22} transform={`rotate(${-80 + i * 10.6} 200 230)`} />
      ))}
      <circle cx={200} cy={210} r={120} fill={c.p.glow} opacity={0.4} filter={c.g("blur")} />
      <rect x={130} y={240} width={140} height={110} rx={6} fill={c.p.accent} />
      <rect x={190} y={240} width={20} height={110} fill={c.g("gold")} />
      <g transform="rotate(-18 130 230)">
        <rect x={118} y={208} width={164} height={34} rx={6} fill={c.p.accent} stroke="#000" strokeOpacity={0.2} />
        <rect x={190} y={208} width={20} height={34} fill={c.g("gold")} />
        <path d="M200,208 C170,170 150,196 196,208 M200,208 C230,170 250,196 204,208" stroke={c.g("gold")} strokeWidth={8} fill="none" />
      </g>
      <Sparkles c={c} n={12} area={[60, 30, 340, 220]} />
    </>
  ),

  gauge: (c) => (
    <>
      <circle cx={200} cy={250} r={170} fill={c.p.accent} opacity={0.15} filter={c.g("blur")} />
      <path d="M60,260 A140,140 0 0 1 340,260" fill="none" stroke="#1d1d1d" strokeWidth={30} strokeLinecap="round" />
      <path d="M60,260 A140,140 0 0 1 336,232" fill="none" stroke={c.g("meter")} strokeWidth={30} strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI + (Math.PI * i) / 10;
        return <line key={i} x1={200 + Math.cos(a) * 108} y1={260 + Math.sin(a) * 108} x2={200 + Math.cos(a) * (i % 5 ? 98 : 90)} y2={260 + Math.sin(a) * (i % 5 ? 98 : 90)} stroke="#fff" strokeWidth={i % 5 ? 2 : 3.5} opacity={0.7} />;
      })}
      <g transform="rotate(-12 200 260)">
        <path d="M196,262 L200,140 L204,262 Z" fill={c.g("gold")} />
        <path d="M200,140 L320,256" stroke="none" />
      </g>
      <line x1={200} y1={260} x2={322} y2={236} stroke="#fbe3b8" strokeWidth={4} strokeLinecap="round" />
      <circle cx={200} cy={260} r={18} fill={c.g("gold")} stroke="#fbe3b8" strokeWidth={2} />
      <text x={336} y={300} textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontWeight={700} fontSize={22} fill={c.p.glow}>
        MAX
      </text>
      <text x={64} y={300} textAnchor="middle" fontFamily="Outfit Variable, sans-serif" fontSize={16} fill="#fff" opacity={0.5}>
        0
      </text>
    </>
  ),

  spin: (c) => (
    <>
      <circle cx={200} cy={200} r={150} fill={c.p.accent} opacity={0.22} filter={c.g("blur")} />
      <path d="M200,60 A140,140 0 1 1 72,140" fill="none" stroke={c.g("gold")} strokeWidth={10} strokeLinecap="round" />
      <path d="M52,120 L82,118 L74,152 Z" fill={c.g("gold")} />
      <path d="M200,90 A110,110 0 0 1 300,150" fill="none" stroke={c.p.glow} strokeWidth={3} opacity={0.5} strokeLinecap="round" />
      <circle cx={200} cy={200} r={84} fill="#8a5a1f" />
      <circle cx={200} cy={194} r={84} fill={c.g("gold")} stroke="#fbe3b8" strokeWidth={2} />
      <circle cx={200} cy={194} r={64} fill="none" stroke="#8a5a1f" strokeWidth={3} />
      <path d={star(200, 194, 40)} fill="#8a5a1f" opacity={0.8} />
    </>
  ),

  sunburst: (c) => (
    <>
      {Array.from({ length: 24 }, (_, i) => (
        <path key={i} d="M200,200 L188,-200 L212,-200 Z" fill={i % 2 ? c.p.glow : c.p.accent} opacity={i % 2 ? 0.22 : 0.12} transform={`rotate(${i * 15} 200 200)`} />
      ))}
      <circle cx={200} cy={200} r={120} fill={c.p.glow} opacity={0.45} filter={c.g("blur")} />
      <path d="M150,110 L250,110 Q252,190 200,206 Q148,190 150,110 Z" fill={c.g("gold")} />
      <path d="M150,124 Q112,124 118,152 Q124,178 156,176 M250,124 Q288,124 282,152 Q276,178 244,176" fill="none" stroke={c.g("gold")} strokeWidth={8} />
      <rect x={190} y={204} width={20} height={44} fill={c.g("gold")} />
      <rect x={160} y={246} width={80} height={16} rx={3} fill={c.g("gold")} />
      <rect x={146} y={262} width={108} height={26} rx={4} fill="#1a1204" stroke={c.g("gold")} strokeWidth={3} />
      <path d={star(200, 150, 18)} fill="#fbe3b8" />
    </>
  ),

  archive: (c) => (
    <>
      <circle cx={200} cy={200} r={160} fill={c.p.glow} opacity={0.15} filter={c.g("blur")} />
      {[
        [-16, 120],
        [10, 230],
      ].map(([rot, y], i) => (
        <g key={i} transform={`rotate(${rot} 200 ${y})`}>
          <rect x={-40} y={(y as number) - 50} width={480} height={100} fill="#0b0b0b" stroke={c.g("gold")} strokeWidth={2} />
          {Array.from({ length: 22 }, (_, k) => (
            <g key={k}>
              <rect x={-34 + k * 22} y={(y as number) - 44} width={10} height={8} rx={2} fill="#2a2a2a" />
              <rect x={-34 + k * 22} y={(y as number) + 36} width={10} height={8} rx={2} fill="#2a2a2a" />
            </g>
          ))}
          {Array.from({ length: 6 }, (_, k) => (
            <rect key={k} x={-20 + k * 78} y={(y as number) - 30} width={68} height={60} rx={3} fill={k % 2 === i % 2 ? c.g("photo") : c.g("screen")} opacity={0.95} />
          ))}
        </g>
      ))}
      <circle cx={200} cy={330} r={40} fill="#111" stroke={c.g("gold")} strokeWidth={4} />
      {ring(5, 200, 330, 22).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={7} fill="#050505" />
      ))}
      <circle cx={200} cy={330} r={5} fill={c.g("gold")} />
    </>
  ),

  blade: (c) => (
    <>
      <circle cx={200} cy={200} r={150} fill={c.p.glow} opacity={0.2} filter={c.g("blur")} />
      {[-38, 38].map((rot) => (
        <g key={rot} transform={`rotate(${rot} 200 220)`}>
          <path d="M193,60 L207,60 L210,250 L200,272 L190,250 Z" fill={c.g("steel")} stroke="#e9eef7" strokeWidth={1.5} />
          <line x1={200} y1={66} x2={200} y2={250} stroke="#fff" strokeWidth={1} opacity={0.6} />
          <rect x={164} y={250} width={72} height={12} rx={4} fill={c.g("gold")} />
          <rect x={194} y={262} width={12} height={50} rx={3} fill="#3b2410" />
          <circle cx={200} cy={318} r={9} fill={c.g("gold")} />
        </g>
      ))}
      <g transform="rotate(-16 200 100)">
        <path d={crown(200, 112, 90)} fill={c.g("gold")} stroke="#fbe3b8" />
        <rect x={155} y={110} width={90} height={12} rx={3} fill={c.g("gold")} />
        {[170, 200, 230].map((x) => (
          <circle key={x} cx={x} cy={116} r={3.5} fill="#d71920" />
        ))}
      </g>
      <Sparkles c={c} n={8} area={[80, 150, 320, 330]} />
    </>
  ),

  fiesta: (c) => (
    <>
      <circle cx={200} cy={230} r={130} fill={c.p.glow} opacity={0.35} filter={c.g("blur")} />
      <circle cx={200} cy={240} r={80} fill={c.g("gold")} opacity={0.9} />
      <path d="M0,60 Q200,130 400,60" fill="none" stroke="#f6efd9" strokeWidth={1.5} opacity={0.7} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 20 + i * 45;
        const t = x / 400;
        const y = 60 + 4 * t * (1 - t) * 70 * 0.98;
        const col = ["#d71920", "#00c853", "#f2c27a", "#ff7b54", "#9b5cff"][i % 5];
        return (
          <g key={i}>
            <path d={`M${x - 16},${y} L${x + 16},${y} L${x + 16},${y + 34} L${x + 8},${y + 28} L${x},${y + 34} L${x - 8},${y + 28} L${x - 16},${y + 34} Z`} fill={col} opacity={0.92} />
            <circle cx={x} cy={y + 13} r={4} fill={c.p.top} />
            <path d={diamond(x - 8, y + 9, 5)} fill={c.p.top} />
            <path d={diamond(x + 8, y + 9, 5)} fill={c.p.top} />
          </g>
        );
      })}
      <g transform="rotate(-24 200 260)">
        <path d="M120,250 Q140,200 220,214 Q300,226 312,290 Q260,256 200,268 Q150,280 120,250 Z" fill="#d71920" stroke="#ff7b54" strokeWidth={2} />
        <path d="M150,236 Q200,224 250,232" stroke="#fff" strokeWidth={4} opacity={0.35} fill="none" strokeLinecap="round" />
        <path d="M120,250 Q102,236 96,212 Q110,222 124,224 Q118,206 130,196" fill="none" stroke="#00c853" strokeWidth={7} strokeLinecap="round" />
      </g>
      <Sparkles c={c} n={9} area={[40, 140, 360, 360]} />
    </>
  ),
};

interface Props {
  art: ArtKey;
  palette: Palette;
  variant?: Variant;
  className?: string;
  title?: string;
  /** Hides the soft vignette, e.g. when overlaying text that has its own gradient. */
  bare?: boolean;
}

export const PosterArt = memo(function PosterArt({ art, palette: p, variant = "portrait", className = "", title, bare }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [W, H] = DIMS[variant];
  const g = (n: string) => `url(#${uid}${n})`;
  const scale = variant === "portrait" ? 0.78 : variant === "landscape" ? 0.64 : variant === "wide" ? 0.95 : 1;
  const mw = 400 * scale;
  const tx = variant === "wide" ? W - mw - 60 : (W - mw) / 2;
  const ty = variant === "portrait" ? 46 : (H - mw) / 2;

  const motif = useMemo(() => MOTIFS[art]({ g, p, r: seeded(hash(art + p.glow)) }), [art, p, uid]); // eslint-disable-line react-hooks/exhaustive-deps
  const dust = useMemo(() => {
    const r = seeded(hash(art));
    return Array.from({ length: 26 }, () => ({ x: r() * W, y: r() * H, s: 0.4 + r() * 1.4, o: 0.15 + r() * 0.5 }));
  }, [art, W, H]);

  const id = (n: string) => `${uid}${n}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={`block h-full w-full ${className}`} role={title ? "img" : undefined} aria-label={title ? `Poster artwork: ${title}` : undefined} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={id("bg")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset="1" stopColor={p.bottom} />
        </linearGradient>
        <linearGradient id={id("gold")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe3b8" />
          <stop offset=".3" stopColor="#f2c27a" />
          <stop offset=".65" stopColor="#d9a14e" />
          <stop offset="1" stopColor="#8a5a1f" />
        </linearGradient>
        <linearGradient id={id("goldH")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a1f" />
          <stop offset=".35" stopColor="#f2c27a" />
          <stop offset=".6" stopColor="#d9a14e" />
          <stop offset="1" stopColor="#8a5a1f" />
        </linearGradient>
        <linearGradient id={id("steel")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5d6670" />
          <stop offset=".5" stopColor="#2a2f35" />
          <stop offset="1" stopColor="#14171a" />
        </linearGradient>
        <linearGradient id={id("fire")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} stopOpacity="0" />
          <stop offset=".55" stopColor={p.accent} stopOpacity=".7" />
          <stop offset="1" stopColor={p.glow} />
        </linearGradient>
        <radialGradient id={id("core")}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".35" stopColor="#fbe3b8" />
          <stop offset=".75" stopColor={p.glow} />
          <stop offset="1" stopColor={p.accent} stopOpacity=".2" />
        </radialGradient>
        <radialGradient id={id("door")} cy=".7">
          <stop offset="0" stopColor={p.accent} stopOpacity=".55" />
          <stop offset="1" stopColor="#05060a" />
        </radialGradient>
        <linearGradient id={id("screen")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.accent} stopOpacity=".55" />
          <stop offset="1" stopColor="#050505" />
        </linearGradient>
        <linearGradient id={id("photo")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset="1" stopColor={p.accent} stopOpacity=".6" />
        </linearGradient>
        <linearGradient id={id("page")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf4e2" />
          <stop offset="1" stopColor="#d9c9a0" />
        </linearGradient>
        <linearGradient id={id("parchment")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9d3a0" />
          <stop offset="1" stopColor="#b48c4a" />
        </linearGradient>
        <linearGradient id={id("reelShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".75" />
          <stop offset=".35" stopColor="#000" stopOpacity="0" />
          <stop offset=".65" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".75" />
        </linearGradient>
        <linearGradient id={id("meter")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#00c853" />
          <stop offset=".6" stopColor="#f2c27a" />
          <stop offset="1" stopColor="#d71920" />
        </linearGradient>
        <linearGradient id={id("trail")} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <radialGradient id={id("vig")} cx=".5" cy=".45" r=".75">
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".85" />
        </radialGradient>
        <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width={W} height={H} fill={g("bg")} />
      <g transform={`translate(${tx} ${ty}) scale(${scale})`}>{motif}</g>
      {dust.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.s} fill="#f2c27a" opacity={d.o} />
      ))}
      {!bare && <rect width={W} height={H} fill={g("vig")} />}
    </svg>
  );
});
