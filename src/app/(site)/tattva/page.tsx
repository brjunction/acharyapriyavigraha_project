import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { topics, childrenOf } from "@/lib/content/topics";
import { findQuotes, leadQuotes, indiaDay, type QuoteItem } from "@/lib/content/quotes";
import { azIndex, peopleIndex, placeIndex, verseIndex, yearIndex } from "@/lib/content/indexes";
import { fold } from "@/lib/content/text";
import { INDEXES } from "@/components/tattva/indexes";
import { Explorer, type MapNode, type MapSubject } from "@/components/tattva/explorer";
import { Finder } from "@/components/tattva/finder";
import { QuoteCard } from "@/components/tattva/quote-card";
import { FOCUS, W, findable, plural, scopeOf } from "@/components/tattva/parts";
import c from "@/components/tattva/tattva.module.css";

export const metadata = { title: "Tattva — the teachings of Śrī Śrīmad Gour Govinda Swāmī by subject", description: "Guru-tattva, Kṛṣṇa-tattva, Gaura-tattva, Jīva-tattva and every other subject Śrī Śrīmad Gour Govinda Swāmī Gurudeva spoke on: his quotes, lectures, videos and articles, topic by topic, with their sources.", alternates: { canonical: "/tattva" } };
export const revalidate = 300;

const SHOWN = 9;
const fit = (n: number) => (n > SHOWN + 1 ? SHOWN : n); // never “1 more”
const letterOf = (n: string) => { const L = fold(n).replace(/^the /, "")[0]?.toUpperCase() || "#"; return /[A-Z]/.test(L) ? L : "#"; };
const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-[#1a1a1a] sm:text-[25px]">{children}</h2>;

export default async function Page() {
  const day = indiaDay(); const all = await topics(); const top = childrenOf(all, null);
  const inside = new Map(top.map((t) => [t.name, childrenOf(all, t.name)]));
  const nodes = top.flatMap((t) => [t, ...inside.get(t.name)!.slice(0, fit(inside.get(t.name)!.length))]);
  const [lead, some, verses, years, places, people, az] = await Promise.all([
    leadQuotes(nodes.map((t) => ({ key: t.name, names: scopeOf(all, t) })), day), findQuotes({ per: 1 }),
    verseIndex().catch(() => null), yearIndex().catch(() => []), placeIndex().catch(() => []), peopleIndex().catch(() => []), azIndex().catch(() => []),
  ]);
  const node = (t: (typeof all)[number]): MapNode => ({ name: t.name, slug: t.slug, description: t.description, n: t.deep, under: t.under, quote: lead[t.name] || null });
  const map: MapSubject[] = top.map((t) => { const ch = inside.get(t.name)!; return { ...node(t), children: ch.slice(0, fit(ch.length)).map(node), more: ch.length - fit(ch.length) }; });
  // a handful of quotations from different subjects, new every day
  const seen = new Set<string>(); const band: QuoteItem[] = [];
  for (const x of nodes.filter((t) => t.parent).map((t) => lead[t.name]).filter(Boolean).sort((a, b) => fold(a.slug + day).length - fold(b.slug + day).length)) if (!seen.has(x.slug) && !top.some((t) => lead[t.name]?.slug === x.slug)) { seen.add(x.slug); band.push(x); }
  const step = Math.max(1, Math.floor(band.length / 6)); const shown = band.filter((_, i) => i % step === 0).slice(0, 6);
  const groups = new Map<string, typeof all>(); all.forEach((t) => { const L = letterOf(t.name); groups.set(L, [...(groups.get(L) || []), t]); });
  const letters = [...groups.keys()].sort();
  const facts: Record<string, string> = { verses: verses?.rows.length ? plural(verses.rows.length, "lecture") : "", years: years.length ? plural(years.length, "year") : "", places: places.length ? plural(places.length, "place") : "", people: people.length ? plural(people.length, "person", "people") : "", glossary: "In preparation", "a-z": az.length ? plural(az.length, "entry", "entries") : "" };
  return (
    <div className="bg-white">
      <section className={`${c.ground} pb-14 pt-9 sm:pb-20 sm:pt-12`}>
        <div className={W}>
          <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-14">
            <div>
              <h1 className="text-[32px] font-semibold leading-none tracking-[-0.03em] text-[#1a1a1a] sm:text-[40px]">Tattva</h1>
              <p className="mt-3 max-w-[560px] text-[14.5px] leading-relaxed text-[#5f5148] sm:text-[15px]">Every subject Śrīla Gurudeva spoke on, with his quotes, lectures and videos on it gathered in one place, each with its source.</p>
            </div>
            <div className="relative z-20"><Finder topics={findable(all)} big /></div>
          </div>
          <div className="mt-8 sm:mt-10">{map.length ? <Explorer subjects={map} /> : <p className="text-[14px] text-[#6b5a4c]">The subjects are being prepared.</p>}</div>
        </div>
      </section>

      {shown.length > 2 && <section className={`${W} pt-14 sm:pt-20`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2"><H2>In his own words</H2><Link href="/teachings/quotes" className={`group inline-flex min-h-10 items-center gap-1.5 text-[13.5px] font-semibold text-[#853500] ${FOCUS}`}>All {plural(some.total, "quote")}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link></div>
        <div className="mt-6 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">{shown.map((x) => <QuoteCard key={x.slug} q={x} />)}</div>
      </section>}

      <section className={`${W} pt-10 sm:pt-14`}>
        <H2>Look it up another way</H2>
        <ul className="mt-6 grid grid-cols-2 border-l border-t border-[#efe4d5] sm:grid-cols-3 lg:grid-cols-6">{INDEXES.map(([k, l, d, I]) => <li key={k} className="border-b border-r border-[#efe4d5]"><Link href={`/tattva/index/${k}`} className={`group flex h-full flex-col p-4 transition hover:bg-[#fffaf3] sm:p-5 ${FOCUS}`}><I size={19} strokeWidth={1.6} className="text-[#c2621d]" /><span className="mt-4 text-[15px] font-semibold text-[#1a1a1a] group-hover:text-[#853500]">{l}</span><span className="mt-1 text-[12.5px] leading-snug text-[#6b5a4c]">{d}</span><span className="mt-auto pt-4 text-[12px] tabular-nums text-[#8d7a69]">{facts[k]}</span></Link></li>)}</ul>
      </section>

      {all.length > 0 && <section id="a-z" className={`${W} scroll-mt-20 pb-20 pt-14 sm:pb-24 sm:pt-20`}>
        <div className="flex items-end justify-between"><H2>All subjects, A–Z</H2><span className="text-[13px] tabular-nums text-[#8d7a69]">{all.length.toLocaleString()}</span></div>
        <nav aria-label="Letters" className="sticky top-[52px] z-10 -mx-5 mt-4 flex gap-0.5 overflow-x-auto border-b border-[#efe4d5] bg-white/95 px-5 py-2 backdrop-blur [scrollbar-width:none] sm:top-[58px] sm:mx-0 sm:px-0">{letters.map((L) => <a key={L} href={`#letter-${L}`} className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] text-[#5f5148] transition hover:bg-[#fbf0e2] hover:text-[#853500] ${FOCUS}`}>{L}</a>)}</nav>
        <div className="mt-6 columns-1 gap-x-12 sm:columns-2 lg:columns-4">{letters.map((L) => (
          <div key={L} id={`letter-${L}`} className="mb-6 grid scroll-mt-32 grid-cols-[30px_minmax(0,1fr)] sm:break-inside-avoid">
            <p aria-hidden className={`${c.words} text-[23px] leading-[1.25] !text-[#c2621d]`}>{L}</p>
            <ul>{groups.get(L)!.map((t) => <li key={t.slug}><Link href={`/tattva/${t.slug}`} className={`flex items-baseline gap-2 py-[5px] text-[14px] leading-snug text-[#3f2a1c] hover:text-[#853500] ${FOCUS}`}>{t.name}{t.deep > 0 && <span className="ml-auto text-[12px] tabular-nums text-[#a39182]">{t.deep.toLocaleString()}</span>}</Link></li>)}</ul>
          </div>))}</div>
      </section>}
    </div>
  );
}
