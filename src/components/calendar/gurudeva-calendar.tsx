"use client";
/* Gurudeva calendar: a wall calendar. His photograph for the month, the month with its moon, and the day you touch. */
import { OptionList } from "@/components/ui/option-list";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import type { CalEvent, Lunar } from "@/lib/content/calendar-days";
import { MONTHS, KINDS, PHOTOS, kindOf, isHis, isoOf, longDate, moonOn, breakFast, daysBetween } from "@/lib/content/calendar-words";
import { Moon } from "./moon";

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const away = (n: number) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
const arrow = "flex size-10 items-center justify-center rounded-full border border-[#e6d8c2] bg-white text-[#5d534b] transition hover:border-[#853500] hover:text-[#853500] disabled:pointer-events-none disabled:opacity-35";

function Fast({ e }: { e: CalEvent }) {
  if (!e.fasting && !e.paran) return null;
  return <p className="mt-1 text-[13px] leading-relaxed text-[#5d534b]">{e.fasting}{e.paran && <><br />Break the fast the next day, <b className="whitespace-nowrap font-semibold text-[#211a15]">{breakFast(e.paran)}</b></>}</p>;
}

export function GurudevaCalendar({ events, lunar, checked, today: t0 }: { checked: boolean; events: CalEvent[]; lunar: Lunar; today: string }) {
  const places = useMemo(() => Array.from(new Set(events.map((e) => e.location))), [events]);
  const [place, setPlace] = useState(places.includes("Bhubaneswar") ? "Bhubaneswar" : places[0] || "");
  const [today, setToday] = useState(t0); useEffect(() => { const d = new Date(); setToday(isoOf(d.getFullYear(), d.getMonth(), d.getDate())); }, []);
  const ev = useMemo(() => events.filter((e) => e.location === place), [events, place]);
  const by = useMemo(() => { const m = new Map<string, CalEvent[]>(); for (const e of ev) m.set(e.date, [...(m.get(e.date) || []), e]); return m; }, [ev]);
  const [[y, m], setYm] = useState<[number, number]>([+t0.slice(0, 4), +t0.slice(5, 7) - 1]);
  const [day, setDay] = useState(t0); const [only, setOnly] = useState("");
  const first = events[0]?.date.slice(0, 7) || t0.slice(0, 7), last = events[events.length - 1]?.date.slice(0, 7) || t0.slice(0, 7);
  const ym = `${y}-${String(m + 1).padStart(2, "0")}`; const low = first < t0.slice(0, 7) ? first : t0.slice(0, 7);
  const show = (iso: string) => { setYm([+iso.slice(0, 4), +iso.slice(5, 7) - 1]); setDay(iso); };
  const turn = (k: number) => { const n = isoOf(y, m + k, 1); setYm([+n.slice(0, 4), +n.slice(5, 7) - 1]); const f = ev.find((e) => e.date.startsWith(n.slice(0, 7))); setDay(today.startsWith(n.slice(0, 7)) ? today : f?.date || n); };
  const pad = new Date(Date.UTC(y, m, 1)).getUTCDay(), count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells = Array.from({ length: Math.ceil((pad + count) / 7) * 7 }, (_, i) => (i < pad || i >= pad + count ? null : isoOf(y, m, i - pad + 1)));
  const soon = ev.find((e) => e.date >= today); const his = ev.find((e) => e.date >= today && isHis(e.title));
  const list = by.get(day) || []; const moon = moonOn(day, lunar); const photo = PHOTOS[m];
  /* a year of which only the last weeks are known is not worth a list */
  const years = useMemo(() => Array.from(new Set(ev.map((e) => e.date.slice(0, 4)))).filter((k, _, all) => all.length === 1 || new Set(ev.filter((e) => e.date.startsWith(k)).map((e) => e.date.slice(5, 7))).size > 3), [ev]); const year = years.includes(String(y)) ? String(y) : years.find((k) => +k > y) || years[years.length - 1];

  return (
    <>
      {soon && <div className="border-b border-[#f0e4d1] bg-[#fdf8f0]"><div className="mx-auto flex max-w-[1180px] flex-wrap gap-x-10 gap-y-2 px-4 py-3.5 text-[13.5px] text-[#5d534b] sm:px-6">
        <button type="button" onClick={() => show(soon.date)} className="group text-left"><b className="font-semibold text-[#211a15] group-hover:text-[#853500]">{soon.title}</b> {away(daysBetween(today, soon.date))}, {longDate(soon.date, false)}</button>
        {his && his !== soon && <button type="button" onClick={() => show(his.date)} className="group text-left"><b className="font-semibold text-[#853500]">{his.title}</b> {away(daysBetween(today, his.date))}, {longDate(his.date, false)}</button>}
      </div></div>}

      <div className="mx-auto max-w-[1180px] px-4 py-7 sm:px-6 sm:py-10">
        <div className="grid gap-7 lg:grid-cols-[292px_minmax(0,1fr)] lg:gap-9">
          <div className="order-2 grid gap-6 sm:grid-cols-[minmax(0,250px)_minmax(0,1fr)] lg:order-1 lg:block">
            <div className="order-2 aspect-[7/8.6] overflow-hidden rounded-2xl bg-[#efe6d8] sm:order-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={photo.id} src={`/photos/gallery/large/${photo.id}.webp`} alt={photo.alt} className="size-full origin-top scale-[1.06] animate-[fadeIn_.5s_ease] object-cover object-top" />
            </div>
            <div className="order-1 sm:order-2 lg:mt-5" aria-live="polite">
              <p className="text-[17px] font-semibold tracking-[-0.01em] text-[#211a15]">{longDate(day, false)}</p>
              {moon && <p className="mt-1.5 flex items-center gap-2 text-[13px] text-[#5d534b]"><Moon t={moon.t} size={18} />{moon.tithi}, {moon.masa}</p>}
              {list.length ? <ul className="mt-4 space-y-4">{list.map((e) => { const k = kindOf(e.kind); return (
                <li key={e.title}><span className="flex items-baseline gap-2.5"><span aria-hidden className="size-2 shrink-0 -translate-y-px rounded-full" style={{ background: k.ink }} /><b className="text-[15px] font-semibold leading-snug text-[#211a15]">{e.title}</b></span>
                  <div className="pl-[18px]">{!/appearance|ekādaśī/i.test(e.title) && k.label && <p className="text-[12.5px]" style={{ color: k.ink }}>{k.label}</p>}<Fast e={e} />{e.description && <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-[#5d534b]">{e.description}</p>}{e.link && <a href={e.link} className="mt-1 inline-block text-[13px] font-medium text-[#853500] underline underline-offset-2">Read more</a>}</div></li>); })}</ul>
                : <p className="mt-4 text-[13.5px] text-[#6b6058]">No festival or fast on this day.</p>}
              <Link href={`/gurudeva/on-this-day?d=${day.slice(5)}`} className="group mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#853500]">Śrīla Gurudeva on this day <ArrowRight size={14} className="transition group-hover:translate-x-0.5" /></Link>
            </div>
          </div>

          <div className="order-1 min-w-0 lg:order-2">
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-3">
              <h2 className="mr-auto text-[24px] font-semibold tracking-[-0.025em] text-[#211a15] sm:text-[30px]">{MONTHS[m]} <span className="font-normal text-[#8a7d70]">{y}</span></h2>
              {places.length > 1 && <OptionList label="Place" value={place} onChange={setPlace} options={places.map((p) => ({ value: p, label: p }))} icon={<MapPin size={15} className="text-[#853500]" />} className="h-10 rounded-full border border-[#e6d8c2] bg-white pl-3.5 pr-3 text-[13px] text-[#5d534b]" />}
              {ym !== today.slice(0, 7) && <button type="button" onClick={() => show(today)} className="h-10 rounded-full border border-[#e6d8c2] bg-white px-4 text-[13px] font-medium text-[#5d534b] transition hover:border-[#853500] hover:text-[#853500]">Today</button>}
              <span className="flex gap-2"><button type="button" className={arrow} disabled={ym <= low} onClick={() => turn(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button><button type="button" className={arrow} disabled={ym >= last} onClick={() => turn(1)} aria-label="Next month"><ChevronRight size={18} /></button></span>
            </div>
            <div className="grid grid-cols-7 text-center text-[11.5px] font-medium text-[#8a7d70] sm:text-[12.5px]">{WEEK.map((d) => <span key={d} className="pb-2">{d}</span>)}</div>
            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-[#eadfce] bg-[#f0e7d9]">
              {cells.map((k, i) => {
                if (!k) return <span key={i} className="bg-[#fdfaf5]" />;
                const es = by.get(k) || []; const mo = moonOn(k, lunar); const on = k === day; const own = es.some((e) => isHis(e.title));
                return (
                  <button key={k} type="button" onClick={() => setDay(k)} aria-pressed={on} aria-label={`${longDate(k)}${es.length ? `: ${es.map((e) => e.title).join(", ")}` : ""}`}
                    className={`relative flex h-[58px] flex-col items-stretch p-1 text-left transition sm:h-[88px] sm:p-2 ${own ? "bg-[#fdeed8] hover:bg-[#fbe5c7]" : "bg-white hover:bg-[#fdf8f0]"} ${on ? "z-10 shadow-[inset_0_0_0_2px_#853500]" : ""}`}>
                    <span className="flex items-center justify-between"><span className={`flex size-6 items-center justify-center rounded-full text-[12.5px] tabular-nums sm:text-[13.5px] ${k === today ? "bg-[#853500] font-semibold text-white" : es.length ? "font-semibold text-[#211a15]" : "text-[#6b6058]"}`}>{+k.slice(8)}</span>{mo && <Moon t={mo.t} size={13} className="mr-0.5" />}</span>
                    <span className="mt-1.5 flex justify-center gap-1 sm:hidden">{es.slice(0, 3).map((e) => <i key={e.title} className="size-1.5 rounded-full" style={{ background: kindOf(e.kind).ink }} />)}</span>
                    <span className="mt-1 hidden min-w-0 sm:block">{es.slice(0, 2).map((e, j) => <span key={e.title} className={`text-[11px] font-medium leading-[14px] ${es.length === 1 ? "line-clamp-3" : j || es.length > 2 ? "block truncate" : "line-clamp-2"}`} style={{ color: kindOf(e.kind).ink }}>{e.title}</span>)}{es.length > 2 && <span className="block text-[11px] leading-[14px] text-[#6b6058]">and {es.length - 2} more</span>}</span>
                  </button>);
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-[#5d534b]">{["ekadashi", "festival", "appearance", "disappearance"].map((k) => <span key={k} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: KINDS[k].ink }} />{KINDS[k].label}</span>)}</div>
            {!checked && <p className="mt-3 text-[12.5px] leading-relaxed text-[#6b6058]">These days are worked out by computer and still wait to be checked by a senior devotee. <a href="#how" className="text-[#853500] underline underline-offset-2">How they are worked out</a></p>}
          </div>
        </div>
      </div>

      {year && <section className="border-t border-[#f0e4d1] bg-[#fdfaf6]"><div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-[21px] font-semibold tracking-[-0.02em] text-[#211a15] sm:text-[26px]">The year {year}</h2>
          <div className="flex flex-wrap gap-1.5">{[["", "All"], ["ekadashi", "Ekādaśīs"], ["festival", "Festivals"], ["days", "Appearance and disappearance"]].map(([k, l]) => <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)} className={`h-9 rounded-full px-3.5 text-[13px] font-medium transition ${only === k ? "bg-[#853500] text-white" : "bg-white text-[#5d534b] shadow-[inset_0_0_0_1px_#e6d8c2] hover:text-[#853500]"}`}>{l}</button>)}</div></div>
        <div className="mt-7 gap-10 sm:columns-2 lg:columns-3">{MONTHS.map((name, i) => {
          const es = ev.filter((e) => e.date.startsWith(`${year}-${String(i + 1).padStart(2, "0")}`) && (!only || e.kind === only || (only === "days" && /appearance/.test(e.kind)))); if (!es.length) return null;
          return <div key={name} className="mb-8 break-inside-avoid"><h3 className="border-b border-[#eadfce] pb-2 text-[14px] font-semibold text-[#853500]">{name}</h3><ul>{es.map((e) => <li key={e.date + e.title}><button type="button" onClick={() => { show(e.date); document.getElementById("month")?.scrollIntoView({ behavior: "smooth" }); }} className="group flex w-full gap-3 py-[7px] text-left text-[13.5px] leading-snug"><span className="w-[52px] shrink-0 tabular-nums text-[#8a7d70]">{WEEK[new Date(e.date).getUTCDay()]} {+e.date.slice(8)}</span><span className={`group-hover:text-[#853500] ${isHis(e.title) ? "font-semibold text-[#853500]" : "text-[#211a15]"}`}>{e.title}{e.kind === "disappearance" && !/disappearance/.test(e.title) && <span className="text-[#6b6058]">, disappearance</span>}{e.kind === "appearance" && !/appearance/.test(e.title) && /^Śrīla|Ācārya/.test(e.title) && <span className="text-[#6b6058]">, appearance</span>}</span></button></li>)}</ul></div>; })}</div>
        <div id="how" className="mt-2 max-w-3xl scroll-mt-24 space-y-2 border-t border-[#eadfce] pt-6 text-[13px] leading-relaxed text-[#5d534b]">
          <h3 className="text-[14.5px] font-semibold text-[#211a15]">How these days are worked out</h3>
          <p>A computer worked out the sun, the moon and the tithis for Bhubaneswar, and applied the Vaiṣṇava rules for Ekādaśī. Done in the same way for Bangalore, it gave the same 26 Ekādaśīs that ISKCON Bangalore published for March 2026 to March 2027. {checked ? "A senior devotee has checked the days." : "A senior devotee has not checked the days yet, so please confirm a fast with your temple."} A mistake can be corrected at any time; <Link href="/about/contact" className="text-[#853500] underline underline-offset-2">please tell us</Link>.</p>
          <p>Days and times are for Bhubaneswar, Odisha. In other places the sun rises at another time, so a fast can fall on another day. Please follow the calendar of your own temple.</p></div>
      </div></section>}
    </>
  );
}
