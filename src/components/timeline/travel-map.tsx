"use client";
/* Where he preached: a golden line from Bhubaneswar to every country, for one year or for all of them.
   The countries come from the Studio (Life timeline, Countries visited); one that is not on the map is still named. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Countries } from "@/lib/content/timeline-shared";
import WORLD from "./world.json";
import s from "./travel-map.module.css";

const AT = WORLD.at as unknown as Record<string, [number, number]>; const HOME = WORLD.home as [number, number];
const SAME: Record<string, string> = { UK: "United Kingdom", England: "United Kingdom", "Great Britain": "United Kingdom", "United States": "USA", America: "USA", Holland: "Netherlands", UAE: "United Arab Emirates" };
const place = (c: string) => AT[c] || AT[SAME[c]] || null;
const arc = ([x, y]: [number, number]) => { const [a, b] = HOME; const d = Math.hypot(x - a, y - b); return `M${a} ${b}Q${(a + x) / 2} ${Math.min(b, y) - d * 0.2} ${x} ${y}`; };
type Box = [number, number, number, number];
const hits = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
/** Sets each name beside its dot where it touches no other; a name with no room is left to the list below. */
function names(list: { c: string; p: [number, number] }[]) {
  const taken: Box[] = [...list.map(({ p: [x, y] }) => [x - 5, y - 5, x + 5, y + 5] as Box), [HOME[0] - 6, HOME[1] - 6, HOME[0] + 100, HOME[1] + 6]];
  return list.map(({ c, p: [x, y] }) => {
    const w = c.length * 6.9 + 4;
    for (const [dx, dy, end] of [[9, 4, 0], [-9, 4, 1], [9, -7, 0], [-9, -7, 1], [9, 15, 0], [-9, 15, 1], [-w / 2, -11, 0], [-w / 2, 20, 0]] as const) {
      const l = end ? x + dx - w : x + dx; const b: Box = [l, y + dy - 10, l + w, y + dy + 3];
      if (l > WORLD.x && l + w < WORLD.x + WORLD.w && !taken.some((t) => hits(t, b))) { taken.push(b); return { c, x: l, y: y + dy }; }
    }
    return null;
  }).filter(Boolean) as { c: string; x: number; y: number }[];
}

export function TravelMap({ countries }: { countries: Countries }) {
  // every year from the first journey to the last; one whose countries are not known yet says so
  const years = useMemo(() => { const ys = Object.keys(countries).filter((y) => countries[y].length).map(Number); return ys.length ? Array.from({ length: Math.max(...ys) - Math.min(...ys) + 1 }, (_, i) => Math.min(...ys) + i) : []; }, [countries]);
  const [year, setYear] = useState<number | null>(null); const [seen, setSeen] = useState(false); const ref = useRef<HTMLElement>(null);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 }); if (ref.current) io.observe(ref.current); return () => io.disconnect(); }, []);
  const every = useMemo(() => [...new Set(years.flatMap((y) => countries[y] || []))].filter((c) => c !== "India"), [years, countries]);
  const shown = year === null ? every : (countries[year] || []).filter((c) => c !== "India");
  const pins = useMemo(() => every.map((c) => ({ c, p: place(c) })).filter((x): x is { c: string; p: [number, number] } => !!x.p), [every]);
  const labels = useMemo(() => names(pins.filter((x) => shown.includes(x.c)).sort((a, b) => a.p[1] - b.p[1])), [pins, year]); // eslint-disable-line
  if (!years.length) return null;
  const pick = (d: number) => { const xs = [null, ...years]; const k = Math.max(0, Math.min(xs.length - 1, xs.indexOf(year) + d)); setYear(xs[k]); (ref.current?.querySelectorAll("[data-year]")[k] as HTMLElement)?.focus(); };
  return (
    <section ref={ref} data-seen={seen ? "" : undefined} className={s.map} aria-label="Countries where he preached">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className={s.head}>
          <h2>Where he preached</h2>
          <p>{years[0]}–{years[years.length - 1]}, as recorded so far in this archive</p>
        </div>
        <div className={s.world}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/timeline/world.svg" alt="" loading="lazy" />
          <svg viewBox={`${WORLD.x} ${WORLD.y} ${WORLD.w} ${WORLD.h}`} aria-hidden>
            <defs><linearGradient id="tm-gold" gradientUnits="userSpaceOnUse" x1="150" y1="0" x2="850" y2="0"><stop offset="0" stopColor="#ffdf9e" /><stop offset=".65" stopColor="#f0a63c" /><stop offset="1" stopColor="#ffdf9e" /></linearGradient></defs>
            {pins.map(({ c, p }, i) => <g key={c} data-on={shown.includes(c) ? "" : undefined} className={s.trip} style={{ "--d": `${year === null ? i * 90 : 0}ms` } as CSSProperties}>
              <path d={arc(p)} pathLength={1} fill="none" stroke="url(#tm-gold)" /><circle cx={p[0]} cy={p[1]} r="3.6" /></g>)}
            <circle cx={HOME[0]} cy={HOME[1]} r="4" className={s.pulse} /><circle cx={HOME[0]} cy={HOME[1]} r="4" className={s.home} />
            <g className={s.names} key={String(year)}><text x={HOME[0] + 10} y={HOME[1] + 5} className={s.homeName}>Bhubaneswar</text>{labels.map((l) => <text key={l.c} x={l.x} y={l.y}>{l.c}</text>)}</g>
          </svg>
        </div>
        <div className={s.years} role="radiogroup" aria-label="Year" data-years onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); pick(1); } if (e.key === "ArrowLeft") { e.preventDefault(); pick(-1); } }}>
          {[null, ...years].map((y) => <button key={String(y)} data-year role="radio" aria-checked={year === y} tabIndex={year === y ? 0 : -1} data-empty={y !== null && !countries[y]?.length ? "" : undefined} onClick={() => setYear(y)}>{y ?? "All"}</button>)}
        </div>
        <p className={s.list} aria-live="polite" key={`l${year}`}>{(year === null ? every : countries[year] || []).map((c) => <span key={c}>{c}</span>)}{year !== null && !countries[year]?.length && <span>The countries of {year} are still being gathered.</span>}</p>
      </div>
    </section>
  );
}
