/* A book kept in the code: the life of Śrīla Gurudeva. It behaves like a book of the Studio everywhere (shelf, reader,
   chapter pages, search, sitemap). A Studio book saved under the same address takes its place. */
import type { Node } from "./books";
import { fold } from "./text";
import { docText } from "@/components/cms/doc-text";
import { CHAPTERS } from "./life-book-text";

const styles = (s: string) => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((x) => (x.startsWith("**") ? { type: "text", text: x.slice(2, -2), styles: { bold: true } } : { type: "text", text: x, styles: {} }));
const inline = (s: string) => s.split(/(\[[^\]]+\]\([^)]+\))/).filter(Boolean).flatMap((x): any[] => { const m = /^\[([^\]]+)\]\((.+)\)$/.exec(x); return m ? [{ type: "link", href: m[2], content: styles(m[1]) }] : styles(x); });
const block = (x: string) => {
  const im = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(x);
  if (im) return { type: "image", props: { url: im[2], caption: im[1], textAlignment: "center" }, children: [], content: [] };
  if (x === "* * *") return { type: "ornament", props: {}, children: [], content: [] };
  if (x.startsWith("## ")) return { type: "heading", props: { level: 2 }, children: [], content: inline(x.slice(3)) };
  return { type: "paragraph", props: {}, children: [], content: inline(x.replace(/\n/g, " ")) };
};
const ID = "taptajivanam-life";
export const LIFE_BOOK = {
  id: ID, slug: "the-life-of-srila-gurudeva", title: "The Life of Śrīla Gurudeva", subtitle: "Śrī Śrīmad Gour Govinda Swāmī, 1929 to 1996", author: "Taptajīvanam", publisher: "Prepared for this archive", year: "2026", language: "en",
  category: null as string | null, cover_url: "/books/the-life-of-srila-gurudeva.webp", work: null as string | null, status: "published", library: "main",
  description: "From a mud house in Odisha to the last evening in Māyāpur: the whole life of Śrīla Gurudeva, told as one story for those who never met him. Written in our own words from what his disciples, godbrothers, relatives and schoolfriends have remembered. All of them are named and thanked in the last chapter.",
};
const BLOCKS = new Map<string, any[]>(CHAPTERS.map((c, i) => [`${ID}-${i + 1}`, c.text.trim().split(/\n\s*\n/).map((x, k) => ({ id: `${c.slug}-${k}`, ...block(x.trim()) }))]));
const NODES: Node[] = CHAPTERS.map((c, i) => ({ id: `${ID}-${i + 1}`, book_id: ID, parent_id: null, kind: "chapter", position: i, title: c.title, slug: c.slug, status: "published", page_mode: null, empty: false }));
const TEXT = new Map(NODES.map((n) => [n.id, docText(BLOCKS.get(n.id) || [], 1e9)]));

/** A list of the Studio's books with this one in front, unless the Studio has its own copy. */
export const withLife = <T extends { slug: string }>(xs: T[]): T[] => (xs.some((x) => x.slug === LIFE_BOOK.slug) ? xs : [LIFE_BOOK as unknown as T, ...xs]);
export const inCode = (id: string) => id.startsWith(`${ID}-`) || id === ID;
export const codeBook = (slug: string) => (slug === LIFE_BOOK.slug ? { book: LIFE_BOOK as any, nodes: NODES, flat: NODES } : null);
export const codeBlocks = (id: string) => BLOCKS.get(id) || [];
export const codeLength = (id: string) => TEXT.get(id)?.length || 0;
export const LIFE_WORDS = [...TEXT.values()].reduce((a, t) => a + t.split(/\s+/).filter(Boolean).length, 0);
/** Chapters in which every word is found (accents ignored). */
export const codeFind = (words: string[]) => NODES.filter((n) => { const f = fold(`${n.title} ${TEXT.get(n.id)}`); return words.every((w) => f.includes(w)); }).map((n) => ({ id: n.id, title: n.title, slug: n.slug, book: LIFE_BOOK.slug, btitle: LIFE_BOOK.title, t: TEXT.get(n.id) || "" }));
