"use client";
/* The voyage of the Jaladuta, 13 August to 19 September 1965. One golden line draws itself from Calcutta to New York;
   the ports stand along it with their days. The land is public/timeline/map.json, the points use the same projection. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./prabhupada.module.css";

type Port = { name: string; date: string; note: string; x: number; y: number; at: "t" | "b" | "l" | "r"; lines?: string[]; quiet?: boolean };
export const PORTS: Port[] = [
  { name: "Calcutta", date: "13 August", note: "The ship leaves India", x: 639.7, y: 171.9, at: "t" },
  { name: "Colombo", date: "17 August", note: "First port", x: 621, y: 221.9, at: "b", quiet: true },
  { name: "Cochin", date: "22 August", note: "200 sets of his Śrīmad-Bhāgavatam come on board", x: 610.5, y: 212.2, at: "l", quiet: true },
  { name: "Suez", date: "1 September", note: "After two heart attacks at sea", x: 488.2, y: 148, at: "r", quiet: true },
  { name: "Gibraltar", date: "8 September", note: "Into the Atlantic, which stays calm", x: 387.9, y: 128.5, at: "b", quiet: true },
  { name: "Boston", date: "17 September", note: "He steps onto American soil", x: 224, y: 108.1, at: "t" },
  { name: "New York", date: "19 September", note: "The voyage ends", x: 215, y: 113.6, at: "b" },
];
const ROUTE = "M639.7 171.9C642 190 640 212 624 226Q618 228 614 221L610.5 212.2C590 206 556 206 532.6 204.9Q522 206 519.7 203.3L504.3 179.9L488.2 148L487.1 143.2Q474 137 465 134.8Q450 132 440.1 129.7Q432 124 428.4 122.9Q418 121.5 410.4 123.6Q398 129.5 387.9 128.5C370 126 350 119 331.3 117.2S262 102 227 108.2L224 108.1L226.8 111.2L215 113.6";
const BOX = [186, 62, 484, 184] as const;

export function Voyage() {
  const ref = useRef<HTMLDivElement>(null); const [land, setLand] = useState<string[] | null>(null); const [seen, setSeen] = useState(false); const [on, setOn] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); fetch("/timeline/map.json").then((r) => r.json()).then((m: { world: Record<string, { d: string }> }) => setLand(Object.values(m.world).map((c) => c.d))).catch(() => {}); } }, { rootMargin: "1200px" });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.35 });
    near.observe(el); io.observe(el); return () => { near.disconnect(); io.disconnect(); };
  }, []);
  return (
    <div ref={ref} data-seen={seen ? "" : undefined} className={s.voyage}>
      <div className={s.sea}>
        <svg viewBox={BOX.join(" ")} aria-hidden>
          <g className={s.land}>{land?.map((d, i) => <path key={i} d={d} />)}</g>
          <path d={ROUTE} className={s.wake} />
          <path d={ROUTE} pathLength={1} className={s.course} />
          <circle r="2.4" className={s.ship} style={{ offsetPath: `path("${ROUTE}")` } as CSSProperties} />
          {PORTS.map((p, i) => <circle key={p.name} cx={p.x} cy={p.y} r={on === i ? 3.2 : 1.9} className={s.port} style={{ transitionDelay: seen && on === null ? `${0.3 + i * 0.75}s` : "0s" }} />)}
        </svg>
        {PORTS.map((p, i) => <span key={p.name} aria-hidden data-at={p.at} data-quiet={p.quiet ? "" : undefined} data-on={on === i ? "" : undefined} className={s.name} style={{ left: `${((p.x - BOX[0]) / BOX[2]) * 100}%`, top: `${((p.y - BOX[1]) / BOX[3]) * 100}%` }}>{p.name}</span>)}
      </div>
      <ol className={s.ports}>
        {PORTS.map((p, i) => <li key={p.name} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)}><time>{p.date}</time><b>{p.name}</b><span>{p.note}</span></li>)}
      </ol>
    </div>
  );
}
