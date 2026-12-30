import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Headphones } from "lucide-react";
import { itemMetadata } from "@/components/cms/collection";
import { findQuotes, oneQuote } from "@/lib/content/quotes";
import { slugify } from "@/lib/content/text";
import { SITE } from "@/lib/cms/render";
import { QuoteActions, QuoteCard } from "@/components/tattva/quote-card";
import { whereWhen } from "@/components/tattva/quote-text";
import { FOCUS, W } from "@/components/tattva/parts";
import c from "@/components/tattva/tattva.module.css";

export const revalidate = 300;
export async function generateMetadata({ params }: { params: Promise<{ item: string }> }) { const { item } = await params; return itemMetadata("/teachings/quotes", item); }

/** One quotation, large, with where to read and hear it, and others on the same subject. */
export default async function Page({ params }: { params: Promise<{ item: string }> }) {
  const { item } = await params; const q = await oneQuote(item); if (!q) notFound();
  const near = (await findQuotes({ names: q.topics, per: 7, sort: "mix" })).rows.filter((x) => x.slug !== q.slug).slice(0, 6); const when = whereWhen(q);
  const btn = `inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold transition ${FOCUS}`;
  return (
    <div className="bg-white">
      <section className={c.ground}><div className={`${W} max-w-[900px] pb-14 pt-7 sm:pb-20 sm:pt-10`}>
        <nav aria-label="Where you are" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]"><Link href="/teachings/quotes" className={`text-[#8d7a69] hover:text-[#853500] ${FOCUS}`}>Quotes</Link>{q.topics.map((t) => <Link key={t} href={`/tattva/${slugify(t)}`} className={`text-[#a24a0c] decoration-[#c2621d]/50 underline-offset-4 hover:underline ${FOCUS}`}>{t}</Link>)}</nav>
        <figure className="mt-10 sm:mt-14">
          {q.title && <h1 className="mb-4 text-[20px] font-semibold text-[#1a1a1a]">{q.title}</h1>}
          <blockquote className={`${c.words} whitespace-pre-line text-pretty ${q.text.length < 130 ? "text-[27px] leading-[1.38] sm:text-[34px]" : q.text.length < 300 ? "text-[23px] leading-[1.45] sm:text-[27px]" : "text-[20px] leading-[1.6]"}`}>{q.text}</blockquote>
          <figcaption className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#ecd9be] pt-5"><div className="text-[13.5px] leading-relaxed"><p className="font-semibold text-[#1a1a1a]">Śrī Śrīmad Gour Govinda Swāmī</p><p className="text-[#6b5a4c]">{[q.source, when].filter(Boolean).join(", ")}</p></div><QuoteActions q={q} light /></figcaption>
        </figure>
        {(q.url || q.audio) && <p className="mt-6 flex flex-wrap gap-2.5">{q.url && <Link href={q.url} className={`${btn} bg-[#853500] text-white hover:bg-[#6c2b00]`}><BookOpen size={16} />{q.url.startsWith("/books/") ? "Read it in the book" : "Read it in full"}</Link>}{q.audio && <Link href={q.audio} className={`${btn} bg-white text-[#853500] shadow-[0_0_0_1px_#e6cfae] hover:bg-[#fff6ea]`}><Headphones size={16} />Hear the lecture</Link>}</p>}
      </div></section>
      {near.length > 0 && <section className={`${W} pb-20 pt-12 sm:pt-16`}><div className="mb-6 flex items-baseline justify-between gap-4"><h2 className="text-[19px] font-semibold tracking-[-0.015em] text-[#1a1a1a]">More on this subject</h2>{q.topics[0] && <Link href={`/tattva/${slugify(q.topics[0])}`} className={`group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#853500] ${FOCUS}`}>{q.topics[0]}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>}</div><div className="gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">{near.map((x) => <QuoteCard key={x.slug} q={x} />)}</div></section>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Quotation", text: q.text, url: `${SITE}/teachings/quotes/${q.slug}`, creator: { "@type": "Person", name: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva" }, isPartOf: q.source, about: q.topics }).replace(/</g, "\\u003c") }} />
    </div>);
}
