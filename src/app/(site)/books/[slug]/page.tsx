import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, Languages } from "lucide-react";
import { bookSlugs, getBook, hrefOf, numbering, getTranslations, isLabel, pagesOf } from "@/lib/content/books-public";
import { BookFace } from "@/components/books/book-face";
import { OpenBook } from "@/components/books/open-link";
import { ContentsList, type Row } from "@/components/books/contents-list";
import { sql } from "@/lib/db";
import { pic } from "@/lib/pic";
import { BookActions } from "@/components/books/book-actions";
import { SITE } from "@/lib/cms/render";
import { ArticlesFrom } from "@/components/articles/provenance";
import { langName, langNative } from "@/lib/content/book-langs";
import type { Node } from "@/lib/content/books";
import { CARITA } from "@/lib/content/ananda-articles";
import { AnnouncedBook } from "@/components/books/announced";

export const revalidate = 300;
export const generateStaticParams = bookSlugs;
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const r = await getBook(slug); if (!r) return slug === CARITA.slug ? { title: CARITA.title, description: CARITA.description, alternates: { canonical: `/books/${slug}` } } : {};
  return { title: r.book.title, description: r.book.description || r.book.subtitle, openGraph: { images: r.book.cover_url ? [r.book.cover_url] : undefined }, alternates: { canonical: `/books/${slug}` } };
}

/** A book's first page: cover, about, languages, how to read, and the contents. No chapter text here. */
export default async function BookHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const r = await getBook(slug); if (!r) { if (slug === CARITA.slug) return <AnnouncedBook />; notFound(); }
  const { book, nodes, flat } = r; const num = numbering(nodes); const trs = await getTranslations(book);
  const top = nodes.filter((n) => !n.parent_id).sort((a, b) => a.position - b.position);
  const kids = (id: string) => nodes.filter((n) => n.parent_id === id).sort((a, b) => a.position - b.position);
  const ld = { "@context": "https://schema.org", "@type": "Book", name: book.title, author: book.author ? { "@type": "Person", name: book.author } : undefined, publisher: book.publisher || undefined, datePublished: book.year || undefined, inLanguage: book.language, image: book.cover_url || undefined, url: `${SITE}/books/${slug}`, workTranslation: trs.filter((t) => t.slug !== slug).map((t) => ({ "@type": "Book", name: t.title, inLanguage: t.language, url: `${SITE}/books/${t.slug}` })), hasPart: flat.slice(0, 200).map((n) => ({ "@type": "Chapter", name: n.title, url: SITE + hrefOf(slug, nodes, n) })) };
  // minutes to read each part (its own text and the sections shown with it)
  const len = new Map(((await sql`select id, length(search) as n from book_nodes where book_id = ${book.id} and status = 'published'`) as { id: string; n: number }[]).map((x) => [x.id, Number(x.n)]));
  const pages = pagesOf(nodes, flat); const at = new Map(pages.map((p, i) => [p.id, i])); const chars = flat.reduce((a, n) => a + (len.get(n.id) || 0), 0);
  const mins = (c: number) => Math.max(1, Math.round(c / 1320)); const all = mins(chars); const time = all < 60 ? `${all} minutes` : `${Math.floor(all / 60)} h ${all % 60 ? `${all % 60} min` : ""}`.trim();
  const rows = (id: string | null): Row[] => (id ? kids(id) : top).map((n) => ({ id: isLabel(nodes, n) ? pages.find((p) => { let c: Node | undefined = p; while (c?.parent_id) { if (c.parent_id === n.id) return true; c = nodes.find((x) => x.id === c!.parent_id); } return false; })?.id || n.id : n.id, title: n.title, num: num[n.id], href: hrefOf(slug, nodes, n), label: isLabel(nodes, n), min: isLabel(nodes, n) ? 0 : mins(len.get(n.id) || 0), page: at.get(n.id) ?? -1, kids: rows(n.id) }));
  const more = ((await sql`select slug, title, author, cover_url from books where status = 'published' and library = 'main' and cover_url is not null and slug <> ${slug} order by position, title limit 12`) as any[]).filter((b) => !trs.some((t) => t.slug === b.slug)).slice(0, 5);
  const about: [string, React.ReactNode][] = [["Language", <>{langNative(book.language)}{langNative(book.language) !== langName(book.language) && <span className="text-ink-3"> · {langName(book.language)}</span>}</>], ["Length", `${pages.length} ${pages.length === 1 ? "chapter" : "chapters"} · ${time}`], ["Published by", book.publisher], ["Year", book.year]];
  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {/* the book, on a ground that takes a little of its cover's colour */}
      <div className="relative overflow-hidden border-b border-line bg-[#faf6ef]">
        {book.cover_url && /* eslint-disable-next-line @next/next/no-img-element */ <img aria-hidden src={pic(book.cover_url, 160)} alt="" className="pointer-events-none absolute -left-[8%] top-1/2 h-[200%] w-[60%] -translate-y-1/2 object-cover opacity-[0.2] blur-[70px]" />}
        <div className="relative mx-auto max-w-[1080px] px-4 pb-12 pt-5 sm:px-6 sm:pb-14">
          <Link href="/teachings/books" className="-ml-2 inline-flex h-8 items-center gap-1 rounded-full pl-1.5 pr-3 text-[13px] text-ink-2 transition hover:bg-black/[0.05] hover:text-ink"><ChevronLeft size={15} />Books</Link>
          <div className="mt-5 grid items-center gap-x-14 gap-y-8 md:grid-cols-[250px_minmax(0,1fr)]">
            <OpenBook slug={slug} href={`/books/${slug}/read`} label={`Read ${book.title}`} className="group mx-auto block w-[180px] md:w-full"><BookFace src={book.cover_url} title={book.title} sizes="250px" lift eager /></OpenBook>
            <div className="min-w-0 max-md:text-center">
              <h1 className="text-[28px] leading-[1.14] tracking-[-0.018em] text-ink [text-wrap:balance] sm:text-[34px]">{book.title}</h1>
              {book.subtitle && <p className="mt-2.5 text-[15.5px] text-ink-2">{book.subtitle}</p>}
              {book.author && <p className="mt-2.5 text-[14.5px] text-ink-2">by <span className="font-medium text-ink">{book.author}</span></p>}
              <div className="mt-7"><BookActions slug={slug} first={pages[0] ? hrefOf(slug, nodes, pages[0]) : null} canParallel={trs.length > 1} /></div>
              {trs.length > 1 && <div className="mt-5 flex flex-wrap items-center gap-1.5 max-md:justify-center"><span className="mr-1 flex items-center gap-1.5 text-[12.5px] text-ink-3"><Languages size={14} />Also in</span>{trs.map((t) => <Link key={t.slug} href={`/books/${t.slug}`} className={`rounded-full px-3 py-1 text-[12.5px] ${t.slug === slug ? "bg-ink text-white" : "bg-white/70 text-ink-2 hover:bg-white"}`}>{langNative(t.language)}</Link>)}</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1080px] px-4 pb-24 pt-10 sm:px-6">
        <div className="grid items-start gap-x-14 gap-y-10 md:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="md:sticky md:top-24">
            {book.description && <p className="mb-6 whitespace-pre-line text-[14.5px] leading-[1.7] text-ink-2">{book.description}</p>}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] md:grid-cols-1">{about.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-[12px] text-ink-3">{k}</dt><dd className="mt-0.5 leading-snug text-ink">{v}</dd></div>)}</dl>
          </aside>
          {top.length > 0 && <ContentsList slug={slug} rows={rows(null)} total={flat.length} />}
        </div>
        <ArticlesFrom kind="book" slug={slug} className="mt-20" />
        {more.length > 0 && <section className="mt-20 border-t border-line pt-8">
          <div className="flex items-baseline justify-between"><h2 className="text-[17px] font-semibold text-ink">More books</h2><Link href="/teachings/books" className="text-[13px] text-ink-2 underline-offset-4 hover:text-ink hover:underline">All books</Link></div>
          <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 md:grid-cols-5 md:gap-x-9">{more.map((b, i) => <Link key={b.slug} href={`/books/${b.slug}`} className={`group block ${i === 4 ? "max-md:hidden" : ""}`}><BookFace src={b.cover_url} title={b.title} sizes="180px" lift /><span className="mt-3.5 block text-[13.5px] font-medium leading-snug text-ink underline-offset-2 group-hover:underline">{b.title}</span></Link>)}</div>
        </section>}
      </div>
    </div>
  );
}
