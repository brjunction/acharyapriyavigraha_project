"use client";
/* The list of news, by month. A search and the years appear by themselves once there is enough to look through. */
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import type { NewsItem } from "./news";
import s from "./news.module.css";

const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const month = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const STEP = 24, MANY = 14;
const Go = ({ href, className, children }: { href?: string; className: string; children: React.ReactNode }) => !href ? <div className={className}>{children}</div> : /^https?:/.test(href) ? <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a> : <Link href={href} className={className}>{children}</Link>;
const Kind = ({ i }: { i: NewsItem }) => i.kind ? <><span className={i.urgent ? "font-semibold text-[#a3281e]" : "font-medium text-[#2f6b41]"}>{i.kind}</span><span aria-hidden className="mx-2 text-[#b9c9bb]">|</span></> : null;

export function NewsList({ items }: { items: NewsItem[] }) {
  const [q, setQ] = useState(""); const [year, setYear] = useState(""); const [n, setN] = useState(STEP);
  const years = useMemo(() => [...new Set(items.map((i) => i.date.slice(0, 4)))], [items]);
  const many = items.length > MANY; const looking = Boolean(q.trim() || year);
  const found = items.filter((i) => (!year || i.date.startsWith(year)) && (!q.trim() || plain(`${i.title} ${i.text}`).includes(plain(q.trim()))));
  const lead = looking ? undefined : found[0]; const rest = lead ? found.slice(1) : found;
  const months = new Map<string, NewsItem[]>(); rest.slice(0, n).forEach((i) => { const k = month(i.date); months.set(k, [...(months.get(k) || []), i]); });
  return (
    <>
      {many && (
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1 sm:max-w-[340px]"><Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input type="search" value={q} onChange={(e) => { setQ(e.target.value); setN(STEP); }} placeholder="Search the news" aria-label="Search the news" className="h-11 w-full rounded-full border border-[#cfddcf] bg-white pl-11 pr-4 text-[14.5px] outline-none transition focus:border-[#2f6b41] focus:ring-4 focus:ring-[#2f6b41]/10" /></label>
          {years.length > 1 && <div className="flex flex-wrap gap-2">{["", ...years].map((y) => <button key={y} type="button" aria-pressed={year === y} onClick={() => { setYear(y); setN(STEP); }} className={`h-9 rounded-full px-4 text-[13.5px] font-medium transition ${year === y ? "bg-[#1d5a37] text-white" : "bg-[#eef4eb] text-[#2f5a3e] hover:bg-[#dfebdc]"}`}>{y || "All years"}</button>)}</div>}
        </div>)}
      {lead && (
        <Go href={lead.href} className={`${s.lead} group`}>
          {lead.img && !lead.phone && /* eslint-disable-next-line @next/next/no-img-element */ <div className={s.leadPic}><img src={lead.img} alt="" style={{ objectPosition: lead.pos }} /></div>}
          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-10">
            <p className="text-[13.5px] text-[#4f6a57]"><Kind i={lead} />{day(lead.date)}</p>
            <h2 className="mt-2.5 text-[23px] leading-[1.2] text-[#12331f] sm:text-[28px]">{lead.title}</h2>
            {lead.text && <p className="mt-3 whitespace-pre-line text-[15.5px] leading-[1.7] text-[#3f5446]">{lead.text}</p>}
            {lead.href && <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1d5a37]">{lead.cta || "Open it"}<ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>}
          </div>
        </Go>)}
      <div className={`space-y-10 ${lead ? "mt-12 sm:mt-14" : ""}`}>
        {[...months].map(([m, xs]) => (
          <section key={m} className={s.month}>
            <h2 className={`${s.monthName} text-[16px] text-[#1d5a37] min-[860px]:pt-6`}>{m}</h2>
            <ul className="border-[var(--line)] max-[859px]:border-t">
              {xs.map((i, k) => (
                <li key={k}><Go href={i.href} className={`${s.row} group ${i.img ? "" : "!grid-cols-1"}`}>
                  <div className="min-w-0"><p className="text-[13px] text-ink-3"><Kind i={i} />{day(i.date)}</p><h3 className="mt-1 text-[16.5px] leading-snug text-ink transition group-hover:text-[#1d5a37] sm:text-[18px]">{i.title}</h3>{i.text && <p className="mt-1.5 max-w-[40rem] whitespace-pre-line text-[14.5px] leading-[1.65] text-ink-2">{i.text}</p>}{i.href && i.cta && <span className="mt-2.5 inline-flex items-center gap-1 text-[13.5px] font-medium text-[#1d5a37]">{i.cta}<ArrowRight size={14} /></span>}</div>
                  {i.img && /* eslint-disable-next-line @next/next/no-img-element */ <div className={s.thumb} data-phone={i.phone ? "" : undefined}><img src={i.img} alt="" loading="lazy" style={{ objectPosition: i.pos }} /></div>}
                </Go></li>))}
            </ul>
          </section>))}
      </div>
      {looking && !found.length && <p className="py-14 text-center text-[15px] text-ink-2">Nothing was found. Try another word{year ? " or another year" : ""}.</p>}
      {rest.length > n && <button type="button" onClick={() => setN(n + STEP)} className="mx-auto mt-10 flex h-11 items-center rounded-full bg-[#1d5a37] px-6 text-[14px] font-medium text-white transition hover:bg-[#12402a]">Show older news</button>}
    </>
  );
}
