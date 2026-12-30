import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { anchorOf, blocksOf, getBook, findByPath, numbering, hrefOf, getTranslations, tocOf, hostOf, isLabel, pagesOf, insideOf, lengthsOf, sizesOf } from "@/lib/content/books-public";
import type { Node } from "@/lib/content/books";
import { bookText } from "@/lib/content/book-text";
import { Reader } from "@/components/books/reader";
import { Render, docText } from "@/components/cms/doc";
import { langName, langNative } from "@/lib/content/book-langs";

export async function chapterMeta(slug: string, path: string[]): Promise<Metadata> {
  const r = await getBook(slug); const n = r && findByPath(r.nodes, path); if (!r || !n) return {};
  return { title: `${n.title} — ${r.book.title}`, description: docText((await blocksOf([n.id])).get(n.id) || []) || r.book.description, alternates: { canonical: hrefOf(slug, r.nodes, n).split("#")[0] } };
}
/** The text of one main part: its own words, then every section under it, in order. `data-node` marks each place for the contents. */
export async function PartText({ nodes, flat, node, lang }: { nodes: Node[]; flat: Node[]; node: Node; lang: string }) {
  const inside = insideOf(nodes, flat, node); const text = await blocksOf([node.id, ...inside.map((n) => n.id)]); const num = numbering(nodes); const by = new Map(nodes.map((n) => [n.id, n]));
  const depth = (n: Node) => { let d = 0, c: Node | undefined = n; while (c?.parent_id && c.parent_id !== node.id) { d++; c = by.get(c.parent_id); } return d; };
  return <div className="book-body" lang={lang}><div data-node={node.id}><Render doc={bookText(text.get(node.id))} /></div>
    {inside.map((d) => { const H = depth(d) ? "h3" : "h2"; return <section key={d.id} id={anchorOf(nodes, d)} data-node={d.id} className={depth(d) ? "rd-sub" : "rd-sec"}><H>{num[d.id] ? <span className="rd-n">{num[d.id]}</span> : null}{d.title}</H><Render doc={bookText(text.get(d.id))} /></section>; })}</div>;
}
export async function ChapterView({ slug, path, other }: { slug: string; path: string[]; other?: string }) {
  const r = await getBook(slug); const node = r && findByPath(r.nodes, path); if (!r || !node) notFound();
  const { book, nodes, flat } = r; const num = numbering(nodes);
  // a section read inside its main part, or a heading with no text: go to where it is read
  if (hostOf(nodes, node).id !== node.id || isLabel(nodes, node)) { const to = hrefOf(slug, nodes, node); if (to !== `/books/${slug}/${path.join("/")}`) redirect(to); }
  const pages = pagesOf(nodes, flat); const pi = pages.findIndex((n) => n.id === node.id); const prev = pages[pi - 1], next = pages[pi + 1];
  const sizes = sizesOf(nodes, flat, await lengthsOf(book.id, nodes)); const all = sizes.reduce((a, x) => a + x, 0) || 1;
  // the other languages: the part at the same place in the book
  const trs = await getTranslations(book); const twin = async (s: string) => { const o = await getBook(s); return { o, on: o && pagesOf(o.nodes, o.flat)[pi] }; };
  const translations = await Promise.all(trs.map(async (t) => {
    const me = t.slug === slug; const { o, on } = me ? { o: r, on: node } : await twin(t.slug);
    return { slug: t.slug, title: t.title, language: langName(t.language), native: langNative(t.language), href: o && on ? hrefOf(t.slug, o.nodes, on) : `/books/${t.slug}`, current: me };
  }));
  let parallel = null;
  if (other && other !== slug && trs.some((t) => t.slug === other)) { const { o, on } = await twin(other); if (o && on) parallel = { title: on.title, slug: other, language: langName(o.book.language), native: langNative(o.book.language), node: <PartText nodes={o.nodes} flat={o.flat} node={on} lang={o.book.language} /> }; }
  return (
    <Reader
      book={{ slug, title: book.title, href: `/books/${slug}`, language: book.language, cover: book.cover_url }}
      chapter={{ id: node.id, title: node.title, num: num[node.id], label: node.kind === "part" ? "Part" : "Chapter", href: hrefOf(slug, nodes, node), index: Math.max(0, pi), total: pages.length, from: sizes.slice(0, pi).reduce((a, x) => a + x, 0) / all, share: (sizes[pi] || 0) / all }}
      toc={tocOf(slug, nodes, flat)} prev={prev ? { href: hrefOf(slug, nodes, prev), title: prev.title } : null} next={next ? { href: hrefOf(slug, nodes, next), title: next.title } : null}
      translations={translations} parallel={parallel}
    ><PartText nodes={nodes} flat={flat} node={node} lang={book.language} /></Reader>);
}
