"use client";
/* Every place on the Thank List is a lamp on the map, joined by a thread to Odisha. A name and its lamp light up together. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { REGIONS, type Place } from "./thanks-data";
import s from "./about.module.css";

const X = 30, Y = 14, MW = 780, MH = 300; // the part of the 860 by 400 map that is shown
const EVERY: Place[] = REGIONS.flatMap((r) => [...(r.within?.places || []), ...r.places]);
const HOME = EVERY.find((p) => p.name === "Odisha")!;
const arc = ([x, y]: [number, number]) => { const [a, b] = HOME.at; const far = Math.hypot(a - x, b - y); return `M${x},${y} Q${(x + a) / 2},${(y + b) / 2 - far * 0.2} ${a},${b}`; };

export function ThanksMap() {
  const box = useRef<HTMLDivElement>(null); const [seen, setSeen] = useState(false); const [on, setOn] = useState<string | null>(null);
  const [lands, setLands] = useState<Record<string, { d: string }> | null>(null);
  useEffect(() => { fetch("/timeline/map.json").then((r) => r.json()).then((m) => { setLands(m.world); requestAnimationFrame(() => requestAnimationFrame(() => setSeen(true))); }).catch(() => {}); }, []);
  const lit = EVERY.find((p) => p.name === on); const india = REGIONS[0].within!.places.some((p) => p.name === on);
  const touch = (p: Place) => ({ onMouseEnter: () => setOn(p.name), onMouseLeave: () => setOn(null), onClick: () => setOn((o) => (o === p.name ? null : p.name)) });
  const row = (p: Place) => <li key={p.name}><span className={`${s.place} inline-block cursor-default py-1 text-[14.5px] text-[#f6dfc3] transition`} {...touch(p)}><i />{p.name}</span>{p.names?.length ? <span className="block pb-1.5 pl-4 text-[13.5px] leading-relaxed text-[#f3d9b8]/80">{p.names.join(", ")}</span> : null}</li>;
  return (
    <>
      <div ref={box} className={s.map} data-seen={seen ? "" : undefined} aria-hidden>
        <svg viewBox={`${X} ${Y} ${MW} ${MH}`}>
          {lands && Object.entries(lands).map(([n, g]) => <path key={n} d={g.d} className={s.land} data-on={(n === "India" && india) || lit?.land === n ? "" : undefined} />)}
          {EVERY.filter((p) => p !== HOME).map((p, i) => <path key={p.name} d={arc(p.at)} pathLength={1} className={s.thread} data-on={on === p.name ? "" : undefined} style={{ "--d": `${200 + i * 70}ms` } as CSSProperties} />)}
        </svg>
        {EVERY.map((p) => <span key={p.name} className={s.lamp} data-l={p.label} data-home={p === HOME ? "" : undefined} data-small={!p.label ? "" : undefined} data-on={on === p.name ? "" : undefined} style={{ left: `${((p.at[0] - X) / MW) * 100}%`, top: `${((p.at[1] - Y) / MH) * 100}%` }}><i />{p.label && <b>{p.name}</b>}</span>)}
      </div>
      <div className="mt-10 grid gap-x-12 gap-y-9 border-t border-[#f0bd68]/25 pt-9 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        {REGIONS.map((r) => (
          <section key={r.name} className={r.within ? "sm:col-span-2 lg:col-span-1" : ""}>
            <h2 className="text-[17px] !text-[#ffd98a]">{r.name}</h2>
            <div className={r.within ? "mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-[1fr_2fr]" : "mt-3"}>
              <ul>{r.places.map(row)}</ul>
              {r.within && <div><p className="py-1 text-[14.5px] font-medium text-white">{r.within.name}</p><ul className="grid grid-cols-2 gap-x-6">{r.within.places.map(row)}</ul></div>}
            </div>
          </section>))}
      </div>
    </>
  );
}
