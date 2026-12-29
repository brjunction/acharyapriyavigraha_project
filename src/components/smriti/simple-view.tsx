"use client";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { fold } from "@/lib/content/text";
import { PlayRow } from "./panel";
import { isRelic } from "./relics";
import type { Bhavan, Entry, Group } from "./model";

const FIRST: Record<Group["layout"], number> = { photos: 14, covers: 12, cards: 12, rows: 8, names: 30 };
/* eslint-disable @next/next/no-img-element */
function Items({ g, items }: { g: Group; items: Entry[] }) {
  if (g.layout === "photos") return <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-4 xl:grid-cols-5">{items.map((e) => <li key={e.h}><Link href={e.h} className="group block"><span className="block aspect-[4/3] overflow-hidden rounded-lg bg-[#f1e8d9]">{e.img && <img src={e.img} alt="" loading="lazy" className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.02]" />}</span><span className="mt-2 block text-[14px] font-medium leading-snug text-ink group-hover:text-saffron">{e.t}</span><span className="block text-[12.5px] text-ink-3">{e.s}</span></Link></li>)}</ul>;
  if (g.layout === "covers") return <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5 lg:grid-cols-7">{items.map((e) => <li key={e.h}><Link href={e.h} className="group block"><span className="flex aspect-[3/4] items-end">{e.img && <img src={e.img} alt="" loading="lazy" className="max-h-full w-full rounded-[3px] object-contain object-bottom shadow-[0_8px_18px_-10px_rgba(50,20,0,.6)] transition duration-300 group-hover:-translate-y-0.5" />}</span><span className="mt-2.5 line-clamp-2 block text-[13.5px] leading-snug text-ink group-hover:text-saffron">{e.t}</span></Link></li>)}</ul>;
  if (g.layout === "cards") return <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">{items.map((e) => <li key={e.h + e.t} className="border-t border-line"><Link href={e.h} className="group flex items-center gap-3.5 py-3">{e.img && <span className={`flex h-12 shrink-0 items-center justify-center overflow-hidden rounded-md ${isRelic(e.img) ? "bh-relic-bg w-12 p-1" : "w-[76px] bg-[#f1e8d9]"}`}><img src={e.img} alt="" loading="lazy" className={isRelic(e.img) ? "h-full w-full object-contain" : "h-full w-full object-cover"} /></span>}<span className="min-w-0"><span className="line-clamp-2 block text-[14.5px] leading-snug text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className="block truncate text-[12.5px] text-ink-3">{e.s}</span>}</span></Link></li>)}</ul>;
  if (g.layout === "names") return <ul className="columns-1 gap-x-8 sm:columns-2 xl:columns-3">{items.map((e) => <li key={e.h} className="break-inside-avoid"><Link href={e.h} className="group flex min-h-10 flex-col justify-center py-1.5"><span className="text-[14.5px] leading-snug text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className="text-[12.5px] leading-snug text-ink-3">{e.s}</span>}</Link></li>)}</ul>;
  return <ul className="grid gap-x-10 lg:grid-cols-2">{items.map((e) => <li key={e.h + e.t} className="border-t border-line">{e.track ? <PlayRow r={{ title: e.t, sub: e.s, href: e.h, track: e.track }} className="py-2" /> : <Link href={e.h} className="group flex min-h-[58px] items-center gap-3.5 py-2.5">{e.img && <span className="h-10 w-[60px] shrink-0 overflow-hidden rounded-md bg-[#f1e8d9]"><img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover" /></span>}<span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className="block truncate text-[12.5px] text-ink-3">{e.s}</span>}</span><ArrowRight size={15} className="shrink-0 text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-saffron" /></Link>}</li>)}</ul>;
}

/** No building at all: everything about Śrīla Gurudeva on one page, with one search over all of it. */
export function SimpleView({ data }: { data: Bhavan }) {
  const [q, setQ] = useState(""); const dq = useDeferredValue(q); const [all, setAll] = useState<Record<string, boolean>>({}); const [at, setAt] = useState(data.groups[0]?.id); const field = useRef<HTMLInputElement>(null); const chips = useRef<HTMLUListElement>(null);
  const index = useMemo(() => data.groups.map((g) => g.items.map((e) => fold(`${e.t} ${e.s || ""} ${g.title}`))), [data.groups]);
  const words = fold(dq).split(" ").filter(Boolean);
  const found = data.groups.map((g, k) => ({ g, items: words.length ? g.items.filter((_, i) => words.every((w) => index[k][i].includes(w))) : g.items })).filter((x) => x.items.length); const hits = found.reduce((s, x) => s + x.items.length, 0);
  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((x) => x.isIntersecting && setAt(x.target.id.slice(4))), { rootMargin: "-190px 0px -65% 0px" }); document.querySelectorAll("[id^=all-]").forEach((e) => io.observe(e)); return () => io.disconnect(); }, [dq]);
  useEffect(() => { const c = chips.current?.querySelector<HTMLElement>("[aria-current=true]"); if (c && chips.current) chips.current.scrollTo({ left: c.offsetLeft - 60, behavior: "smooth" }); }, [at]);
  const jump = (id: string) => document.getElementById(`all-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const count = (g: Group, n: number) => (words.length ? n : g.total).toLocaleString("en");
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1240px] px-4 pb-16 sm:px-8">
        <header className="pb-1 pt-6 sm:pt-8"><h2 className="text-[22px] font-semibold text-ink sm:text-[26px]">Everything in Smṛti Bhavan</h2><p className="mt-1.5 text-[14.5px] text-ink-2">All that is kept here in relation to Śrīla Gurudeva, on one page.</p></header>
        <div className="bh-find">
          <label className="relative block max-w-[640px]"><span className="sr-only">Search in Smṛti Bhavan</span><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input ref={field} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} type="search" placeholder="Search photographs, letters, lectures, names…" className="h-12 w-full rounded-full border border-line-strong bg-white pl-11 pr-12 text-[16px] text-ink outline-none transition placeholder:text-ink-3 focus:border-saffron focus:ring-4 focus:ring-[#853500]/10 [&::-webkit-search-cancel-button]:hidden" />{q && <button onClick={() => { setQ(""); field.current?.focus(); }} aria-label="Clear the search" className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:text-saffron"><X size={17} /></button>}</label>
          <ul ref={chips} className="no-scrollbar relative -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 lg:hidden">{found.map(({ g, items }) => <li key={g.id} className="shrink-0"><button aria-current={at === g.id} onClick={() => jump(g.id)} className={`h-9 rounded-full border px-3.5 text-[13.5px] ${at === g.id ? "border-saffron bg-saffron text-white" : "border-line text-ink-2"}`}>{g.title} <span className="tabular-nums opacity-70">{count(g, items.length)}</span></button></li>)}</ul>
        </div>
        <p aria-live="polite" className="sr-only">{words.length ? `${hits} found` : ""}</p>
        <div className="mt-5 gap-12 lg:grid lg:grid-cols-[208px_minmax(0,1fr)]">
          <nav aria-label="Sections" className="hidden lg:block"><ul className="sticky top-[196px] -ml-3">{found.map(({ g, items }) => <li key={g.id}><button aria-current={at === g.id} onClick={() => jump(g.id)} className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-[7px] text-left text-[14px] transition ${at === g.id ? "bg-[#f8efe2] font-medium text-saffron" : "text-ink-2 hover:text-ink"}`}><span className="truncate">{g.title}</span><span className="text-[12.5px] tabular-nums text-ink-3">{count(g, items.length)}</span></button></li>)}</ul></nav>
          <div className="min-w-0 space-y-12">
            {found.map(({ g, items }) => { const n = words.length ? 24 : FIRST[g.layout]; const full = all[g.id] || items.length <= n + 2; return (
              <section key={g.id} id={`all-${g.id}`} aria-labelledby={`h-${g.id}`} className="scroll-mt-[216px] lg:scroll-mt-[186px]">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h3 id={`h-${g.id}`} className="text-[18px] font-semibold text-ink">{g.title} <span className="ml-1 text-[14px] font-normal tabular-nums text-ink-3">{count(g, items.length)}</span></h3><Link href={g.href} className="inline-flex min-h-8 items-center gap-1.5 text-[13.5px] font-medium text-saffron hover:underline">{g.hrefLabel}<ArrowRight size={14} /></Link></div>
                {g.note && <p className="-mt-2 mb-4 max-w-2xl text-[13px] leading-relaxed text-ink-3">{g.note}</p>}
                <Items g={g} items={full ? items : items.slice(0, n)} />
                {!full && <button onClick={() => setAll((s) => ({ ...s, [g.id]: true }))} className="mt-4 h-10 rounded-full border border-line-strong px-5 text-[13.5px] font-medium text-ink transition hover:border-saffron hover:text-saffron">Show all {items.length.toLocaleString("en")}</button>}
              </section>); })}
            {!found.length && <div className="py-14"><p className="text-[16px] text-ink">Nothing here matches “{q}”.</p><p className="mt-1 text-[14px] text-ink-2">Try fewer letters. Names can be typed without marks, for example “gopal”.</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
