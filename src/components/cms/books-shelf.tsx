import { Suspense } from "react";
import { sql, hasDb } from "@/lib/db";
import { BookLibrary, type LibBook, type Shelf } from "@/components/books/library";
import { CARITA } from "@/lib/content/ananda-articles";

/** The public library of books. Returns null when no book is published yet. */
export async function BooksShelf() {
  if (!hasDb()) return null;
  let books: LibBook[] = []; let shelves: Shelf[] = [];
  try { books = (await sql`select b.slug, b.title, b.subtitle, b.author, b.category, b.cover_url, b.language, b.description, b.work, b.settings->>'size' as size, b.publisher, (select count(*)::int from book_nodes n where n.book_id = b.id and n.status = 'published' and n.blocks <> '[]'::jsonb) as chapters, (select coalesce(sum(length(n.search)), 0)::int / 6 from book_nodes n where n.book_id = b.id and n.status = 'published') as words, (with recursive t as (select n.id, n.title, n.blocks <> '[]'::jsonb as has, array[n.position] as at from book_nodes n where n.book_id = b.id and n.parent_id is null and n.status = 'published'
      union all select n.id, n.title, n.blocks <> '[]'::jsonb, t.at || n.position from book_nodes n join t on n.parent_id = t.id where n.status = 'published') select json_agg(json_build_object('id', x.id, 'title', x.title) order by x.at) from (select * from t where has order by at limit 7) x) as inside from books b where b.status = 'published' and b.library = 'main' order by b.category nulls last, b.position, b.title`) as LibBook[]; } catch {}
  try { shelves = ((await sql`select name, extra from vocab where kind = 'shelf' order by (extra->>'position')::int nulls last, name`) as any[]).map((r) => ({ name: r.name, color: r.extra?.color || null, description: r.extra?.description || null, size: r.extra?.size || null })); } catch {}
  if (!books.length) return null;
  // announced, not yet printed; a book of the Studio with the same address takes its place
  if (!books.some((b) => b.slug === CARITA.slug)) books.push({ slug: CARITA.slug, title: CARITA.title, subtitle: CARITA.subtitle, author: CARITA.author, category: books.find((b) => /gopal jiu/i.test(b.title))?.category ?? null, cover_url: null, language: "en", description: CARITA.description, chapters: 0, publisher: null, words: 0 });
  // a different book lies open each day
  const read = books.filter((b) => b.words && b.cover_url); const today = read.length ? read[Math.floor(Date.now() / 864e5) % read.length].slug : undefined;
  return <Suspense><BookLibrary today={today} books={books} shelves={shelves} /></Suspense>;
}
