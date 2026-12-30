"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Credit } from "./credit";
import { GuruMaharajaCard } from "@/components/about/guru-maharaja-card";

export type Person = { slug: string; name: string; line: string; country: string; cover: string | null; departed: boolean; left: string; pos: number; sannyasi: boolean };
const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const bare = (n: string) => n.replace(/^(HH|HG|His Holiness|Her Grace|His Grace|Sripad|Śrīla)\s+/i, "");
type Tab = "all" | "sannyasis" | "abroad" | "departed";

/** Those who have left this world, by the year of their departure, newest first; those without a known year stand at the end. */
function Memorial({ people }: { people: Person[] }) {
  const yearOf = (p: Person) => /\b(?:19|20)\d\d\b/.exec(p.left)?.[0] || ""; const day = (p: Person) => p.left.replace(/,?\s*\b(?:19|20)\d\d\b/, "").trim();
  const xs = [...people].sort((a, b) => a.pos - b.pos); const years = Array.from(new Set(xs.map(yearOf).filter(Boolean))).sort((a, b) => Number(b) - Number(a)); const rest = xs.filter((p) => !yearOf(p));
  const row = (p: Person) => (
    <li key={p.slug}><Link href={`/gurudeva/disciples/${p.slug}`} className="group grid gap-x-8 gap-y-0.5 border-t border-line py-4 sm:grid-cols-[minmax(0,1fr)_210px]">
      <span className="min-w-0"><span className="block text-[16.5px] font-medium leading-snug text-ink group-hover:text-saffron">{p.name}</span>{p.line && <span className="mt-0.5 block text-[14px] leading-relaxed text-ink-2">{p.line}</span>}</span>
      {day(p) && <span className="text-[13px] leading-relaxed text-ink-3 sm:pt-0.5 sm:text-right">{day(p)}</span>}
    </Link></li>);
  return (
    <div className="mt-10">
      {years.map((y) => <section key={y} aria-label={y} className="grid gap-x-10 pb-8 md:grid-cols-[110px_minmax(0,1fr)]"><h2 className="pb-2 pt-3 text-[22px] tabular-nums leading-none text-saffron md:pt-4">{y}</h2><ul>{xs.filter((p) => yearOf(p) === y).map(row)}</ul></section>)}
      {rest.length > 0 && <section className="grid gap-x-10 pb-4 md:grid-cols-[110px_minmax(0,1fr)]"><h2 className="pb-2 pt-3 text-[14px] leading-snug text-saffron md:pt-5">Year not yet known</h2><ul>{rest.map(row)}</ul></section>}
    </div>
  );
}

/** His disciples as a directory: search, four views, names under their letter. Each name opens its own page. */
export function Disciples({ people }: { people: Person[] }) {
  const [q, setQ] = useState(""); const [tab, setTab] = useState<Tab>("all");
  const inTab = (p: Person, t: Tab) => (t === "all" ? !p.departed : t === "sannyasis" ? p.sannyasi && !p.departed : t === "abroad" ? !!p.country && p.country !== "India" && !p.departed : p.departed);
  const tabs: [Tab, string][] = [["all", "All names"], ["sannyasis", "Sannyāsīs"], ["abroad", "Outside India"], ["departed", "In loving memory"]];
  const shown = useMemo(() => { const f = fold(q.trim()); return people.filter((p) => (f ? fold([p.name, p.line, p.country].join(" ")).includes(f) : inTab(p, tab))).sort((a, b) => bare(a.name).localeCompare(bare(b.name))); }, [people, q, tab]);
  const letters = Array.from(new Set(shown.map((p) => fold(bare(p.name))[0].toUpperCase())));
  const photos = people.filter((p) => p.cover);
  return (
    <div className="bg-white">
      <div className="border-b border-[#efe4cf] bg-[#fbf7ef]"><div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-[27px] leading-tight text-ink sm:text-[34px]">His disciples</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">Those whom Śrīla Gurudeva accepted as his disciples. The list is growing; it does not yet hold every name.</p>
        <label className="relative mt-6 block max-w-md"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a name, service or country" aria-label="Find a disciple" className="h-11 w-full rounded-full border border-[#e0cfae] bg-white pl-11 pr-4 text-[14px] outline-none focus:border-saffron" /></label>
      </div></div>
      <main className="mx-auto max-w-[1180px] px-4 pb-20 sm:px-6">
        {photos.length > 0 && !q && tab === "all" && <div className="flex flex-wrap gap-5 pt-10">{photos.map((p) => p.slug === "hh-haladhara-swami-maharaja" ? <GuruMaharajaCard key={p.slug} /> : (
          <Link key={p.slug} href={`/gurudeva/disciples/${p.slug}`} className="group flex max-w-[520px] items-center gap-5 rounded-2xl border border-line p-4 pr-7 transition hover:border-line-strong hover:shadow-[0_18px_36px_-28px_rgba(60,25,5,.5)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.cover!} alt="" className="size-24 shrink-0 rounded-xl object-cover object-top" />
            <span><span className="block text-[17px] font-medium leading-snug text-ink group-hover:underline">{p.name}</span>{p.line && <span className="mt-1 block text-[13.5px] leading-relaxed text-ink-2">{p.line}</span>}</span>
          </Link>))}</div>}
        <div role="tablist" className="mt-10 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={!q && tab === k} onClick={() => { setTab(k); setQ(""); }} className={`-mb-px shrink-0 border-b-2 px-3.5 py-3 text-[13.5px] transition ${!q && tab === k ? "border-ink font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>{l} <span className="tabular-nums text-ink-3">{people.filter((p) => inTab(p, k)).length}</span></button>)}</div>
        {!q && tab === "departed" && <p className="mt-8 max-w-2xl text-[14.5px] leading-relaxed text-ink-2">Godbrothers and godsisters who have left this world. We remember them with gratitude for their service to Śrīla Gurudeva. Open a name to read about each of them.</p>}
        {!q && tab === "departed" ? <Memorial people={shown} /> : shown.length ? <div className="mt-8 columns-1 gap-12 sm:columns-2 lg:columns-3">{letters.map((L) => (
          <section key={L} className="mb-8 break-inside-avoid-column"><h2 className="mb-1.5 text-[13px] font-semibold text-saffron">{L}</h2>
            <ul className="border-t border-line">{shown.filter((p) => fold(bare(p.name))[0].toUpperCase() === L).map((p) => (
              <li key={p.slug} className="break-inside-avoid border-b border-line"><Link href={`/gurudeva/disciples/${p.slug}`} className="group block py-2.5"><span className="block text-[14.5px] font-medium leading-snug text-ink group-hover:text-saffron">{p.name}</span>{(p.line || (p.country && p.country !== "India")) && <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-3">{[p.line, p.country !== "India" ? p.country : ""].filter(Boolean).join(" · ")}</span>}</Link></li>))}</ul>
          </section>))}</div> : <p className="py-16 text-center text-[14px] text-ink-3">No name like “{q}” yet.</p>}
        <p className="mt-6 text-[13.5px] text-ink-2">Is a name missing, or not right? <Link href="/about/contact" className="font-medium text-saffron underline-offset-2 hover:underline">Please tell us</Link>.</p>
        <Credit what="These names and lives are, for the most part, told in our own words from what is" className="mt-5" />
      </main>
    </div>
  );
}
