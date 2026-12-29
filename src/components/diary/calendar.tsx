"use client";
/* The two calendars of the Diary.
   DatePicker: one month at a time, then the months of a year, then the years. ‹ › go to the next month that has a page, so no one steps through empty months.
   YearView: the twelve months of one year on one screen. Only written days can be opened. */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { MON, WD, monthShape, pad, plural, weekday, when } from "./dates";
import type { Entry } from "./diary-reader";

const href = (e: Entry) => `/gurudeva/diaries/${e.slug}`;
function useDays(list: Entry[]) {
  return useMemo(() => {
    const day = new Map<string, Entry[]>(), count = new Map<string, number>();
    list.forEach((e) => { if (!e.date) return; day.set(e.date, [...(day.get(e.date) || []), e]); for (const k of [e.date.slice(0, 7), e.date.slice(0, 4)]) count.set(k, (count.get(k) || 0) + 1); });
    const months = [...count.keys()].filter((k) => k.length === 7).sort(), years = [...count.keys()].filter((k) => k.length === 4).sort();
    return { day, count, months, years };
  }, [list]);
}

export function DatePicker({ list, at, big = false, onOpen }: { list: Entry[]; at?: string | null; big?: boolean; onOpen?: () => void }) {
  const { day, count, months, years } = useDays(list);
  const home = at?.slice(0, 7) || months[months.length - 1] || "1985-01";
  const [mode, setMode] = useState<"days" | "months" | "years">("days"); const [ym, setYm] = useState(home);
  useEffect(() => { setYm(home); setMode("days"); }, [home]);
  const y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7)); const { lead, days } = monthShape(y, m);
  const to = (d: 1 | -1) => mode === "days" ? (d > 0 ? months.find((k) => k > ym) : [...months].reverse().find((k) => k < ym))
    : (() => { const yy = d > 0 ? years.find((k) => k > String(y)) : [...years].reverse().find((k) => k < String(y)); return yy && months.find((k) => k.startsWith(yy)); })();
  const arrow = "flex size-9 shrink-0 items-center justify-center rounded-full transition enabled:hover:bg-current/8 disabled:opacity-25";
  const tile = (on: boolean, n: number) => `rounded-lg py-2.5 text-center transition ${on ? "bg-saffron text-white" : n ? "hover:bg-current/8" : "opacity-30"}`;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button disabled={mode === "years" || !to(-1)} onClick={() => setYm(to(-1)!)} aria-label={mode === "days" ? "Earlier month with pages" : "Earlier year"} className={arrow}><ChevronLeft size={17} /></button>
        <div className="flex items-center gap-0.5 text-[15px] font-semibold">
          {mode === "years" ? <span className="px-2 py-1">Choose a year</span> : <>
            {mode === "days" && <button onClick={() => setMode("months")} className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-current/8">{MON[m - 1]}<ChevronDown size={13} className="opacity-50" /></button>}
            <button onClick={() => setMode("years")} className="flex items-center gap-1 rounded-md px-2 py-1 tabular-nums hover:bg-current/8">{y}<ChevronDown size={13} className="opacity-50" /></button></>}
        </div>
        <button disabled={mode === "years" || !to(1)} onClick={() => setYm(to(1)!)} aria-label={mode === "days" ? "Later month with pages" : "Later year"} className={arrow}><ChevronRight size={17} /></button>
      </div>
      {mode === "days" && <div className={`grid grid-cols-7 justify-items-center text-center tabular-nums ${big ? "gap-y-1 text-[15px]" : "gap-y-0.5 text-[13px]"}`}>
        {WD.map((d) => <abbr key={d} title={d} className="pb-1.5 text-[11px] font-medium no-underline opacity-55">{d.slice(0, big ? 3 : 1)}</abbr>)}
        {Array.from({ length: lead }, (_, k) => <span key={`b${k}`} />)}
        {Array.from({ length: days }, (_, k) => { const key = `${ym}-${pad(k + 1)}`; const x = day.get(key); const size = big ? "size-11" : "size-9"; const on = key === at;
          return x ? <Link key={key} href={href(x[0])} onClick={onOpen} aria-label={`Open ${when(x[0])}`} aria-current={on ? "date" : undefined} className={`flex ${size} items-center justify-center rounded-full font-semibold transition ${on ? "bg-saffron text-white" : "bg-saffron/12 text-saffron hover:bg-saffron hover:text-white"}`}>{k + 1}</Link>
            : <span key={key} className={`flex ${size} items-center justify-center opacity-40`}>{k + 1}</span>; })}
      </div>}
      {mode === "months" && <div className="grid grid-cols-3 gap-1.5 text-[13.5px]">{MON.map((n, k) => { const key = `${y}-${pad(k + 1)}`, c = count.get(key) || 0; return <button key={n} disabled={!c} onClick={() => { setYm(key); setMode("days"); }} className={tile(key === home, c)}><span className="block font-medium">{n.slice(0, 3)}</span><span className="block text-[11px] opacity-70">{c ? plural(c) : "–"}</span></button>; })}</div>}
      {mode === "years" && <div className="grid max-h-[280px] grid-cols-3 gap-1.5 overflow-y-auto text-[13.5px]">{years.map((yy) => <button key={yy} ref={yy === home.slice(0, 4) ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined} onClick={() => { setYm(months.find((k) => k.startsWith(yy))!); setMode("months"); }} className={tile(yy === home.slice(0, 4), 1)}><span className="block font-medium tabular-nums">{yy}</span><span className="block text-[11px] opacity-70">{plural(count.get(yy)!)}</span></button>)}</div>}
    </div>);
}

/** One year on one screen. */
export function YearView({ list, year }: { list: Entry[]; year: string }) {
  const { day, count } = useDays(list); const y = Number(year);
  /* a few pages in the year stand out in full colour; a year full of them stays light */
  const mark = (count.get(year) || 0) > 60 ? "bg-saffron/12 text-saffron hover:bg-saffron hover:text-white" : "bg-saffron text-white";
  return (
    <div className="grid grid-cols-3 gap-x-10 gap-y-6 lg:grid-cols-4 xl:grid-cols-6 xl:gap-x-9">
      {MON.map((name, i) => { const ym = `${year}-${pad(i + 1)}`, c = count.get(ym) || 0; const { lead, days } = monthShape(y, i + 1);
        return (
          <section key={name} aria-label={`${name} ${year}, ${plural(c)}`}>
            <h3 className={`mb-1.5 flex items-baseline justify-between border-b pb-1.5 text-[13.5px] ${c ? "border-saffron font-semibold text-ink" : "border-line font-medium text-ink-3"}`}>{name}{c > 0 && <span className="text-[11.5px] font-medium tabular-nums text-saffron">{c}</span>}</h3>
            <div className="grid grid-cols-7 justify-items-center text-[11.5px] tabular-nums">
              {Array.from({ length: lead }, (_, k) => <span key={`b${k}`} />)}
              {Array.from({ length: days }, (_, k) => { const x = day.get(`${ym}-${pad(k + 1)}`);
                return x ? <span key={k} className="group relative flex">
                  <Link href={href(x[0])} aria-label={`Open ${when(x[0])}`} className={`relative flex size-6 items-center justify-center rounded-full font-semibold transition duration-200 hover:scale-[1.18] focus-visible:scale-[1.18] ${mark}`}>{k + 1}</Link>
                  <span role="presentation" className={`pointer-events-none absolute bottom-[calc(100%+10px)] z-20 w-max max-w-[220px] translate-y-1 rounded-lg bg-[#1f1712] px-3.5 py-2.5 text-left text-white opacity-0 shadow-lg transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 ${i % 6 > 3 ? "right-0" : "left-0"}`}><span className="block text-[13px] font-semibold">{when(x[0])}</span><span className="block text-[12px] text-white/70">{[weekday(x[0]), x[0].place].filter(Boolean).join(", ")}</span></span>
                </span> : <span key={k} className="flex h-6 w-[25px] items-center justify-center text-ink-3/70">{k + 1}</span>; })}
            </div>
          </section>); })}
    </div>);
}
