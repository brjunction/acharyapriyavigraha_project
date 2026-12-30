import { Suspense } from "react";
import { sql, hasDb } from "@/lib/db";
import { BookLibrary, type LibBook, type Shelf } from "@/components/books/library";
import { LIFE_BOOK, LIFE_WORDS, codeBook } from "@/lib/content/life-book";

/** The public library of books. */
export async function BooksShelf() {
  let books: LibBook[] = []; let shelves: Shelf[] = [];
  if (hasDb()) try { books = (await sql`select b.slug, b.title, b.subtitle, b.author, b.category, b.cover_url, b.language, b.description, b.work, b.settings->>'size' as size, b.publisher, (select count(*)::int from book_nodes n where n.book_id = b.id and n.status = 'published' and n.blocks <> '[]'::jsonb) as chapters, (select coalesce(sum(length(n.search)), 0)::int / 6 from book_nodes n where n.book_id = b.id and n.status = 'published') as words, (select n.slug from book_nodes n where n.book_id = b.id and n.parent_id is null and n.status = 'published' order by n.position limit 1) as first, (with recursive t as (select n.id, n.title, n.blocks <> '[]'::jsonb as has, array[n.position] as at, array[n.slug] as way from book_nodes n where n.book_id = b.id and n.parent_id is null and n.status = 'published'
      union all select n.id, n.title, n.blocks <> '[]'::jsonb, t.at || n.position, t.way || n.slug from book_nodes n join t on n.parent_id = t.id where n.status = 'published') select json_agg(json_build_object('id', x.id, 'title', x.title, 'way', x.way) order by x.at) from (select * from t where has order by at limit 7) x) as inside from books b where b.status = 'published' and b.library = 'main' order by b.category nulls last, b.position, b.title`) as LibBook[]; } catch {}
  if (hasDb()) try { shelves = ((await sql`select name, extra from vocab where kind = 'shelf' order by (extra->>'position')::int nulls last, name`) as any[]).map((r) => ({ name: r.name, color: r.extra?.color || null, description: r.extra?.description || null, size: r.extra?.size || null })); } catch {}
  // the life of Śrīla Gurudeva is kept in the code and stands first; a Studio book with the same address takes its place
  if (!books.some((b) => b.slug === LIFE_BOOK.slug)) { const n = codeBook(LIFE_BOOK.slug)!.nodes; books.unshift({ slug: LIFE_BOOK.slug, title: LIFE_BOOK.title, subtitle: LIFE_BOOK.subtitle, author: LIFE_BOOK.author, category: books[0]?.category ?? null, cover_url: LIFE_BOOK.cover_url, language: LIFE_BOOK.language, description: LIFE_BOOK.description, chapters: n.length, publisher: LIFE_BOOK.publisher, words: LIFE_WORDS, first: n[0].slug, inside: n.slice(0, 7).map((x) => ({ id: x.id, title: x.title, way: [x.slug] })) }); }
  // a different book lies open each day
  const read = books.filter((b) => b.words && b.cover_url); const today = read.length ? read[Math.floor(Date.now() / 864e5) % read.length].slug : undefined;
  return <Suspense><BookLibrary today={today} books={books} shelves={shelves} /></Suspense>;
}
