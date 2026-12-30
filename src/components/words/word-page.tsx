/* One entry on its own page, large, with where to read and hear it, and others near it. */
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Headphones } from "lucide-react";
import { findQuotes, oneQuote } from "@/lib/content/quotes";
import { durText, slugify } from "@/lib/content/text";
import { SITE } from "@/lib/cms/render";
import { QuoteActions } from "@/components/tattva/quote-card";
import { isSample, whereWhen, WORD_ROUTES } from "@/components/tattva/quote-text";
import { FOCUS, W } from "@/components/tattva/parts";
import c from "@/components/tattva/tattva.module.css";
import w from "./words.module.css";
import { wordKind } from "./kinds";
import { Demo, WordList } from "./lists";

const LONG = new Set(["story", "verse", "qa"]);
export async function WordPage({ kind, slug }: { kind: string; slug: string }) {
  const q = await oneQuote(slug, kind); if (!q) notFound();
  const k = wordKind(kind), base = WORD_ROUTES[kind], when = whereWhen(q), long = LONG.has(kind) || q.text.length > 700, sample = isSample(q);
  let near = q.topics.length ? (await findQuotes({ kind, names: q.topics, per: 7, sort: "mix" })).rows.filter((x) => x.slug !== q.slug) : [];
  const same = near.length >= 2 || kind === "quote"; if (!same) near = (await findQuotes({ kind, per: 7, sort: "mix" })).rows.filter((x) => x.slug !== q.slug);
  near = near.slice(0, ["desire", "verse"].includes(kind) ? 3 : 6);
  const btn = `inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold transition ${FOCUS}`;
  const heading = kind === "verse" ? q.ref || q.title : q.title;
  return (
    <div className="bg-white">
      <section className={c.ground}><div className={`mx-auto w-full px-5 sm:px-8 ${long ? "max-w-[800px]" : "max-w-[940px]"} pb-14 pt-7 sm:pb-20 sm:pt-10`}>
        <nav aria-label="Where you are" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]"><Link href={base} className={`text-[#8d7a69] hover:text-[#853500] ${FOCUS}`}>{k.title}</Link>{q.topics.map((t) => <Link key={t} href={`/tattva/${slugify(t)}`} className={`text-[#a24a0c] decoration-[#c2621d]/50 underline-offset-4 hover:underline ${FOCUS}`}>{t}</Link>)}<Demo q={q} /></nav>
        <figure className="mt-10 sm:mt-14">
          {heading && <h1 className={kind === "story" ? `${c.words} mb-7 text-balance text-[30px] leading-[1.15] sm:text-[38px]` : kind === "qa" ? "mb-7 text-balance text-[25px] font-semibold leading-[1.25] tracking-[-0.022em] text-[#1a1a1a] sm:text-[31px]" : `mb-5 text-[20px] font-semibold tracking-[-0.015em] text-[#1a1a1a] ${kind === "verse" ? "text-center !text-[#853500]" : ""}`}>{heading}</h1>}
          {q.original && <p lang="sa" className={`${w.sloka} mb-5 text-[22px] leading-[1.8]`}>{q.original}</p>}
          {q.verse && <p lang="sa-Latn" className={`${w.sloka} mb-8 text-[20px] leading-[1.7] sm:text-[23px]`}>{q.verse}</p>}
          {q.translation && <p className={`${c.words} mb-9 text-pretty border-y border-[#ecd9be] py-6 text-[19px] leading-[1.6]`}>{q.translation}</p>}
          {kind === "verse" && q.text && <h2 className="mb-3 text-[14px] font-semibold text-[#8d6a45]">Śrīla Gurudeva explains</h2>}
          {q.text && <blockquote className={`${c.words} whitespace-pre-line text-pretty ${long ? "text-[19px] leading-[1.75] sm:text-[20px]" : q.text.length < 130 ? "text-[27px] leading-[1.38] sm:text-[34px]" : q.text.length < 300 ? "text-[23px] leading-[1.45] sm:text-[27px]" : "text-[20px] leading-[1.6]"}`}>{q.text}</blockquote>}
          <figcaption className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#ecd9be] pt-5"><div className="text-[13.5px] leading-relaxed">{!sample && <p className="font-semibold text-[#1a1a1a]">Śrī Śrīmad Gour Govinda Swāmī</p>}<p className="text-[#6b5a4c]">{sample ? "A demo entry, not his words" : [q.source, when].filter(Boolean).join(", ")}</p></div>{!sample && <QuoteActions q={q} light />}</figcaption>
        </figure>
        {(q.url || q.audio) && <p className="mt-6 flex flex-wrap gap-2.5">{q.url && <Link href={q.url} className={`${btn} bg-[#853500] text-white hover:bg-[#6c2b00]`}><BookOpen size={16} />{q.url.startsWith("/books/") ? "Read it in the book" : "Read it in full"}</Link>}{q.audio && <Link href={q.audio} className={`${btn} bg-white text-[#853500] shadow-[0_0_0_1px_#e6cfae] hover:bg-[#fff6ea]`}><Headphones size={16} />Hear the lecture{q.at ? `, at ${durText(q.at)}` : ""}</Link>}</p>}
      </div></section>
      {near.length > 0 && <section className={`${W} pb-20 pt-12 sm:pt-16`}><div className="mb-6 flex items-baseline justify-between gap-4"><h2 className="text-[19px] font-semibold tracking-[-0.015em] text-[#1a1a1a]">{same ? "More on this subject" : `More ${k.many}`}</h2>{same && q.topics[0] ? <Link href={`/tattva/${slugify(q.topics[0])}`} className={`group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#853500] ${FOCUS}`}>{q.topics[0]}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link> : <Link href={base} className={`group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#853500] ${FOCUS}`}>All {k.many}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>}</div><WordList kind={kind} rows={near} plain={false} grouped={false} /></section>}
      {!sample && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": long ? "CreativeWork" : "Quotation", name: heading || undefined, text: q.text || q.translation, url: `${SITE}${base}/${q.slug}`, creator: { "@type": "Person", name: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva" }, isPartOf: q.source, about: q.topics }).replace(/</g, "\\u003c") }} />}
    </div>);
}
