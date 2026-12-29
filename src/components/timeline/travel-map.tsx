"use client";
/* Where he preached: the world, with Europe opened beside it, the countries he visited in gold.
   All years first; then one year as he travelled it, or one country with its years and towns.
   The countries come from the Studio (Life timeline, Countries visited); the towns from travels.ts.
   The names are HTML and keep one size on every screen; only the land is drawn (public/timeline/map.json). */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import type { Countries } from "@/lib/content/timeline-shared";
import { STOPS, legsOf, townsIn, yearRuns } from "./travels";
import PINS from "./world.json";
import s from "./travel-map.module.css";

type XY = [number, number]; type Land = Record<string, { d: string; c: XY }>; type Drawing = { world: Land; europe: Land };
const WORLD: XY = [860, 400], EUROPE: XY = [390, 400]; const HOME = PINS.home as XY; const BOX = PINS.box as [number, number, number, number];
const TOWNS = PINS.cities as unknown as Record<string, { w?: XY; e?: XY }>;
const SAME: Record<string, string> = { UK: "United Kingdom", England: "United Kingdom", "Great Britain": "United Kingdom", "United States": "USA", America: "USA", Holland: "Netherlands", UAE: "United Arab Emirates" };
const key = (c: string) => SAME[c] || c;
/** Where a name stands: on its own country, or beside a small one ("out"). Others stand at the middle of the country. */
const NAME: Record<string, { w?: XY; e?: XY; out?: "l" | "r" | "b"; dot?: XY; lead?: string }> = {
  USA: { w: [152, 101] }, Canada: { w: [142, 65] }, Australia: { w: [757, 326] }, Indonesia: { w: [752, 211], out: "r" }, Singapore: { w: [664, 229], out: "l", dot: [688, 240], lead: "M659 230L683 238.5" }, Mauritius: { w: [557, 309], out: "r", dot: [557, 309] }, "South Africa": { w: [448, 347], out: "l" },
  "United Kingdom": { e: [135, 53], out: "r" }, France: { e: [180, 238] }, Germany: { e: [272, 118] }, Spain: { e: [92, 330] }, Belgium: { e: [193, 82], out: "b", lead: "M194 100L200 145" }, Switzerland: { e: [284, 234], out: "b" },
};
/** The end of the line that reaches a country; all of Europe is reached by one. */
const REACH: Record<string, XY> = { USA: [176, 112], Canada: [196, 76], Australia: [752, 306], Indonesia: [727, 254], Singapore: [688, 240], Mauritius: [557, 309], "South Africa": [478, 330] };
/** The two lines to America pass above Europe. */
const line = ([x, y]: XY) => { const [a, b] = HOME; return `M${a} ${b}Q${(a + x) / 2 + (y > b ? (x - a) * (x > 740 ? 0.34 : 0.12) : 0)} ${y > b ? b + (y - b) * 0.18 : x < 300 ? y - 160 : y - 36} ${x} ${y}`; };
const at = ([x, y]: XY, [w, h]: XY): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });

export function TravelMap({ countries }: { countries: Countries }) {
  // every year from the first journey to the last; one whose countries are not known yet says so
  const years = useMemo(() => { const ys = Object.keys(countries).filter((y) => countries[y].length).map(Number); return ys.length ? Array.from({ length: Math.max(...ys) - Math.min(...ys) + 1 }, (_, i) => Math.min(...ys) + i) : []; }, [countries]);
  const [year, setYear] = useState<number | null>(null); const [land, setLand] = useState<string | null>(null); const [town, setTown] = useState<string | null>(null); const [hover, setHover] = useState<string | null>(null);
  const [draw, setDraw] = useState<Drawing | null>(null); const [seen, setSeen] = useState(false); const [playing, setPlaying] = useState(false); const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); fetch("/timeline/map.json").then((r) => r.json()).then(setDraw).catch(() => {}); } }, { rootMargin: "1200px" });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSeen(true); else setPlaying(false); }, { threshold: 0.25 });
    if (ref.current) { near.observe(ref.current); io.observe(ref.current); } return () => { near.disconnect(); io.disconnect(); };
  }, []);
  /** Each country with the years he was there, in the order he first went. */
  const visits = useMemo(() => { const m = new Map<string, number[]>(); for (const y of years) for (const c of countries[y] || []) if (c !== "India") m.set(c, [...(m.get(c) || []), y]); return m; }, [years, countries]);
  const every = [...visits.keys()];
  const shown = land ? [land] : year === null ? every : (countries[year] || []).filter((c) => c !== "India");
  const lit = new Set(shown.map(key));
  const weight = (c: string) => { const n = visits.get(c)?.length || 0; return n > 3 ? 3 : n > 1 ? 2 : 1; };
  const byKey = new Map(every.map((c) => [key(c), c]));
  const towns = useMemo(() => { const m = new Map<string, boolean>(); for (const [y, , , t, c] of STOPS) if (t && countries[y]?.includes(c)) m.set(t, m.get(t) || (land ? c === land : year === null || y === year)); return m; }, [countries, land, year]);
  useEffect(() => {
    if (!playing) return; const known = years.filter((y) => countries[y]?.some((c) => c !== "India"));
    const t = setTimeout(() => { const n = year === null || land ? known[0] : known.find((y) => y > year); setLand(null); if (n) setYear(n); else { setYear(null); setPlaying(false); } }, year === null || land ? 150 : 3200);
    return () => clearTimeout(t);
  }, [playing, year, land, years, countries]);
  if (!years.length) return null;

  const toYear = (y: number | null) => { setPlaying(false); setLand(null); setTown(null); setYear(y); };
  const toLand = (c: string) => { setPlaying(false); setYear(null); setTown(null); setLand((l) => (l === c ? null : c)); };
  const step = (d: number) => { const xs = [null, ...years]; const k = Math.max(0, Math.min(xs.length - 1, xs.indexOf(year) + d)); toYear(xs[k]); (ref.current?.querySelectorAll("[data-year]")[k] as HTMLElement)?.focus(); };
  const europe = draw ? shown.some((c) => draw.europe[key(c)] && !REACH[key(c)]) : false;
  const reached = [...every.filter((c) => REACH[key(c)]).map((c) => ({ id: c, p: REACH[key(c)], on: lit.has(key(c)) })), { id: "europe", p: [BOX[2], 96] as XY, on: europe }];
  const legs = year !== null ? legsOf(year, countries[year] || []) : [];

  const sheet = (which: "world" | "europe") => {
    const size = which === "world" ? WORLD : EUROPE; const k = which === "world" ? "w" : "e"; const lands = draw?.[which];
    return <>
      <svg viewBox={`0 0 ${size[0]} ${size[1]}`} aria-hidden>
        {lands && Object.entries(lands).map(([n, g]) => { const c = byKey.get(n); return <path key={n} d={g.d} className={n === "India" ? s.india : c ? s.gold : s.land} data-w={c ? weight(c) : undefined} data-on={c && lit.has(n) ? "" : undefined} data-hover={c && hover === c ? "" : undefined} onClick={c ? () => toLand(c) : undefined} onMouseEnter={c ? () => setHover(c) : undefined} onMouseLeave={c ? () => setHover(null) : undefined} />; })}
        {which === "world" && <><rect x={BOX[0]} y={BOX[1]} width={BOX[2] - BOX[0]} height={BOX[3] - BOX[1]} rx="5" className={s.box} />
          {reached.map(({ id, p, on }, i) => <path key={id} d={line(p)} pathLength={1} className={s.line} data-on={on ? "" : undefined} style={{ "--d": `${year === null && !land ? 250 + i * 110 : i * 40}ms` } as CSSProperties} />)}</>}
        {lands && every.map((c) => NAME[key(c)]?.lead && NAME[key(c)][k] && <path key={c} d={NAME[key(c)].lead} className={s.lead} data-on={lit.has(key(c)) ? "" : undefined} />)}
        {which === "world" && lands && every.map((c) => { const d = NAME[key(c)]?.dot; return d && <circle key={c} cx={d[0]} cy={d[1]} r="4.2" className={`${s.gold} ${s.pin}`} data-w={weight(c)} data-on={lit.has(key(c)) ? "" : undefined} data-hover={hover === c ? "" : undefined} onClick={() => toLand(c)} />; })}
        {[...towns].map(([t, on]) => TOWNS[t]?.[k] && <circle key={t} cx={TOWNS[t][k]![0]} cy={TOWNS[t][k]![1]} r="2.1" className={s.town} data-on={on ? "" : undefined} data-hover={town === t ? "" : undefined} />)}
      </svg>
      {lands && every.map((c) => { const n = NAME[key(c)]; const p = n ? n[k] : which === "world" ? lands[key(c)]?.c : undefined; if (!p) return null;
        return <button key={c} type="button" tabIndex={-1} aria-hidden style={at(p, size)} className={s.name} data-out={n?.out || (n ? undefined : "r")} data-edge={p[0] > 740 && n?.out === "r" ? "" : undefined} data-w={weight(c)} data-on={lit.has(key(c)) ? "" : undefined} onClick={() => toLand(c)} onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)}>{c}</button>; })}
      {town && TOWNS[town]?.[k] && <span className={s.tip} style={at(TOWNS[town][k]!, size)}>{town}</span>}
    </>;
  };
  const townSpan = (t: string, i: number, xs: string[]) => <span key={t} className={s.t} onMouseEnter={() => setTown(t)} onMouseLeave={() => setTown(null)}>{t}{i < xs.length - 1 ? ", " : ""}</span>;

  return (
    <section ref={ref} data-seen={seen && draw ? "" : undefined} className={s.map} aria-label="Countries where he preached">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className={s.head}>
          <h2>Where he preached</h2>
          <p className={s.key}><span><i data-w="1" />one year</span><span><i data-w="2" />two or three</span><span><i data-w="3" />four or more</span></p>
        </div>
        <div className={s.sheets}>
          <div className={s.world}>{sheet("world")}
            <span className={s.homeDot} style={at(HOME, WORLD)} aria-hidden /><b className={s.home} style={at(HOME, WORLD)}>Bhubaneswar</b></div>
          <div className={s.europe}>{sheet("europe")}<span className={s.tag}>Europe</span></div>
        </div>
        <div className={s.rail}>
          <button type="button" className={s.play} onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play the years one after another"}>{playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}</button>
          <div className={s.years} role="radiogroup" aria-label="Year" data-years onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }}>
            {[null, ...years].map((y) => { const on = !land && year === y; return <button key={String(y)} type="button" data-year role="radio" aria-checked={on} tabIndex={year === y ? 0 : -1} data-empty={y !== null && !countries[y]?.length ? "" : undefined} data-there={land && y !== null && visits.get(land)?.includes(y) ? "" : undefined} onClick={() => toYear(y)}>{y ?? "All years"}</button>; })}
          </div>
        </div>
        <div className={s.detail} aria-live="polite" key={land || String(year)}>
          {land ? <div className={s.one}>
              <h3>{land}</h3>
              <dl>{visits.get(land)?.map((y) => { const ts = townsIn(y, land); return <div key={y}><dt><button type="button" onClick={() => toYear(y)}>{y}</button></dt><dd>{ts.length ? ts.map(townSpan) : <i>towns not recorded yet</i>}</dd></div>; })}</dl>
            </div>
          : year === null ? <ul className={s.lands}>{every.map((c) => <li key={c}><button type="button" onClick={() => toLand(c)} onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)}><b>{c}</b><span>{yearRuns(visits.get(c)!)}</span></button></li>)}</ul>
          : legs.length ? <ol className={s.legs}>{legs.map((l, i) => <li key={i} data-undated={l.when ? undefined : ""} onMouseEnter={() => setHover(l.country)} onMouseLeave={() => setHover(null)}><b>{l.country}</b>{l.when && <time>{l.when}</time>}{!!l.towns.length && <p>{l.towns.map(townSpan)}</p>}</li>)}</ol>
          : <p className={s.none}>The countries of {year} are still being gathered.</p>}
        </div>
      </div>
    </section>
  );
}
