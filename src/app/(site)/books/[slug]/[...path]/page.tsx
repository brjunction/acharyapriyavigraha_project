import type { Metadata } from "next";
import { bookSlugs, getBook, pagesOf, hrefOf } from "@/lib/content/books-public";
import { ChapterView, chapterMeta } from "@/components/books/chapter-view";

export const revalidate = 300;
type P = { params: Promise<{ slug: string; path: string[] }> };
/** Every main part of every book is kept ready. */
export async function generateStaticParams() {
  const out: { slug: string; path: string[] }[] = [];
  for (const { slug } of await bookSlugs()) { const r = await getBook(slug); if (r) for (const n of pagesOf(r.nodes, r.flat)) out.push({ slug, path: hrefOf(slug, r.nodes, n).split("#")[0].split("/").slice(3) }); }
  return out;
}
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug, path } = await params; return chapterMeta(slug, path); }
export default async function Chapter({ params }: P) { const { slug, path } = await params; return <ChapterView slug={slug} path={path} />; }
