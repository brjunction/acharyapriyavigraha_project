/* One page for every kind of his words: found by words, subject and source, a page at a time however many there are. */
import Link from "next/link";
import type { Metadata } from "next";
import { cmsMetadata, cmsOverride } from "@/lib/cms/render";
import { topics as getTopics, childrenOf } from "@/lib/content/topics";
import { findQuotes, indiaDay, leadQuotes, wordFacets } from "@/lib/content/quotes";
import { WORD_ROUTES } from "@/components/tattva/quote-text";
import { QuoteFilters } from "@/components/tattva/quote-filters";
import { Pages, scopeOf, W } from "@/components/tattva/parts";
import { WordsFrame } from "./frame";
import { wordKind } from "./kinds";
import { WordList } from "./lists";

export type SP = { q?: string; topic?: string; source?: string; book?: string; sort?: string; page?: string };
export async function wordsMetadata(kind: string, sp: Promise<SP>): Promise<Metadata> {
  const cms = await cmsMetadata(WORD_ROUTES[kind].split("/").filter(Boolean)); if (Object.keys(cms).length) return cms;
  const k = wordKind(kind), n = Number((await sp).page) || 1;
  return { title: n > 1 ? `${k.title}, page ${n}` : k.title, description: `${k.intro} Śrī Śrīmad Gour Govinda Swāmī Gurudeva.`, alternates: { canonical: `${WORD_ROUTES[kind]}${n > 1 ? `?page=${n}` : ""}` } };
}

export async function WordsPage({ kind, searchParams }: { kind: string; searchParams: Promise<SP> }) {
  const base = WORD_ROUTES[kind]; const cms = await cmsOverride(base); if (cms) return cms;
  const k = wordKind(kind), sp = await searchParams, page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const [all, facets] = await Promise.all([getTopics(), wordFacets(kind)]);
  const topic = sp.topic ? all.find((t) => t.name === sp.topic || t.slug === sp.topic) : null;
  const bySubject = kind === "instruction" && !sp.sort && !topic;
  const r = await findQuotes({ kind, names: topic ? scopeOf(all, topic) : undefined, q: sp.q, source: sp.source, book: sp.book, sort: sp.sort || (bySubject ? "subject" : ""), page, per: k.per });
  const plain = !sp.q && !topic && !sp.source && !sp.book && !sp.sort && page === 1;
  let rows = r.rows;
  if (kind === "quote" && plain) { // the first page opens with one quotation from each main subject, new every day
    const lead = Object.values(await leadQuotes(childrenOf(all, null).map((t) => ({ key: t.name, names: scopeOf(all, t) })), indiaDay())).filter((x, i, a) => a.findIndex((y) => y.slug === x.slug) === i);
    rows = [...lead, ...rows.filter((x) => !lead.some((y) => y.slug === x.slug))];
  }
  const has = (name: string): boolean => !!facets.topics[name] || childrenOf(all, name).some((c) => has(c.name));
  const subjects = childrenOf(all, null).flatMap((t) => [t, ...childrenOf(all, t.name)]).filter((t) => has(t.name));
  const orders = [{ value: "", label: kind === "instruction" ? "By subject" : "In order" }, ...(["story", "analogy", "verse", "qa"].includes(kind) ? [{ value: "title", label: kind === "verse" ? "By reference" : "A to Z" }] : []), { value: "short", label: "Shortest first" }, { value: "new", label: "Latest first" }, { value: "old", label: "Earliest first" }];
  const keep = { q: sp.q, topic: topic?.slug, source: sp.source, book: sp.book, sort: sp.sort };
  return (
    <div className="bg-white">
      <WordsFrame at={k} />
      <div className={`${W} pb-20 pt-6`}>
        {!r.total && plain ? <p className="py-20 text-center text-[14px] text-[#6b5a4c]">{k.title} are being prepared.</p> : <>
          <QuoteFilters key={sp.q || ""} base={base} q={sp.q} placeholder={k.find} picks={[
            ...(kind === "verse" ? [{ name: "book", label: "Scripture", value: sp.book || "", options: [{ value: "", label: "All scriptures" }, ...facets.books.map((x) => ({ value: x.book, label: x.book, n: x.n }))] }] : []),
            { name: "topic", label: "Subject", value: topic?.slug || "", options: [{ value: "", label: "All subjects" }, ...subjects.map((t) => ({ value: t.slug, label: t.parent ? `\u2003${t.name}` : t.name, n: childrenOf(all, t.name).length ? undefined : facets.topics[t.name] }))] },
            { name: "source", label: "Source", value: sp.source || "", options: r.sources.length > 1 || sp.source ? [{ value: "", label: "All sources" }, ...r.sources.map((x) => ({ value: x.source, label: x.source, n: x.n }))] : [] },
            { name: "sort", label: "Order", value: sp.sort || "", options: orders }]} />
          <div className="mb-4 mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[13px] text-[#8d7a69]"><p role="status">{r.total.toLocaleString()} {r.total === 1 ? k.one : k.many}{sp.q ? ` with “${sp.q}”` : ""}</p>{topic && <Link href={`/tattva/${topic.slug}`} className="font-medium text-[#853500] underline-offset-4 hover:underline">Everything on {topic.name}</Link>}{!plain && <Link href={base} className="font-medium text-[#853500] underline-offset-4 hover:underline">Show all</Link>}</div>
          {rows.length ? <WordList kind={kind} rows={rows} plain={plain} grouped={bySubject} /> : <p className="rounded-2xl bg-[#fffaf3] px-6 py-14 text-center text-[14px] text-[#6b5a4c]">Nothing found with these words. Try fewer words, or another subject.</p>}
          <Pages page={page} pages={r.pages} label={`Pages of ${k.many}`} href={(p) => { const u = new URLSearchParams(); Object.entries(keep).forEach(([a, v]) => v && u.set(a, v)); if (p > 1) u.set("page", String(p)); return `${base}${u.size ? `?${u}` : ""}`; }} />
        </>}
      </div>
    </div>);
}
