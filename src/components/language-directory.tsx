"use client";
/* Every language: those that have a page of their own first, then the ones waiting for a translator, by region. */
import Link from "next/link";
import { OptionList } from "@/components/ui/option-list";
import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { ALL_LANGUAGES, REGIONS, STATUS_LABEL, type Lang, type LangStatus } from "@/lib/languages";

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const to = (l: Lang) => (l.code === "en" ? "/" : `/${l.code}`);
const H = ({ children, n }: { children: React.ReactNode; n: number }) => <div className="mb-6 flex items-center gap-4"><h2 className="whitespace-nowrap text-[20px] text-ink sm:text-[22px]">{children}</h2><span className="text-[13px] tabular-nums text-ink-3">{n}</span><span className="h-px flex-1 bg-gradient-to-r from-[#e3cfab] to-[#e3cfab]/10" /></div>;

export function LanguageDirectory() {
  const [q, setQ] = useState(""); const [region, setRegion] = useState(""); const [status, setStatus] = useState<"all" | LangStatus>("all");
  const list = useMemo(() => ALL_LANGUAGES.filter((l) => (!region || l.region === region) && (status === "all" || l.status === status) && (!q.trim() || norm(`${l.native} ${l.name} ${l.code}`).includes(norm(q.trim())))), [q, region, status]);
  const open = list.filter((l) => l.status !== "planned"); const waiting = list.filter((l) => l.status === "planned");
  const reset = () => { setQ(""); setRegion(""); setStatus("all"); };
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 pt-8">
        <label className="relative w-full sm:w-[320px]">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a language" aria-label="Find a language" className="h-11 w-full rounded-full border border-line-strong bg-white pl-11 pr-10 text-[14px] transition focus:border-saffron/60" />
          {q && <button onClick={() => setQ("")} aria-label="Clear" className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center text-ink-3"><X size={15} /></button>}
        </label>
        <div role="group" aria-label="Status" className="flex h-11 items-center rounded-full border border-line-strong bg-white p-1 text-[13px]">
          {([["all", "All"], ["live", STATUS_LABEL.live], ["building", STATUS_LABEL.building], ["planned", STATUS_LABEL.planned]] as const).map(([k, l]) => <button key={k} aria-pressed={status === k} onClick={() => setStatus(k)} className={`h-full rounded-full px-3 transition sm:px-4 ${status === k ? "bg-saffron font-medium text-white" : "text-ink-2 hover:text-ink"}`}>{l}</button>)}
        </div>
        <OptionList label="Region" all="All regions" value={region} onChange={setRegion} options={REGIONS.map((r) => ({ value: r.key, label: r.title }))} className="h-11 rounded-full border border-line-strong bg-white pl-4 pr-4 text-[13.5px] text-ink-2 transition hover:border-[#c9b592] max-sm:w-full sm:!min-w-[180px]" />
      </div>

      {open.length > 0 && <section className="pt-12"><H n={open.length}>Open now</H>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
          {open.map((l) => (
            <Link key={l.code} href={to(l)} className="group flex min-h-[132px] flex-col rounded-[18px] bg-[linear-gradient(150deg,#fdf8ee,#f8ebd2)] p-4 ring-1 ring-[#efdfc0] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_38px_-28px_rgba(90,40,5,.7)] sm:p-5">
              <span lang={l.code} className="text-[21px] font-semibold leading-[1.35] tracking-[-.015em] text-saffron-ink sm:text-[24px]">{l.native}</span>
              <span className="text-[13px] text-ink-2">{l.name}</span>
              <span className="mt-auto flex items-center justify-between pt-4 text-[12.5px] text-[#a05a1c]">{STATUS_LABEL[l.status]}<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
            </Link>))}
        </div></section>}

      {waiting.length > 0 && <section className="pt-16"><H n={waiting.length}>Waiting for a translator</H>
        <div className="divide-y divide-line border-b border-line">
          {REGIONS.map((r) => { const xs = waiting.filter((l) => l.region === r.key); return xs.length > 0 && (
            <div key={r.key} className="grid gap-x-10 gap-y-3 py-7 md:grid-cols-[210px_minmax(0,1fr)]">
              <div><h3 className="text-[15px] text-ink">{r.title}</h3><p className="mt-0.5 text-[13px] leading-snug text-ink-3">{r.key === "primary" ? "" : r.blurb}</p></div>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
                {xs.map((l) => <li key={l.code}><Link href={to(l)} className="group block rounded-lg py-1.5"><span lang={l.code} dir={l.rtl ? "rtl" : undefined} className="block text-left text-[15px] font-medium leading-snug text-ink transition-colors group-hover:text-saffron">{l.native}</span>{l.name !== l.native && <span className="block text-[12.5px] text-ink-3">{l.name}</span>}</Link></li>)}
              </ul>
            </div>); })}
        </div></section>}
      {!list.length && <p className="py-20 text-center text-[14px] text-ink-2">No language matches. <button onClick={reset} className="font-medium text-saffron underline underline-offset-4">Show all</button></p>}
    </>
  );
}
