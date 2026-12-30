/* What the home page shows of the books, subjects, memories and albums. Each part answers with less, never with an error. */
import { sql, hasDb } from "@/lib/db";
import { langName, langNative } from "./book-langs";
import { LIFE_BOOK, codeBook } from "./life-book";
import type { Topic } from "./topics";
import { bare, fold, isPerson, roomOf, type Entry } from "./tribute-shared";
import type { ShelfBook } from "@/components/home/parts/books";
import type { Subject } from "@/components/home/parts/subjects";
import type { Memory, Offering, Praiser, Told } from "@/components/home/parts/tributes";

const HIS_NAME = "Śrī Śrīmad Gour Govinda Swāmī Gurudeva";
/** Leaves before the book itself begins: they are not named on the sheet beside the cover. */
const FRONT_LEAF = /^(opening|title page|contents|information|dedication|cover|copyright|introduction|preface|invocation|a note on .*|samarpaṇ|समर्पण|मङ्गलाचरण|प्रस्तावना|कृतज्ञता ज्ञापन|नेपाली संस्करण)$/i;
type Row = { slug: string; title: string; author: string | null; cover_url: string | null; language: string; chapters: number; first: string | null; inside: { title: string }[] | null };
export function toShelf(rows: Row[]): ShelfBook[] {
  const all = [...rows];
  if (!all.some((b) => b.slug === LIFE_BOOK.slug)) { const n = codeBook(LIFE_BOOK.slug)!.nodes; all.unshift({ slug: LIFE_BOOK.slug, title: LIFE_BOOK.title, author: LIFE_BOOK.author, cover_url: LIFE_BOOK.cover_url, language: LIFE_BOOK.language, chapters: n.length, first: n[0].slug, inside: n.slice(0, 12) }); }
  return all.slice(0, 9).map((b) => {
    const names = (b.inside || []).map((x) => x.title.trim()).filter((t) => t && !FRONT_LEAF.test(t) && !/^(appendix|tourist information)/i.test(t) && !/^gopal jiu\s*[-–—]/i.test(t) && t !== b.title);
    return { slug: b.slug, title: b.title.replace(new RegExp(`\\s*[-–—]\\s*(${langName(b.language)}|${langNative(b.language)})\\s*$`, "i"), "").trim(), lang: langName(b.language) || null, author: /gou?r govinda/i.test(b.author || "") ? HIS_NAME : b.author, cover: b.cover_url, href: b.first ? `/books/${b.slug}/${b.first}` : `/books/${b.slug}`, chapters: b.chapters, inside: names.slice(0, 5) };
  });
}
export async function shelfBooks(): Promise<ShelfBook[]> {
  if (!hasDb()) return toShelf([]);
  try {
    return toShelf((await sql`select b.slug, b.title, b.author, b.cover_url, b.language,
      (select count(*)::int from book_nodes n where n.book_id = b.id and n.status = 'published' and n.blocks <> '[]'::jsonb) as chapters,
      (select n.slug from book_nodes n where n.book_id = b.id and n.parent_id is null and n.status = 'published' order by n.position limit 1) as first,
      (with recursive t as (select n.id, n.title, n.blocks <> '[]'::jsonb as has, array[n.position] as at from book_nodes n where n.book_id = b.id and n.parent_id is null and n.status = 'published'
        union all select n.id, n.title, n.blocks <> '[]'::jsonb, t.at || n.position from book_nodes n join t on n.parent_id = t.id where n.status = 'published')
        select json_agg(json_build_object('title', x.title) order by x.at) from (select title, at from t where has order by at limit 14) x) as inside
      from books b where b.status = 'published' and b.library = 'main' order by b.position, b.title limit 9`) as Row[]);
  } catch { return toShelf([]); }
}

type QuoteRow = { t: string; text: string; slug: string; source: string | null };
export const toSubjects = (all: Topic[], quotes: QuoteRow[]): Subject[] => { const q = new Map(quotes.map((x) => [x.t, x])); return all.map((t) => ({ name: t.name, slug: t.slug, parent: t.parent, about: t.description, n: t.deep > 0 && Object.values(t.under).some(Boolean) ? t.under : t.counts, quote: q.get(t.name) || null })); };
/** One short quote on each subject, whole as it stands in the archive. */
export async function subjectQuotes(): Promise<QuoteRow[]> {
  if (!hasDb()) return [];
  try { return (await sql`select distinct on (t) t, text, slug, source from (select unnest(topics) t, text, slug, source from excerpts where kind = 'quote' and status = 'published' and slug not like 'sample-%' and length(text) between 45 and 150) x order by t, length(text) desc, slug`) as QuoteRow[]; } catch { return []; }
}

const HONOUR = /^(HH|HG|Swami BV|Sripad|Dr\.)/;
export function toTributes(entries: Entry[]): { memories: Memory[]; today: Praiser[]; praisers: number; told: Told[]; offerings: Offering[] } {
  const memories = entries.filter((e) => e.room === "memories" && e.text && e.by && e.text.length < 300).slice(0, 5)
    .map((e) => ({ text: e.text!.trim(), by: e.by!, role: [e.role, e.place].filter(Boolean).join(", "), href: e.href }))
    .sort((a, b) => Number(/^(But|And)\b/.test(a.text)) - Number(/^(But|And)\b/.test(b.text))); // one that begins in the middle of a talk is not the first to be read
  const seen = new Set<string>();
  const praisers = entries.filter((e) => e.room === "glorifications" && isPerson(e.by) && HONOUR.test(e.by)).filter((e) => { const k = fold(e.by!).replace(/ch/g, "c"); return !seen.has(k) && seen.add(k); }).map((e) => e.by!)
    .sort((a, b) => bare(a).localeCompare(bare(b))).map((name) => ({ name, href: `${roomOf("glorifications").href}?by=${encodeURIComponent(name)}` }));
  // twelve names a day, so that in turn everyone is named on the home page
  const from = praisers.length > 12 ? (Math.floor(Date.now() / 864e5) * 12) % praisers.length : 0;
  const told = entries.filter((e) => e.room === "pastimes" && e.kind === "account" && e.href !== "/books/the-life-of-srila-gurudeva").slice(0, 4).map((e) => ({ title: e.title, text: e.text, href: e.href }));
  const given = new Set<string>(), offerings = entries.filter((e) => e.room === "vyasa-puja" && e.kind === "offering" && isPerson(e.by) && e.year && !given.has(e.by) && given.add(e.by)).slice(0, 4).map((e) => ({ by: e.by!, year: String(e.year), href: e.href }));
  return { memories, told, offerings, today: [...praisers, ...praisers].slice(from, from + Math.min(12, praisers.length)), praisers: praisers.length };
}

export async function galleryCount(): Promise<{ photos: number; albums: number }> {
  if (!hasDb()) return { photos: 0, albums: 0 };
  try { const r = (await sql`select count(*)::int as albums, coalesce(sum(jsonb_array_length(images)), 0)::int as photos from archive_items where collection = 'gallery' and status = 'published'`)[0] as any; return { photos: r.photos, albums: r.albums }; } catch { return { photos: 0, albums: 0 }; }
}
