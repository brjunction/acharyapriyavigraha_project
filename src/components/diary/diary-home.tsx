"use client";
/* Devotional Diary, the front page. Śrī Gopāl Jiu, to whom it is written, and beneath Him the calendar.
   No page lies open here: a day opens when it is clicked. */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Bookmark, CalendarDays, CalendarHeart, ChevronLeft, ChevronRight, List, Loader2, Search, X } from "lucide-react";
import { langName } from "@/lib/content/book-langs";
import { LanguagePicker } from "./language";
import { DatePicker, YearView } from "./calendar";
import { GOPAL, GOPAL_ALT, MON, pad, plural, store, weekday, when } from "./dates";
import type { Entry } from "./diary-reader";

type Hit = { title: string; href: string; snippet: string };
const to = (e: Entry) => `/gurudeva/diaries/${e.slug}`;

export function DiaryHome({ entries, cover, langs }: { entries: Entry[]; langs: { lang: string; pages: number }[]; cover?: { image: string; caption: string | null } | null }) {
  const years = useMemo(() => Array.from(new Set(entries.map((e) => e.date?.slice(0, 4)).filter(Boolean) as string[])).sort(), [entries]);
  const undated = useMemo(() => entries.filter((e) => !e.date), [entries]);
  const [year, setYear] = useState(years[0] || ""); const [mode, setMode] = useState<"calendar" | "list">("calendar");
  const [last, setLast] = useState<Entry | null>(null); const [saved, setSaved] = useState<Entry[]>([]); const [today, setToday] = useState<Entry[]>([]);
  const [lang, setLang] = useState("en");
  const [q, setQ] = useState(""); const [res, setRes] = useState<Hit[] | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => {
    const l = entries.find((e) => e.slug === store.get<string>("tj_diary_last")) || null; setLast(l); if (l?.date) setYear(l.date.slice(0, 4));
    const s = store.get<string[]>("tj_diary_saved") || []; setSaved(entries.filter((e) => s.includes(e.slug)));
    const d = new Date(); setToday(entries.filter((e) => e.date?.endsWith(`-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`)));
    try { const g = localStorage.getItem("tj_diary_lang"); if (g) setLang(g); } catch {}
  }, [entries]);
  useEffect(() => {
    const w = q.trim(); if (w.length < 2) { setRes(null); setBusy(false); return; } let live = true; setBusy(true);
    const h = setTimeout(() => fetch(`/api/diary?reader=1&q=${encodeURIComponent(w)}`).then((r) => r.json()).then((r) => live && setRes(r)).catch(() => live && setRes([])).finally(() => live && setBusy(false)), 300);
    return () => { live = false; clearTimeout(h); };
  }, [q]);
  const image = cover?.image || GOPAL; const k = years.indexOf(year); const inYear = entries.filter((e) => e.date?.startsWith(year));
  const first = last || entries[0];
  const seg = (on: boolean) => `flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] transition ${on ? "bg-page font-medium text-ink shadow-sm" : "text-ink-2 hover:text-ink"}`;
  const step = "flex size-9 items-center justify-center rounded-full border border-line text-ink-2 transition enabled:hover:border-ink enabled:hover:text-ink disabled:opacity-30";

  return (
    <div className="bg-page">
      <section className="dh">
        <span aria-hidden className="dh-air" style={{ backgroundImage: `url("${image}")` }} />
        <div className="dh-in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={cover?.caption || GOPAL_ALT} width={987} height={1172} fetchPriority="high" className="dh-img" />
          <div className="dh-text">
            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-[46px] xl:text-[56px]">Devotional Diary</h1>
            <p className="mt-5 max-w-[460px] text-balance text-[16px] leading-[1.7] text-[#f3e6d6] xl:text-[17px]">Throughout his life Śrīla Gurudeva wrote to his beloved Deity, Śrī Gopāl Jiu, day after day.</p>
            <p className="mt-4 max-w-[460px] text-balance text-[14.5px] max-md:order-1 max-md:mt-3 leading-[1.7] text-[#e3d0bb]">HH Haladhara Swami Guru Maharaja, disciples and followers are currently systematically translating the diaries from Oriya to English. Updates regarding new publications will be found here on this page.</p>
            {first && <div className="mt-8 flex flex-wrap gap-3 max-md:mt-7 max-md:justify-center max-sm:gap-2.5">
              <Link href={to(first)} className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full bg-white px-6 max-sm:gap-2 max-sm:px-[18px] max-[379px]:px-3.5! max-[379px]:text-[14px] text-[14.5px] font-semibold text-[#3a1c0c] transition hover:bg-[#ffeedd]">{last ? `Continue, ${when(last)}` : "Open the diary"}<ArrowRight size={16} /></Link>
              <a href="#days" className="inline-flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/40 px-6 max-sm:gap-2 max-sm:px-[18px] max-[379px]:px-3.5! max-[379px]:text-[14px] text-[14.5px] font-medium text-white transition hover:border-white hover:bg-white/10"><CalendarDays size={16} />Choose a date</a>
            </div>}
            {first && <div className="mt-5 max-md:mt-3 max-md:text-center">
              <LanguagePicker value={lang} ready={langs.map((l) => ({ lang: l.lang, note: plural(l.pages) }))} heading="Read the diary in your language" onPick={(l) => { setLang(l); try { localStorage.setItem("tj_diary_lang", l); } catch {} }} className="-ml-3 inline-flex h-11 items-center gap-2 rounded-full px-3 text-[14.5px] text-white transition hover:bg-white/10 max-md:ml-0" />
              {!langs.some((l) => l.lang === lang) && <p role="status" className="mt-1 max-w-[460px] text-balance text-[13.5px] leading-relaxed text-[#e3d0bb] max-md:mx-auto">No page is translated into {langName(lang)} yet. You will read the English.</p>}
            </div>}
          </div>
        </div>
      </section>

      {entries.length > 0 && <section id="days" className="mx-auto max-w-[1240px] scroll-mt-[34px] max-sm:scroll-mt-[44px] px-5 pb-16 pt-10 sm:px-8 sm:pt-12" aria-label="Find a day">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          {!res && <div className="max-sm:w-full max-sm:text-center"><h2 className="text-[24px] font-semibold tracking-[-0.018em] text-ink sm:text-[28px]">Choose a day</h2><p className="mt-1 text-[14px] text-ink-3">Every coloured day has a page. Open any one.</p></div>}
          {!res && <span className="flex-1 max-sm:hidden" />}
          {!res && <div role="group" aria-label="Show as" className="flex rounded-lg bg-band p-1 max-sm:mx-auto">
            <button aria-pressed={mode === "calendar"} onClick={() => setMode("calendar")} className={seg(mode === "calendar")}><CalendarDays size={14} />Calendar</button>
            <button aria-pressed={mode === "list"} onClick={() => setMode("list")} className={seg(mode === "list")}><List size={14} />List</button>
          </div>}
          <label className={`relative block w-full ${res ? "mx-auto max-w-[760px]" : "sm:w-[260px]"}`}><Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} aria-label="Search the diary" placeholder="Search the diary" className="h-10 w-full rounded-lg border border-line-strong bg-page pl-10 pr-10 text-[14px] text-ink outline-none transition focus:border-saffron" />
            {busy ? <Loader2 size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-ink-3" /> : q && <button onClick={() => setQ("")} aria-label="Clear the search" className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-ink-3 hover:text-ink"><X size={15} /></button>}</label>
        </div>

        {res ? <div className="mx-auto mt-6 max-w-[760px]"><p className="mb-2 text-[13px] text-ink-3" role="status">{res.length ? plural(res.length) : `No page has “${q.trim()}”.`}</p>
          <div className="divide-y divide-line">{res.map((r) => <Link key={r.href} href={r.href} className="group block py-5"><p className="text-[16px] font-semibold text-ink transition group-hover:text-saffron">{r.title}</p><p className="mt-1.5 text-[14.5px] leading-[1.7] text-ink-2">{r.snippet}</p></Link>)}</div></div> : <>
          {years.length > 1 && <div role="group" aria-label="Year" className="mt-5 flex border-b border-line max-sm:hidden">{years.map((y) => <button key={y} aria-pressed={y === year} onClick={() => setYear(y)} className={`-mb-px min-w-0 max-w-[92px] flex-1 border-b-2 pb-2.5 pt-1 text-center text-[15px] tabular-nums transition ${y === year ? "border-saffron font-semibold text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>{y}</button>)}</div>}
          {mode === "calendar" ? <>
            <div key={year} className="dh-in-soft mt-6 max-sm:hidden"><YearView list={entries} year={year} /></div>
            <div className="mt-5 rounded-2xl border border-line p-3 text-ink sm:hidden"><DatePicker list={entries} at={last?.date} big /></div>
          </> : <>
            <div className="mt-5 flex items-center gap-2 sm:hidden"><button className={step} disabled={k <= 0} onClick={() => setYear(years[k - 1])} aria-label="Earlier year"><ChevronLeft size={17} /></button><span className="flex-1 text-center text-[18px] font-semibold tabular-nums text-ink">{year}</span><button className={step} disabled={k >= years.length - 1} onClick={() => setYear(years[k + 1])} aria-label="Later year"><ChevronRight size={17} /></button></div>
            <div key={year} className="dh-in-soft mt-5 divide-y divide-line sm:mt-3">{inYear.map((e) => <Link key={e.slug} href={to(e)} className="group flex items-center gap-5 py-4">
              <span className="w-10 text-right text-[26px] font-semibold leading-none tabular-nums text-ink transition group-hover:text-saffron">{Number(e.date!.slice(8))}</span>
              <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium text-ink">{MON[Number(e.date!.slice(5, 7)) - 1]} {year}</span><span className="block truncate text-[13px] text-ink-3">{[weekday(e), e.place].filter(Boolean).join(", ")}</span></span>
              <ArrowRight size={17} className="text-ink-3 transition group-hover:translate-x-1 group-hover:text-saffron" /></Link>)}</div></>}
          <Shelf icon={<CalendarHeart size={16} />} title="On this day" list={today} />
          <Shelf icon={<Bookmark size={16} />} title="Your saved pages" list={saved} />
          <Shelf title="Undated pages" list={undated} />
        </>}
      </section>}
    </div>);
}

function Shelf({ icon, title, list }: { icon?: React.ReactNode; title: string; list: Entry[] }) {
  if (!list.length) return null;
  return <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-6 max-sm:flex-col max-sm:justify-center"><h3 className="flex items-center gap-2 text-[14px] font-semibold text-ink">{icon && <span className="text-saffron">{icon}</span>}{title}</h3><div className="flex flex-wrap gap-2 max-sm:justify-center">{list.map((e) => <Link key={e.slug} href={to(e)} className="flex h-9 items-center rounded-full border border-line-strong px-4 text-[13.5px] text-ink transition hover:border-saffron hover:text-saffron">{when(e)}</Link>)}</div></div>;
}
