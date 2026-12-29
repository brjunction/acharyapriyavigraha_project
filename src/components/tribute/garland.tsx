"use client";
import { useEffect, useRef } from "react";

/* The Vyāsa-pūjā years strung as a flower garland, the way one is offered to him on that day. Every flower is a year:
   the more there is from it, the fuller the flower. Clicking one opens that year. */
const W = 1120, H = 178, X0 = 34, DIP = 74, TOP = 34;
const curve = (t: number) => ({ x: X0 + t * (W - 2 * X0), y: TOP + DIP * 4 * t * (1 - t) });
const INK = [["#f3a02a", "#e07f12", "#b9560a"], ["#efa0ba", "#dd7599", "#b64a72"], ["#fffdf6", "#f3e8cf", "#e3bd63"]]; // marigold, lotus, jasmine

function Flower({ r, kind }: { r: number; kind: number }) {
  const [a, b, c] = INK[kind]; const ring = (n: number, d: number, rx: number, ry: number, fill: string, off = 0) => Array.from({ length: n }, (_, i) => <ellipse key={`${d}-${i}`} cx={0} cy={-d} rx={rx} ry={ry} fill={fill} stroke={c} strokeOpacity={0.28} strokeWidth={0.6} transform={`rotate(${(360 / n) * i + off})`} />);
  if (kind === 1) return <g>{ring(9, r * 0.58, r * 0.25, r * 0.46, a)}{ring(7, r * 0.36, r * 0.21, r * 0.35, b, 20)}<circle r={r * 0.2} fill="#f3c65b" stroke={c} strokeOpacity={0.4} strokeWidth={0.6} /></g>;
  return <g>{ring(14, r * 0.7, r * 0.2, r * 0.3, a)}{ring(11, r * 0.47, r * 0.19, r * 0.27, kind ? a : b, 12)}{ring(8, r * 0.25, r * 0.15, r * 0.21, kind ? b : a, 5)}<circle r={r * 0.14} fill={kind ? c : c} /></g>;
}

export function Garland({ years, value, onPick }: { years: { year: number; n: number }[]; value: number | null; onPick: (y: number | null) => void }) {
  const box = useRef<HTMLDivElement>(null); const xs = [...years].sort((a, b) => a.year - b.year);
  useEffect(() => { const b = box.current; if (b) b.scrollLeft = b.scrollWidth; }, []); // on a phone the newest years are in view first
  const at = (i: number) => curve(xs.length < 2 ? 0.5 : i / (xs.length - 1)); const beads = Array.from({ length: 151 }, (_, i) => curve(i / 150));
  const d = `M${beads.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}`;
  return (
    <div ref={box} className="gl-box -mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[860px]" role="group" aria-label="Vyāsa-pūjā, year by year">
        <path d={d} fill="none" stroke="#c9a77d" strokeWidth={1.2} className="gl-string" pathLength={1} />
        <g aria-hidden>{beads.map((p, i) => i % 2 ? <circle key={i} cx={p.x} cy={p.y + (i % 4 === 1 ? 1.6 : -1.6)} r={2.5} fill="#fffdf6" stroke="#dcc79c" strokeWidth={0.7} className="gl-bead" style={{ animationDelay: `${i * 5}ms` }} /> : null)}</g>
        {xs.map(({ year, n }, i) => { const p = at(i), r = n > 12 ? 21 : n > 5 ? 18.5 : n > 2 ? 16 : 13.5, on = value === year, dim = value !== null && !on; return (
          <g key={year} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`} role="button" tabIndex={0} aria-pressed={on} aria-label={`${year}, ${n} ${n === 1 ? "entry" : "entries"}`} className="gl-year group/y" data-on={on || undefined} data-dim={dim || undefined}
            onClick={() => onPick(on ? null : year)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(on ? null : year); } }}>
            <rect x={-27} y={-30} width={54} height={84} fill="transparent" />
            <g className="gl-bloom" style={{ animationDelay: `${260 + i * 45}ms` }}>
              <g aria-hidden fill="#5d8a4a"><path d={`M${-r * 0.7} ${r * 0.3}q${-r * 0.7} ${-r * 0.1} ${-r * 0.95} ${r * 0.62}q${r * 0.75} ${r * 0.18} ${r * 0.95} ${-r * 0.62}z`} /><path d={`M${r * 0.7} ${r * 0.3}q${r * 0.7} ${-r * 0.1} ${r * 0.95} ${r * 0.62}q${-r * 0.75} ${r * 0.18} ${-r * 0.95} ${-r * 0.62}z`} /></g>
              <Flower r={r} kind={i % 3} />
            </g>
            <text y={43} textAnchor="middle" className="gl-label">{year}</text>
          </g>); })}
      </svg>
    </div>
  );
}
