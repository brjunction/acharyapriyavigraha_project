import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ChevronRight } from "lucide-react";
import { topics, childrenOf, topicLectures, topicVideos, topicArticles, topicMore, topicsBeside, namesBelow } from "@/lib/content/topics";
import { chaptersFor, findQuotes, indiaDay, leadQuotes } from "@/lib/content/quotes";
import { SITE } from "@/lib/cms/render";
import { toLecture } from "@/lib/cms/library";
import { LectureRow } from "@/components/lecture";
import { QuoteActions, QuoteCard, QuoteSource } from "@/components/tattva/quote-card";
import { dayText } from "@/components/tattva/quote-text";
import { QuoteFilters } from "@/components/tattva/quote-filters";
import { Finder } from "@/components/tattva/finder";
import { FOCUS, Pages, TopicNav, W, findable, pathTo, plural, scopeOf } from "@/components/tattva/parts";
import c from "@/components/tattva/tattva.module.css";

export const revalidate = 300;
type SP = { view?: string; page?: string; q?: string; sub?: string; sort?: string; source?: string };
const PER = { quotes: 24, lectures: 30, videos: 24, articles: 24, more: 30 } as const;
const find = async (slug: string) => { const all = await topics(); return { all, t: all.find((x) => x.slug === slug) }; };
export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params; const { page, view } = await searchParams; const { t } = await find(slug); if (!t) return {};
  const n = Number(page) > 1 ? Number(page) : 0; const v = view && (view in PER || view === "chapters") ? view : "";
  const title = `${t.name}${v ? `: ${v === "more" ? "verses and stories" : v}` : ""} — Śrī Śrīmad Gour Govinda Swāmī${n ? ` (page ${n})` : ""}`;
  const description = `${t.name}: quotes, lectures, videos and articles of Śrī Śrīmad Gour Govinda Swāmī Gurudeva${t.deep ? `, ${t.deep.toLocaleString()} in all` : ""}, with their sources. ${t.description || ""}`.trim().slice(0, 300);
  const u = new URLSearchParams(); if (v) u.set("view", v); if (n) u.set("page", String(n));
  return { title, description, keywords: [t.name, ...t.aliases, `${t.name} Gour Govinda Swami`, "Gour Govinda Swami", "Śrīla Gurudeva", "Tattva"], alternates: { canonical: `/tattva/${t.slug}${u.size ? `?${u}` : ""}` }, openGraph: { title, description, type: "website", url: `${SITE}/tattva/${t.slug}` } };
}
const ROUTE: Record<string, [string, string]> = { verse: ["/teachings/verses", "Verse"], story: ["/teachings/stories", "Story"], instruction: ["/teachings/instructions", "Instruction"], desire: ["/teachings/desires", "Desire"], nectar: ["/teachings/nectar-drops", "Nectar drop"], analogy: ["/teachings/analogies", "Analogy"], qa: ["/teachings/questions-and-answers", "Q&A"], memory: ["/gurudeva/memories", "Memory"], glorification: ["/gurudeva/glorifications", "Glorification"] };

const Rows = ({ children }: { children: React.ReactNode }) => <div className="divide-y divide-[#f0e8dc] border-y border-[#efe4d5]">{children}</div>;
const Lectures = ({ rows }: { rows: any[] }) => <Rows>{rows.map((r) => <LectureRow key={r.slug} l={{ ...toLecture(r), ...(r.code ? { href: `/audios/${r.code}` } : {}) }} />)}</Rows>;
const Videos = ({ rows }: { rows: any[] }) => <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-5 xl:grid-cols-3">{rows.map((v) => <Link key={v.slug} href={`/teachings/videos/${v.slug}`} className={`group ${FOCUS}`}>{v.youtube_id && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" className="aspect-video w-full rounded-xl bg-[#f6eee3] object-cover transition group-hover:brightness-95" />}<span className="mt-2.5 line-clamp-2 block text-[13.5px] font-medium leading-snug text-[#1a1a1a] group-hover:text-[#853500]">{v.title}</span>{v.date && !/\b(19|20)\d\d\b/.test(v.title) && <span className="mt-1 block text-[12px] text-[#8d7a69]">{dayText(v.date)}</span>}</Link>)}</div>;
const Chapters = ({ rows }: { rows: { url: string; title: string; book: string; n: number }[] }) => <div className="grid gap-x-8 sm:grid-cols-2">{rows.map((x) => <Link key={x.url} href={x.url} className={`group flex items-start gap-3.5 border-b border-[#f0e8dc] py-3.5 ${FOCUS}`}><BookOpen size={17} strokeWidth={1.6} className="mt-0.5 shrink-0 text-[#c2621d]" /><span className="min-w-0"><span className="block text-[14px] font-medium leading-snug text-[#1a1a1a] group-hover:text-[#853500]">{x.title}</span><span className="mt-0.5 block text-[12px] text-[#8d7a69]">{x.book}</span></span></Link>)}</div>;
const Articles = ({ rows }: { rows: any[] }) => <Rows>{rows.map((a) => <Link key={a.slug} href={`/teachings/articles/${a.slug}`} className="group block py-3.5"><span className="block text-[14.5px] font-medium text-[#1a1a1a] group-hover:text-[#853500]">{a.title}</span>{a.summary && <span className="mt-0.5 line-clamp-2 block text-[13px] text-[#6b5a4c]">{a.summary}</span>}</Link>)}</Rows>;
const More = ({ rows }: { rows: any[] }) => <Rows>{rows.map((x) => { const r = ROUTE[x.kind]; const body = <><span className="block text-[12px] text-[#a24a0c]">{r?.[1] || x.kind}</span><span className="mt-0.5 line-clamp-2 block text-[14px] text-[#1a1a1a]">{x.title || x.text}</span></>; return r ? <Link key={x.slug} href={`${r[0]}/${x.slug}`} className="block py-3.5 hover:text-[#853500]">{body}</Link> : <div key={x.slug} className="py-3.5">{body}</div>; })}</Rows>;

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params; const sp = await searchParams; const { all, t } = await find(slug); if (!t) notFound();
  const names = scopeOf(all, t), sub = childrenOf(all, t.name), up = pathTo(all, t), n = t.under;
  const chapters = await chaptersFor(names);
  const tabs = ([["", "Overview", 0], ["quotes", "Quotes", n.quotes], ["lectures", "Lectures", n.lectures], ["videos", "Videos", n.videos], ["chapters", "To read", chapters.length], ["articles", "Articles", n.articles], ["more", "Verses, stories and more", n.compilations]] as [string, string, number][]).filter(([k, , x]) => !k || x > 0);
  // old addresses with only words, a page or a sub-topic meant the quotes
  const asked = sp.view ?? (sp.q || sp.sub || sp.page || sp.sort || sp.source ? "quotes" : ""); const view = tabs.some(([k]) => k === asked) ? asked : "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const focus = sp.sub ? all.find((x) => x.slug === sp.sub && names.includes(x.name) && x.name !== t.name) : null;
  const base = `/tattva/${t.slug}`;
  const [lead, quotes, lectures, videos, articles, more, beside] = await Promise.all([
    leadQuotes([{ key: "x", names }], indiaDay()).then((x) => x.x || null),
    view === "quotes" ? findQuotes({ names: focus ? scopeOf(all, focus) : names, q: sp.q, source: sp.source, sort: sp.sort, page, per: PER.quotes }) : view ? null : findQuotes({ names, per: 7, sort: "mix" }),
    view === "lectures" ? topicLectures(names, PER.lectures, page) : view ? [] : topicLectures(names, 6),
    view === "videos" ? topicVideos(names, PER.videos, page) : view ? [] : topicVideos(names, 6),
    view === "articles" ? topicArticles(names, PER.articles, page) : view ? [] : topicArticles(names, 4),
    view === "more" ? topicMore(names, PER.more, page) : view ? [] : topicMore(names, 5),
    view ? [] : topicsBeside(names),
  ]);
  const at = (k: string) => (k ? `${base}?view=${k}` : base);
  const paged = (k: keyof typeof PER, total: number, extra: Record<string, string | undefined> = {}) => <Pages page={page} pages={Math.max(1, Math.ceil(total / PER[k]))} label={`Pages of ${k}`} href={(p) => { const u = new URLSearchParams({ view: k }); Object.entries(extra).forEach(([a, b]) => b && u.set(a, b)); if (p > 1) u.set("page", String(p)); return `${base}?${u}`; }} />;
  const Part = ({ title, k, n: total, children }: { title: string; k?: string; n?: number; children: React.ReactNode }) => <section className="mt-12 first:mt-0"><div className="mb-4 flex items-baseline justify-between gap-4"><h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1a1a1a]">{title}</h2>{k && <Link href={at(k)} className={`group inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#853500] ${FOCUS}`}>All {total?.toLocaleString()}<ArrowRight size={14} className="transition group-hover:translate-x-1" /></Link>}</div>{children}</section>;
  const family = t.parent ? childrenOf(all, t.parent) : childrenOf(all, null); const i = family.findIndex((x) => x.slug === t.slug); const prev = family[i - 1], next = family[i + 1];
  const mates = beside.map((x) => all.find((y) => y.name === x)).filter((x): x is NonNullable<typeof x> => !!x && x.name !== t.parent);
  const list = (quotes?.rows || []).filter((x) => view || x.slug !== lead?.slug).slice(0, view ? undefined : 6);
  const ld = { "@context": "https://schema.org", "@type": "CollectionPage", name: `${t.name} — Śrī Śrīmad Gour Govinda Swāmī`, description: t.description || undefined, url: `${SITE}${base}`, about: { "@type": "Thing", name: t.name, alternateName: t.aliases.length ? t.aliases : undefined },
    mainEntity: { "@type": "ItemList", numberOfItems: n.quotes, itemListElement: list.slice(0, 20).map((x, k) => ({ "@type": "ListItem", position: k + 1, item: { "@type": "Quotation", text: x.text, url: `${SITE}/teachings/quotes/${x.slug}`, creator: { "@type": "Person", name: "Śrī Śrīmad Gour Govinda Swāmī" } } })) } };
  return (
    <div className="bg-white">
      <header className={c.ground}>
        <div className={`${W} pt-6 sm:pt-8`}>
          <div className="mb-5 lg:hidden"><Finder topics={findable(all)} placeholder="Find a subject" /></div>
          <nav aria-label="Where you are" className="flex flex-wrap items-center gap-1 text-[12.5px] text-[#8d7a69]"><Link href="/tattva" className={`hover:text-[#853500] ${FOCUS}`}>Tattva</Link>{up.map((x) => <span key={x.slug} className="flex items-center gap-1"><ChevronRight size={12} /><Link href={`/tattva/${x.slug}`} className={`hover:text-[#853500] ${FOCUS}`}>{x.name}</Link></span>)}</nav>
          <div className={`mt-3 grid gap-6 pb-7 ${lead ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14" : ""}`}>
            <div>
              <h1 className="text-balance text-[27px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#1a1a1a] sm:text-[34px]">{t.name}</h1>
              {t.description && <p className="mt-2.5 max-w-[520px] text-[14.5px] leading-relaxed text-[#5f5148]">{t.description}</p>}
              {t.aliases.length > 0 && <p className="mt-2 text-[12.5px] text-[#8d7a69]">Also: {t.aliases.join(", ")}</p>}
            </div>
            {lead && <figure className="border-l-2 border-[#dba35c] pl-5 sm:pl-6"><blockquote className={`${c.words} ${lead.text.length > 170 ? "text-[18px]" : "text-[20px] sm:text-[22px]"} leading-[1.48]`}>{lead.text}</blockquote><figcaption className="mt-2.5 flex max-w-[520px] items-center justify-between gap-4"><QuoteSource q={lead} /><QuoteActions q={lead} /></figcaption></figure>}
          </div>
          <nav aria-label="What to see" className={c.tabs}>{tabs.map(([k, l, x]) => <Link key={k} href={at(k)} scroll={false} aria-current={view === k ? "page" : undefined}>{l}{x > 0 && <small>{x.toLocaleString()}</small>}</Link>)}</nav>
        </div>
      </header>

      <div className={`${W} grid gap-10 pb-20 pt-8 lg:grid-cols-[236px_minmax(0,1fr)] lg:gap-14`}>
        <TopicNav all={all} at={t} />
        <div className="min-w-0">
          {!view && <>
            {sub.length > 0 && <Part title={`Inside ${t.name}`}><ul className="grid gap-x-8 sm:grid-cols-2">{sub.map((x) => <li key={x.slug}><Link href={`/tattva/${x.slug}`} className={`group flex h-full items-start gap-3 border-b border-[#f0e8dc] py-3 ${FOCUS}`}><span className="min-w-0 flex-1"><span className="block text-[14.5px] font-medium text-[#1a1a1a] group-hover:text-[#853500]">{x.name}</span>{x.description && <span className="mt-0.5 block text-[12.5px] leading-snug text-[#6b5a4c]">{x.description}</span>}</span><span className="pt-0.5 text-[12px] tabular-nums text-[#8d7a69]">{x.deep ? x.deep.toLocaleString() : ""}</span></Link></li>)}</ul></Part>}
            {list.length > 0 && <Part title="In his words" k="quotes" n={n.quotes}><div className="gap-5 md:columns-2 [&>*]:mb-5">{list.map((x) => <QuoteCard key={x.slug} q={x} hide={[t.name]} />)}</div></Part>}
            {lectures.length > 0 && <Part title="To hear" k="lectures" n={n.lectures}><Lectures rows={lectures} /></Part>}
            {videos.length > 0 && <Part title="To watch" k="videos" n={n.videos}><Videos rows={videos} /></Part>}
            {chapters.length > 0 && <Part title="To read in his books" k={chapters.length > 6 ? "chapters" : undefined} n={chapters.length}><Chapters rows={chapters.slice(0, 6)} /></Part>}
            {articles.length > 0 && <Part title="Articles" k="articles" n={n.articles}><Articles rows={articles} /></Part>}
            {more.length > 0 && <Part title="Verses, stories and more" k="more" n={n.compilations}><More rows={more} /></Part>}
            {t.deep === 0 && <p className="rounded-2xl bg-[#fffaf3] px-6 py-12 text-center text-[14px] leading-relaxed text-[#6b5a4c]">Nothing has been gathered on this subject yet. It is added only from his own lectures and books, with the source.</p>}
            {mates.length > 0 && <Part title="Often spoken of together"><p className="flex flex-wrap gap-2">{mates.map((x) => <Link key={x.slug} href={`/tattva/${x.slug}`} className={`flex min-h-9 items-center rounded-full bg-[#fdf3e6] px-4 text-[13px] text-[#6a3208] transition hover:bg-[#fae5cb] ${FOCUS}`}>{x.name}</Link>)}</p></Part>}
          </>}
          {view === "quotes" && quotes && <>
            <QuoteFilters key={sp.q || ""} base={base} keep={{ view: "quotes" }} q={sp.q} placeholder={`Search the quotes on ${t.name}`} picks={[
              { name: "sub", label: "Subject", value: focus?.slug || "", options: [{ value: "", label: `All of ${t.name}` }, ...namesBelow(all, t.name).map((x) => all.find((y) => y.name === x)!).filter((x) => x.under.quotes).map((x) => ({ value: x.slug, label: x.name, n: x.under.quotes }))] },
              { name: "source", label: "Source", value: sp.source || "", options: [{ value: "", label: "All sources" }, ...quotes.sources.map((x) => ({ value: x.source, label: x.source, n: x.n }))] },
              { name: "sort", label: "Order", value: sp.sort || "", options: [{ value: "", label: "In order" }, { value: "short", label: "Shortest first" }, { value: "new", label: "Latest first" }, { value: "old", label: "Earliest first" }] }]} />
            <p role="status" className="mb-4 mt-5 text-[13px] text-[#8d7a69]">{plural(quotes.total, "quote")}{sp.q ? ` with “${sp.q}”` : ""}</p>
            {list.length ? <div className="gap-5 md:columns-2 [&>*]:mb-5">{list.map((x) => <QuoteCard key={x.slug} q={x} hide={[t.name]} />)}</div> : <p className="rounded-2xl bg-[#fffaf3] px-6 py-12 text-center text-[14px] text-[#6b5a4c]">No quotes with these words. <Link href={at("quotes")} className="font-medium text-[#853500] underline underline-offset-4">Show all</Link></p>}
            {paged("quotes", quotes.total, { q: sp.q, sub: focus?.slug, source: sp.source, sort: sp.sort })}
          </>}
          {view === "lectures" && <><Lectures rows={lectures} />{paged("lectures", n.lectures)}</>}
          {view === "videos" && <><Videos rows={videos} />{paged("videos", n.videos)}</>}
          {view === "chapters" && <Chapters rows={chapters} />}
          {view === "articles" && <><Articles rows={articles} />{paged("articles", n.articles)}</>}
          {view === "more" && <><More rows={more} />{paged("more", n.compilations)}</>}
          {(prev || next) && <nav aria-label="Next subjects" className="mt-14 grid grid-cols-2 gap-6 border-t border-[#efe4d5] pt-5 text-[14px]">{prev ? <Link href={`/tattva/${prev.slug}`} className={`group ${FOCUS}`}><span className="block text-[12px] text-[#8d7a69]">Before this</span><span className="font-medium text-[#1a1a1a] group-hover:text-[#853500]">{prev.name}</span></Link> : <span />}{next && <Link href={`/tattva/${next.slug}`} className={`group text-right ${FOCUS}`}><span className="block text-[12px] text-[#8d7a69]">After this</span><span className="font-medium text-[#1a1a1a] group-hover:text-[#853500]">{next.name}</span></Link>}</nav>}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </div>
  );
}
