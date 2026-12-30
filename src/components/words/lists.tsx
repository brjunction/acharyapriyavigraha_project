/* How each kind of his words is set on the page. */
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { quoteHref, type QuoteItem } from "@/lib/content/quotes";
import { slugify } from "@/lib/content/text";
import { QuoteActions, QuoteCard, QuoteSource } from "@/components/tattva/quote-card";
import { isSample } from "@/components/tattva/quote-text";
import { FOCUS } from "@/components/tattva/parts";
import t from "@/components/tattva/tattva.module.css";
import c from "./words.module.css";

export const Demo = ({ q }: { q: { slug: string } }) => (isSample(q) ? <span className={c.demo}>Demo</span> : null);
const Subjects = ({ q, skip }: { q: QuoteItem; skip?: string }) => { const l = q.topics.filter((x) => x !== skip).slice(0, 3); return l.length ? <p className="flex flex-wrap gap-x-3 gap-y-1">{l.map((x) => <Link key={x} href={`/tattva/${slugify(x)}`} className={`text-[12px] text-[#a24a0c] decoration-[#c2621d]/50 underline-offset-4 hover:underline ${FOCUS}`}>{x}</Link>)}</p> : null; };
const Foot = ({ q, line = true }: { q: QuoteItem; line?: boolean }) => <div className={`flex min-h-11 items-center justify-between gap-3 pt-2 ${line ? "border-t border-[#f3ebdf]" : ""}`}><QuoteSource q={q} /><QuoteActions q={q} /></div>;
const Go = ({ q, children }: { q: QuoteItem; children: React.ReactNode }) => <Link href={quoteHref(q)} className={`transition hover:text-[#853500] ${FOCUS}`}>{children}</Link>;
const more = `group inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#853500] ${FOCUS}`;
const Arrow = () => <ArrowRight size={14} className="transition group-hover:translate-x-1" />;
export const minutes = (s: string) => Math.max(1, Math.round(s.split(/\s+/).length / 190));

const Quotes = ({ rows }: { rows: QuoteItem[] }) => <div className="gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">{rows.map((x) => <QuoteCard key={x.slug} q={x} />)}</div>;

function Instructions({ rows, grouped }: { rows: QuoteItem[]; grouped: boolean }) {
  const line = (q: QuoteItem, skip?: string) => (
    <article key={q.slug} className={c.line}>
      <Demo q={q} />
      <blockquote className={`${t.words} max-w-[44em] whitespace-pre-line ${q.text.length < 130 ? "text-[20px] leading-[1.45] sm:text-[21px]" : "text-[17.5px] leading-[1.58] sm:text-[18px]"}`}><Go q={q}>{q.text}</Go></blockquote>
      <div className="mt-1.5 max-w-[760px]"><Subjects q={q} skip={skip} /><Foot q={q} line={false} /></div>
    </article>);
  if (!grouped) return <div className="mx-auto max-w-[860px]">{rows.map((q) => line(q))}</div>;
  const groups: { name: string; rows: QuoteItem[] }[] = [];
  rows.forEach((q) => { const name = q.topics[0] || "Other instructions"; const last = groups[groups.length - 1]; if (last?.name === name) last.rows.push(q); else groups.push({ name, rows: [q] }); });
  return <div>{groups.map((g) => (
    <section key={g.name} className={c.group} aria-label={g.name}>
      <header className="pt-6 min-[900px]:pb-6"><h2 className="text-[17px] font-semibold tracking-[-0.012em] text-[#1a1a1a]">{g.rows[0].topics[0] ? <Link href={`/tattva/${slugify(g.name)}`} className={`transition hover:text-[#853500] ${FOCUS}`}>{g.name}</Link> : g.name}</h2></header>
      <div className="min-w-0">{g.rows.map((q) => line(q, g.name))}</div>
    </section>))}</div>;
}

const Desires = ({ rows }: { rows: QuoteItem[] }) => (
  <div className={c.thread}>{rows.map((q, i) => { const r = i % 2 === 1; const x = r ? 12 : 98; return (
    <article key={q.slug} className={c.wish} data-side={r ? "r" : "l"} style={{ ["--bow" as string]: r ? "-43px" : "43px" }}>
      <svg viewBox="0 0 110 100" preserveAspectRatio="none" aria-hidden className="max-[899px]:hidden"><path d={`M55 0 C55 22 ${x} 22 ${x} 50 S55 78 55 100`} /></svg>
      <svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden className="min-[900px]:hidden"><path d="M10 0V100" /></svg>
      <i className={c.bead} aria-hidden />
      <blockquote className={`${c.say} ${t.words} whitespace-pre-line text-pretty ${q.text.length < 150 ? "text-[21px] leading-[1.45] sm:text-[24px]" : "text-[18px] leading-[1.55] sm:text-[20px]"}`}><Go q={q}>{q.text}</Go></blockquote>
      <div className={`${c.told} mt-3 grid gap-1.5 min-[900px]:mt-0`}><Demo q={q} />{q.title && <h2 className="text-[16px] font-semibold tracking-[-0.012em] text-[#1a1a1a]">{q.title}</h2>}<QuoteSource q={q} /><span className="-mx-2 inline-flex"><QuoteActions q={q} light /></span></div>
    </article>); })}</div>);

const Nectar = ({ rows }: { rows: QuoteItem[] }) => (
  <div className={c.drops}>{rows.map((q) => (
    <figure key={q.slug} className={c.drop}>
      <span className="mx-auto"><Demo q={q} /></span>
      <blockquote className={`${t.words} my-auto text-balance ${q.text.length < 45 ? "text-[23px] leading-[1.35]" : "text-[19px] leading-[1.45]"}`}><Go q={q}>{q.text}</Go></blockquote>
      <figcaption className="mt-4 flex min-h-11 items-center justify-between gap-2 border-t border-[#c2621d]/12 pt-1.5 text-left"><QuoteSource q={q} /><QuoteActions q={q} /></figcaption>
    </figure>))}</div>);

const Verses = ({ rows }: { rows: QuoteItem[] }) => (
  <div className="grid gap-5">{rows.map((q) => (
    <article key={q.slug} className={c.verse}>
      <div className="flex flex-col items-center justify-center gap-4 px-6 py-7"><h2 className="text-center text-[13.5px] font-semibold text-[#853500]"><Go q={q}>{q.ref || q.title}</Go></h2>{q.original && <p lang="sa" className={`${c.sloka} text-[18px] leading-[1.8]`}>{q.original}</p>}{q.verse && <p lang="sa-Latn" className={`${c.sloka} text-[17px] leading-[1.7]`}>{q.verse}</p>}<Demo q={q} /></div>
      <div className="flex min-w-0 flex-col px-6 pb-2 pt-6 sm:px-8">
        {q.translation && <p className={`${t.words} mb-4 text-[17px] font-medium leading-[1.6]`}>{q.translation}</p>}
        {q.text && <><h3 className="text-[12.5px] font-semibold text-[#8d6a45]">Śrīla Gurudeva explains</h3><p className={`${t.words} mt-1.5 line-clamp-5 whitespace-pre-line text-[16.5px] leading-[1.65]`}>{q.text}</p></>}
        <div className="mb-4 mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">{q.text.length > 330 && <Link href={quoteHref(q)} className={more} aria-label={`Read all of ${q.ref || q.title}`}>Read it all<Arrow /></Link>}<Subjects q={q} /></div>
        <div className="mt-auto"><Foot q={q} /></div>
      </div>
    </article>))}</div>);

const Stories = ({ rows, lead }: { rows: QuoteItem[]; lead: boolean }) => (
  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map((q, i) => { const big = lead && i === 0; return (
    <article key={q.slug} className={`${c.story} ${big ? `${c.first} md:col-span-2 lg:col-span-3 sm:!px-9 sm:!pt-9` : ""}`}>
      <Demo q={q} />
      <h2 className={`${t.words} text-balance ${big ? "text-[27px] leading-[1.2] sm:text-[34px]" : "text-[22px] leading-[1.25]"}`}><Go q={q}>{q.title || q.text.slice(0, 60)}</Go></h2>
      <p className={`${t.words} mt-3 whitespace-pre-line !text-[#55443a] ${big ? "line-clamp-4 max-w-[46em] text-[18px] leading-[1.6]" : "line-clamp-6 text-[16px] leading-[1.6]"}`}>{q.text}</p>
      <div className="mb-4 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><Link href={quoteHref(q)} aria-label={`Read the story: ${q.title}`} className={more}>Read the story<Arrow /></Link><span className="text-[12px] text-[#8d7a69]">{minutes(q.text)} min</span></div>
      <div className="mt-auto"><Foot q={q} /></div>
    </article>); })}</div>);

const Analogies = ({ rows }: { rows: QuoteItem[] }) => (
  <div className="grid items-start gap-5 md:grid-cols-2">{rows.map((q) => (
    <article key={q.slug} className={`${c.story} h-full`}>
      <svg className={c.arc} viewBox="0 0 72 72" aria-hidden><circle cx="72" cy="0" r="24" /><circle cx="72" cy="0" r="42" /><circle cx="72" cy="0" r="60" /></svg>
      <Demo q={q} />
      <h2 className="max-w-[80%] text-[18px] font-semibold leading-snug tracking-[-0.015em] text-[#1a1a1a]"><Go q={q}>{q.title}</Go></h2>
      <blockquote className={`${t.words} mb-4 mt-3 line-clamp-[9] whitespace-pre-line text-[17.5px] leading-[1.6]`}>{q.text}</blockquote>
      <Subjects q={q} />
      <div className="mt-auto pt-3"><Foot q={q} /></div>
    </article>))}</div>);

const Answers = ({ rows, open }: { rows: QuoteItem[]; open: boolean }) => (
  <div>{rows.map((q, i) => (
    <details key={q.slug} className={c.qa} open={open && i === 0}>
      <summary className={`${FOCUS} rounded-lg`}><Plus size={20} aria-hidden /><h2 className="min-w-0 flex-1 text-[17px] font-semibold leading-snug tracking-[-0.012em] text-[#1a1a1a]">{q.title}</h2><Demo q={q} /></summary>
      <div className={c.answer}><p className={`${t.words} max-w-[46em] whitespace-pre-line text-[18px] leading-[1.65]`}>{q.text}</p>{!isSample(q) && <div className="mt-4"><Subjects q={q} /><Foot q={q} line={false} /></div>}<Link href={quoteHref(q)} className={`${more} mt-4`}>Open on its own page<Arrow /></Link></div>
    </details>))}</div>);

export function WordList({ kind, rows, plain, grouped }: { kind: string; rows: QuoteItem[]; plain: boolean; grouped: boolean }) {
  switch (kind) {
    case "instruction": return <Instructions rows={rows} grouped={grouped} />;
    case "desire": return <Desires rows={rows} />;
    case "nectar": return <Nectar rows={rows} />;
    case "verse": return <Verses rows={rows} />;
    case "story": return <Stories rows={rows} lead={plain} />;
    case "analogy": return <Analogies rows={rows} />;
    case "qa": return <Answers rows={rows} open={plain} />;
    default: return <Quotes rows={rows} />;
  }
}
