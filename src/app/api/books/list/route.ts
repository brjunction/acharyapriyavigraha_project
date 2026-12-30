import { NextResponse } from "next/server";
import { sql, hasDb } from "@/lib/db";
import { LIFE_BOOK, codeBook } from "@/lib/content/life-book";

export const revalidate = 300;
/** Every published book, for the reader's "Books" list: title, cover, shelf, language, library. */
export async function GET() {
  const own = { slug: LIFE_BOOK.slug, title: LIFE_BOOK.title, cover: LIFE_BOOK.cover_url, first: codeBook(LIFE_BOOK.slug)!.nodes[0].slug, shelf: "Books", language: LIFE_BOOK.language, library: "main" };
  if (!hasDb()) return NextResponse.json([own]);
  try { const xs = (await sql`select b.slug, b.title, b.cover_url as cover, (select n.slug from book_nodes n where n.book_id = b.id and n.parent_id is null and n.status = 'published' order by n.position limit 1) as first, coalesce(b.category, case when b.library = 'gaudiya' then coalesce(b.author, 'Gauḍīya library') else 'Books' end) as shelf, b.language, b.library from books b where b.status = 'published' order by b.library, b.category nulls last, b.position, b.title`) as any[]; return NextResponse.json(xs.some((x) => x.slug === own.slug) ? xs : [{ ...own, shelf: xs.find((x) => x.library === "main")?.shelf || own.shelf }, ...xs]); }
  catch { return NextResponse.json([own]); }
}
