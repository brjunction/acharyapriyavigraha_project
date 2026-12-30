import Link from "next/link";
import { cmsOverride } from "@/lib/cms/render";
import { topics as getTopics, childrenOf } from "@/lib/content/topics";
import { findQuotes, indiaDay, leadQuotes } from "@/lib/content/quotes";
import { CompilationsHeader } from "@/components/compilations/header";
import { QuoteCard } from "@/components/tattva/quote-card";
import { QuoteFilters } from "@/components/tattva/quote-filters";
import { Pages, plural, scopeOf } from "@/components/tattva/parts";
import type { Metadata } from "next";

export const revalidate = 300;
type SP = { q?: string; topic?: string; source?: string; sort?: string; page?: string };
const PER = 30;
export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const n = Number((await searchParams).page) || 1;
  return { title: n > 1 ? `Quotes, page ${n}` : "Quotes", description: "Quotations of Śrī Śrīmad Gour Govinda Swāmī Gurudeva by subject, each with its exact source.", alternates: { canonical: `/teachings/quotes${n > 1 ? `?page=${n}` : ""}` } };
}

/** All his quotations: found by words, subject or source, a page at a time however many there are. */
export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const cms = await cmsOverride("/teachings/quotes"); if (cms) return cms;
  const sp = await searchParams; const all = await getTopics(); const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const topic = sp.topic ? all.find((t) => t.name === sp.topic || t.slug === sp.topic) : null;
  const r = await findQuotes({ names: topic ? scopeOf(all, topic) : undefined, q: sp.q, source: sp.source, sort: sp.sort, page, per: PER });
  const plain = !sp.q && !topic && !sp.source && !sp.sort && page === 1;
  // the first page opens with one quotation from each main subject, new every day
  const lead = plain ? await leadQuotes(childrenOf(all, null).map((t) => ({ key: t.name, names: scopeOf(all, t) })), indiaDay()) : {};
  const first = Object.values(lead).filter((x, i, a) => a.findIndex((y) => y.slug === x.slug) === i); const rows = plain ? [...first, ...r.rows.filter((x) => !first.some((y) => y.slug === x.slug))] : r.rows;
  const subjects = childrenOf(all, null).flatMap((t) => [t, ...childrenOf(all, t.name)]).filter((t) => t.under.quotes);
  return (
    <>
      <CompilationsHeader at="/teachings/quotes" title="Quotes" intro="Śrīla Gurudeva’s own words, each with the book or lecture it is from." stats={[]} />
      <div className="mx-auto w-full max-w-[1240px] px-4 pb-20 pt-6 sm:px-6">
        {!r.total && plain ? <p className="py-20 text-center text-[14px] text-[#6b5a4c]">The quotes are being prepared.</p> : <>
          <QuoteFilters key={sp.q || ""} base="/teachings/quotes" q={sp.q} placeholder="Search his words" picks={[
            { name: "topic", label: "Subject", value: topic?.slug || "", options: [{ value: "", label: "All subjects" }, ...subjects.map((t) => ({ value: t.slug, label: t.parent ? `\u2003${t.name}` : t.name, n: t.under.quotes }))] },
            { name: "source", label: "Source", value: sp.source || "", options: [{ value: "", label: "All sources" }, ...r.sources.map((x) => ({ value: x.source, label: x.source, n: x.n }))] },
            { name: "sort", label: "Order", value: sp.sort || "", options: [{ value: "", label: "In order" }, { value: "short", label: "Shortest first" }, { value: "new", label: "Latest first" }, { value: "old", label: "Earliest first" }] }]} />
          <div className="mb-4 mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13px] text-[#8d7a69]"><p role="status">{plural(r.total, "quote")}{sp.q ? ` with “${sp.q}”` : ""}</p>{topic && <Link href={`/tattva/${topic.slug}`} className="font-medium text-[#853500] underline-offset-4 hover:underline">Everything on {topic.name}</Link>}{!plain && <Link href="/teachings/quotes" className="font-medium text-[#853500] underline-offset-4 hover:underline">Show all</Link>}</div>
          {rows.length ? <div className="gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">{rows.map((x) => <QuoteCard key={x.slug} q={x} />)}</div> : <p className="rounded-2xl bg-[#fffaf3] px-6 py-14 text-center text-[14px] text-[#6b5a4c]">No quotes with these words. Try fewer words, or another subject.</p>}
          <Pages page={page} pages={r.pages} label="Pages of quotes" href={(p) => { const u = new URLSearchParams(); Object.entries({ q: sp.q, topic: topic?.slug, source: sp.source, sort: sp.sort }).forEach(([k, v]) => v && u.set(k, v)); if (p > 1) u.set("page", String(p)); return `/teachings/quotes${u.size ? `?${u}` : ""}`; }} />
        </>}
      </div>
    </>);
}
