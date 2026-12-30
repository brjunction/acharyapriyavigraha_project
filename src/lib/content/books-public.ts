import { cache } from "react";
import { sql, hasDb } from "@/lib/db";
import { order, type Node } from "./books";
import { codeBook, codeBlocks, codeLength, inCode, LIFE_BOOK } from "./life-book";

export const getBook = cache(async (slug: string) => {
  if (!hasDb()) return codeBook(slug);
  try {
    const b = (await sql`select * from books where slug = ${slug} and status = 'published'`)[0] as any; if (!b) return codeBook(slug);
    const nodes = (await sql`select id, book_id, parent_id, kind, position, title, slug, status, heads, page_mode, jsonb_array_length(coalesce(blocks, '[]'::jsonb)) = 0 as empty from book_nodes where book_id = ${b.id} and status = 'published' order by position`) as Node[];
    // hide nodes whose parent is hidden
    const ok = new Set<string>(); const all = new Set(nodes.map((n) => n.id));
    const visible = nodes.filter((n) => !n.parent_id || all.has(n.parent_id)); visible.forEach((n) => ok.add(n.id));
    return { book: b, nodes: visible, flat: order(visible) };
  } catch { return codeBook(slug); }
});
/** The addresses of all published books, so their pages are kept ready instead of made anew for every visitor. */
export async function bookSlugs() {
  let xs: { slug: string }[] = [];
  if (hasDb()) try { xs = (await sql`select slug from books where status = 'published'`) as { slug: string }[]; } catch {}
  return xs.some((x) => x.slug === LIFE_BOOK.slug) ? xs : [...xs, { slug: LIFE_BOOK.slug }];
}
/** The text of these chapters, wherever the book is kept. */
export async function blocksOf(ids: string[]): Promise<Map<string, any[]>> {
  const m = new Map<string, any[]>(ids.filter(inCode).map((id) => [id, codeBlocks(id)])); const rest = ids.filter((id) => !inCode(id));
  if (rest.length) for (const x of (await sql`select id, blocks from book_nodes where id = any(${rest}::uuid[])`) as { id: string; blocks: any[] }[]) m.set(x.id, x.blocks || []);
  return m;
}
/** How long each chapter is, in letters. */
export async function lengthsOf(bookId: string, nodes: Node[]): Promise<Map<string, number>> {
  if (inCode(bookId)) return new Map(nodes.map((n) => [n.id, codeLength(n.id)]));
  return new Map(((await sql`select id, length(search) as n from book_nodes where book_id = ${bookId} and status = 'published'`) as { id: string; n: number }[]).map((x) => [x.id, Number(x.n)]));
}
export function findByPath(nodes: Node[], path: string[]) {
  let parent: string | null = null; let cur: Node | undefined;
  for (const seg of path) { cur = nodes.find((n) => n.parent_id === parent && n.slug === decodeURIComponent(seg)); if (!cur) return null; parent = cur.id; }
  return cur || null;
}
/* Pages and sections. A main part of a book (a heading of the first level) is one page with everything under it: its
   sub-sections are read by scrolling on, and the contents lead to their place on that page. Only a section set to "own"
   in the Studio keeps a page of its own, with what is under it. */
const mapOf = cache((nodes: Node[]) => new Map(nodes.map((x) => [x.id, x])));
export function hostOf(nodes: Node[], n: Node): Node { const by = mapOf(nodes); let c = n; while (c.page_mode !== "own") { const p = c.parent_id ? by.get(c.parent_id) : undefined; if (!p) break; c = p; } return c; }
/** A heading with no text whose sections all have pages of their own: a line in the contents, not a page. */
export function isLabel(nodes: Node[], n: Node) { if (!n.empty || hostOf(nodes, n).id !== n.id) return false; const kids = nodes.filter((x) => x.parent_id === n.id); return kids.length > 0 && kids.every((k) => k.page_mode === "own"); }
/** The place of a section on its page. Two sections of one name on the same page get different places. */
export function anchorOf(nodes: Node[], n: Node) { const h = hostOf(nodes, n).id; const same = nodes.filter((x) => x.slug === n.slug && hostOf(nodes, x).id === h && x.id !== h); const k = same.findIndex((x) => x.id === n.id); return `s-${n.slug}${k > 0 ? `-${k + 1}` : ""}`; }
/** The length of each page of a book, with the sections read on it. */
export function sizesOf(nodes: Node[], flat: Node[], len: Map<string, number>) { const m = new Map<string, number>(); for (const n of flat) { const h = hostOf(nodes, n).id; m.set(h, (m.get(h) || 0) + (len.get(n.id) || 0)); } return pagesOf(nodes, flat).map((p) => Math.max(1, m.get(p.id) || 0)); }
/** The pages a reader turns through, in order (sections shown inside another page, and empty labels, are not pages). */
export function pagesOf(nodes: Node[], flat: Node[]) { return flat.filter((n) => hostOf(nodes, n).id === n.id && !isLabel(nodes, n)); }
/** Sections shown on this page, below its own text, in reading order. */
export function insideOf(nodes: Node[], flat: Node[], page: Node) { return flat.filter((n) => n.id !== page.id && hostOf(nodes, n).id === page.id); }
export function pathHref(bookSlug: string, nodes: Node[], n: Node) { const by = Object.fromEntries(nodes.map((x) => [x.id, x])); const segs: string[] = []; let c: Node | undefined = n; while (c) { segs.unshift(c.slug); c = c.parent_id ? by[c.parent_id] : undefined; } return `/books/${bookSlug}/${segs.join("/")}`; }
export function hrefOf(bookSlug: string, nodes: Node[], n: Node) { const h = hostOf(nodes, n); if (h.id !== n.id) return `${pathHref(bookSlug, nodes, h)}#${anchorOf(nodes, n)}`; if (isLabel(nodes, n)) { const flatAll = order(nodes); const k = flatAll.findIndex((x) => x.id === n.id); const first = pagesOf(nodes, flatAll.slice(k + 1))[0]; if (first) return hrefOf(bookSlug, nodes, first); } return pathHref(bookSlug, nodes, n); }
export function numbering(nodes: Node[]) { const m: Record<string, string> = {}; const kids = (p: string | null) => nodes.filter((n) => n.parent_id === p).sort((a, b) => a.position - b.position); const walk = (p: string | null, pre: string) => kids(p).forEach((n, i) => { m[n.id] = pre ? `${pre}.${i + 1}` : `${i + 1}`; walk(n.id, m[n.id]); }); walk(null, ""); return m; }

/** The same book in other languages (books that share one "work"). */
export const getTranslations = cache(async (book: { id: string; work?: string | null }) => {
  if (!book.work || !hasDb()) return [] as { id: string; slug: string; title: string; language: string; cover_url: string | null }[];
  try { return (await sql`select id, slug, title, language, cover_url from books where work = ${book.work} and status = 'published' order by language = 'en' desc, title`) as any[]; } catch { return []; }
});
export type TocItem = { id: string; title: string; href: string; num: string; depth: number; part: boolean; parent: string | null };
export function tocOf(slug: string, nodes: Node[], flat: Node[]): TocItem[] {
  const num = numbering(nodes); const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const depth = (n: Node) => { let d = 0, c = n; while (c.parent_id && by[c.parent_id]) { d++; c = by[c.parent_id]; } return d; };
  return flat.flatMap((n) => { const href = hrefOf(slug, nodes, n); const d = depth(n); const hs = Array.isArray((n as any).heads) ? ((n as any).heads as { id: string; text: string }[]) : [];
    return [{ id: n.id, title: n.title, href, num: num[n.id], depth: d, part: n.kind === "part" || isLabel(nodes, n), parent: n.parent_id }, ...hs.map((h) => ({ id: `${n.id}#${h.id}`, title: h.text, href: `${href.split("#")[0]}#${h.id}`, num: "", depth: d + 1, part: false, parent: n.id }))]; });
}
