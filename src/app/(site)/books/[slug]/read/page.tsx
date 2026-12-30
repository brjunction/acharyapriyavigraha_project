import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { bookSlugs, getBook, hrefOf, numbering, hostOf, lengthsOf, pagesOf, sizesOf } from "@/lib/content/books-public";
import { PartText } from "@/components/books/chapter-view";
import { PathaReader } from "@/components/books/patha";

export const revalidate = 300;
export const generateStaticParams = bookSlugs;
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await getBook((await params).slug); if (!r) return {};
  return { title: r.book.title, description: r.book.description, alternates: { canonical: `/books/${r.book.slug}` }, robots: { index: false } };
}

/** Pāṭha, the reader for phones: the whole book at once, one main part shown at a time (the part pages stay the indexed copy). */
export default async function Read({ params }: P) {
  const { slug } = await params; const r = await getBook(slug); if (!r) notFound();
  const { book, nodes, flat } = r; const num = numbering(nodes); const by = new Map(nodes.map((n) => [n.id, n]));
  const pages = pagesOf(nodes, flat); const at = new Map(pages.map((p, i) => [p.id, i])); const sizes = sizesOf(nodes, flat, await lengthsOf(book.id, nodes));
  const depth = (id: string) => { let d = 0, p = by.get(id)?.parent_id; while (p) { d++; p = by.get(p)?.parent_id; } return d; };
  return (
    <PathaReader book={{ slug, title: book.title, cover: book.cover_url, language: book.language }}
      parts={pages.map((n, i) => ({ id: n.id, title: n.title, num: num[n.id] || "", href: hrefOf(slug, nodes, n), size: sizes[i] }))}
      toc={flat.map((n) => ({ id: n.id, title: n.title, num: num[n.id] || "", parent: n.parent_id, depth: depth(n.id), ch: at.get(hostOf(nodes, n).id) ?? -1 }))}>
      {pages.map((n, i) => (
        <section key={n.id} data-ch={i} className="pr-sec">
          <h2 className="pr-ch">{num[n.id] && <span className="pr-num">{num[n.id]}</span>}{n.title}</h2>
          <PartText nodes={nodes} flat={flat} node={n} lang={book.language} />
          <i className="pr-end" aria-hidden />
        </section>))}
    </PathaReader>);
}
