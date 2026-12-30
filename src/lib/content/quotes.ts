/* His words (quotes, instructions, desires, stories…): read a page at a time, with where each can be read or heard.
   Built for very many of them. Demo entries have an address beginning with "sample-" and can be removed all at once. */
import { unstable_cache } from "next/cache";
import { sql, hasDb } from "@/lib/db";
import { SEED_WORDS } from "./his-words";
import { WORD_ROUTES } from "@/components/tattva/quote-text";

export type QuoteItem = { slug: string; text: string; source: string; url: string | null; date: string | null; place: string | null; topics: string[]; audio: string | null; kind?: string; title?: string; ref?: string | null; original?: string | null; verse?: string | null; translation?: string | null; at?: number | null };
export type DayWords = { day: string; quote: QuoteItem | null };

const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
export const wordsOf = (s?: string) => fold(s || "").split(/\s+/).filter(Boolean).slice(0, 6).map((w) => `%${w.replace(/[\\%_]/g, "\\$&")}%`);
/** "/teachings/quotes/…" for quotes kept in the database; the ready ones have no page of their own. */
export const quoteHref = (q: { slug: string; kind?: string }) => { const at = WORD_ROUTES[q.kind || "quote"] || WORD_ROUTES.quote; return q.slug ? `${at}/${q.slug}` : at; };

const map = (r: any): QuoteItem => ({ slug: r.slug, text: r.text, source: r.source || r.lecture || "Śrīla Gurudeva", url: r.url || null, date: r.date || null, place: r.place || null, topics: r.topics || [], audio: r.code ? `/audios/${r.code}` : r.aslug ? `/teachings/audio/${r.aslug}` : null,
  ...(r.kind && r.kind !== "quote" ? { kind: r.kind } : {}), ...(r.title ? { title: r.title } : {}), ...(r.verse_ref ? { ref: r.verse_ref } : {}), ...(r.original ? { original: r.original } : {}), ...(r.transliteration ? { verse: r.transliteration } : {}), ...(r.translation ? { translation: r.translation } : {}), ...(r.at_sec ? { at: r.at_sec } : {}) });

export type QuoteQuery = { kind?: string; book?: string; names?: string[]; q?: string; source?: string; sort?: string; page?: number; per?: number };
/** Quotes on a set of topics (or all of them), a page at a time, with the full count and the sources they come from. */
export async function findQuotes({ kind = "quote", book, names, q, source, sort, page = 1, per = 24 }: QuoteQuery) {
  const none = { rows: [] as QuoteItem[], total: 0, page: 1, pages: 1, sources: [] as { source: string; n: number }[] };
  if (!hasDb() || (names && !names.length)) return none;
  const w = wordsOf(q), all = !names, list = names || [""], src = source || "", bk = book || "", words = w.length ? w : ["%"], at = Math.max(1, Math.floor(page) || 1);
  try {
    const [rows, count, sources] = await Promise.all([
      // to_jsonb: the page also works before the column source_url exists
      sql`select e.slug, e.kind, e.title, e.text, e.source, e.verse_ref, e.original, e.transliteration, e.translation, e.at_sec, to_jsonb(e)->>'source_url' as url, to_char(coalesce(e.date, a.date), 'YYYY-MM-DD') as date, coalesce(a.place, a.country) as place, e.topics, a.title as lecture, a.slug as aslug, a.code
        from excerpts e left join audios a on a.id = e.audio_id and a.status = 'published'
        where e.status = 'published' and e.kind = ${kind} and (${all} or e.topics && ${list}) and (${!src} or e.source = ${src}) and (${!bk} or e.verse_ref like ${`${bk.replace(/[\\%_]/g, "\\$&")}%`}) and (${!w.length} or e.search ilike all(${words}::text[]))
        order by case when ${sort === "new"} then coalesce(e.date, a.date) end desc nulls last, case when ${sort === "old"} then coalesce(e.date, a.date) end asc nulls last, case when ${sort === "short"} then char_length(e.text) end, case when ${sort === "mix"} then md5(e.slug) end, case when ${sort === "title"} then coalesce(nullif(e.title, ''), e.verse_ref) end, case when ${sort === "subject"} then e.topics[1] end nulls last, e.position, e.created_at, e.id limit ${per} offset ${(at - 1) * per}`,
      sql`select count(*)::int n from excerpts e where e.status = 'published' and e.kind = ${kind} and (${all} or e.topics && ${list}) and (${!src} or e.source = ${src}) and (${!bk} or e.verse_ref like ${`${bk.replace(/[\\%_]/g, "\\$&")}%`}) and (${!w.length} or e.search ilike all(${words}::text[]))`,
      sql`select e.source, count(*)::int n from excerpts e where e.status = 'published' and e.kind = ${kind} and e.source is not null and (${all} or e.topics && ${list}) group by 1 order by 2 desc limit 24`,
    ]);
    const total = Number((count as any[])[0]?.n || 0);
    return { rows: (rows as any[]).map(map), total, page: at, pages: Math.max(1, Math.ceil(total / per)), sources: sources as { source: string; n: number }[] };
  } catch { return none; }
}

export async function oneQuote(slug: string, kind = "quote"): Promise<QuoteItem | null> {
  if (!hasDb()) return null;
  const r = ((await sql`select e.slug, e.kind, e.title, e.text, e.source, e.verse_ref, e.original, e.transliteration, e.translation, e.at_sec, to_jsonb(e)->>'source_url' as url, to_char(coalesce(e.date, a.date), 'YYYY-MM-DD') as date, coalesce(a.place, a.country) as place, e.topics, a.title as lecture, a.slug as aslug, a.code
    from excerpts e left join audios a on a.id = e.audio_id and a.status = 'published' where e.slug = ${slug} and e.kind = ${kind} and e.status = 'published'`.catch(() => [])) as any[])[0];
  return r ? map(r) : null;
}

/** How many there are of each kind. */
export const wordCounts = unstable_cache(async (): Promise<Record<string, number>> => {
  if (!hasDb()) return {};
  try { return Object.fromEntries(((await sql`select kind, count(*)::int n from excerpts where status = 'published' group by 1`) as any[]).map((r) => [r.kind, r.n])); } catch { return {}; }
}, ["word-counts-v1"], { revalidate: 300, tags: ["excerpts"] });
/** For one kind: how many on each subject, and (for verses) from which scriptures. */
export const wordFacets = unstable_cache(async (kind: string) => {
  const none = { topics: {} as Record<string, number>, books: [] as { book: string; n: number }[] };
  if (!hasDb()) return none;
  try {
    const [t, b] = await Promise.all([
      sql`select t, count(*)::int n from (select unnest(topics) t from excerpts where status = 'published' and kind = ${kind}) x group by 1`,
      kind === "verse" ? sql`select trim(regexp_replace(verse_ref, '(,.*| [0-9].*)$', '')) as book, count(*)::int n from excerpts where status = 'published' and kind = 'verse' and verse_ref is not null group by 1 order by 2 desc, 1 limit 60` : [],
    ]);
    return { topics: Object.fromEntries((t as any[]).map((r) => [r.t, r.n])) as Record<string, number>, books: b as { book: string; n: number }[] };
  } catch { return none; }
}, ["word-facets-v1"], { revalidate: 300, tags: ["excerpts"] });

/** One quotation for each group of topic names: a fresh one every day, of a comfortable length. */
export async function leadQuotes(groups: { key: string; names: string[] }[], day: string): Promise<Record<string, QuoteItem>> {
  if (!hasDb() || !groups.length) return {};
  try {
    const rows = (await sql`with g as (select key, names from jsonb_to_recordset(${JSON.stringify(groups)}::jsonb) as x(key text, names text[]))
      select g.key, e.* from g cross join lateral (
        select e.slug, e.text, e.source, to_jsonb(e)->>'source_url' as url, to_char(coalesce(e.date, a.date), 'YYYY-MM-DD') as date, coalesce(a.place, a.country) as place, e.topics, a.slug as aslug, a.code
        from excerpts e left join audios a on a.id = e.audio_id and a.status = 'published'
        where e.status = 'published' and e.kind = 'quote' and e.topics && g.names
        order by (char_length(e.text) not between 55 and 230), md5(e.slug || ${day} || g.key) limit 1) e`) as any[];
    return Object.fromEntries(rows.map((r) => [r.key, map(r)]));
  } catch { return {}; }
}

/** The chapters from which the quotes on a topic are taken: where to go on reading. */
export async function chaptersFor(names: string[], limit = 60) {
  if (!hasDb() || !names.length) return [] as { url: string; title: string; book: string; n: number }[];
  try {
    return (await sql`with u as (select to_jsonb(e)->>'source_url' as url, count(*)::int n, min(e.position) p from excerpts e where e.status = 'published' and e.kind = 'quote' and e.topics && ${names} group by 1)
      select u.url, n.title, b.title as book, u.n from u join books b on u.url like '/books/%' and b.slug = split_part(u.url, '/', 3) and b.status = 'published'
      join lateral (select title from book_nodes n where n.book_id = b.id and n.status = 'published' and n.slug = regexp_replace(u.url, '^.*/', '') limit 1) n on true
      order by u.n desc, u.p limit ${limit}`) as { url: string; title: string; book: string; n: number }[];
  } catch { return []; }
}

/* ---------------------------------------------------------------- the words of the day */
const DAY = 864e5;
/** Today in India, where he lived and where the day of this archive begins. */
export const indiaDay = (at = Date.now()) => new Date(at + 5.5 * 36e5).toISOString().slice(0, 10);

const week = unstable_cache(async (today: string): Promise<DayWords[]> => {
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(today) - (6 - i) * DAY).toISOString().slice(0, 10));
  let rows: any[] = [];
  // Each day draws its own order, so new quotes hardly ever change the days already gone by.
  // Words spoken on that very date in another year come first.
  if (hasDb()) try {
    rows = (await sql`select d.day, q.* from unnest(${days}::text[]) as d(day) cross join lateral (
      select e.slug, e.text, e.source, to_jsonb(e)->>'source_url' as url, to_char(coalesce(e.date, a.date), 'YYYY-MM-DD') as date, coalesce(a.place, a.country) as place, e.topics, a.slug as aslug, a.code
      from excerpts e left join audios a on a.id = e.audio_id and a.status = 'published'
      where e.status = 'published' and e.kind = 'quote' and char_length(e.text) between 50 and 235 and coalesce(e.source, a.title) is not null
      order by (e.day_of_year is distinct from extract(doy from d.day::date)::int), (to_char(e.date, 'MM-DD') is distinct from substr(d.day, 6)), md5(e.slug || d.day) limit 8) q`) as any[];
  } catch { /* the ready quotations below */ }
  const used = new Set<string>();
  return days.map((day) => {
    const mine = rows.filter((r) => r.day === day); const r = mine.find((x) => !used.has(x.slug)) || mine[0];
    if (r) { used.add(r.slug); return { day, quote: map(r) }; }
    const s = SEED_WORDS[Math.floor(Date.parse(day) / DAY) % SEED_WORDS.length];
    return { day, quote: { slug: "", text: s.text, source: s.source, url: s.href, date: null, place: s.note, topics: [], audio: null } };
  });
}, ["words-of-the-day-v1"], { revalidate: 3600, tags: ["excerpts"] });
/** The words for today and for the six days before it, oldest first. */
export const wordsOfTheWeek = () => week(indiaDay());
