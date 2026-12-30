/* Topics (the Tattva tree): names kept in vocab (kind 'topic') with { parent, description, aliases } in extra.
   Quotes, lectures, videos and articles are linked to topics by name in their `topics` lists. */
import { unstable_cache } from "next/cache";
import { sql, hasDb } from "@/lib/db";
import { slugify } from "./text";

export type Topic = { name: string; slug: string; parent: string | null; description: string | null; aliases: string[]; counts: Counts; total: number; deep: number; under: Counts };
export type Counts = { quotes: number; compilations: number; lectures: number; videos: number; articles: number };
const q = async (p: Promise<any[]>) => { try { return await p; } catch { return []; } };

async function build(): Promise<Topic[]> {
  if (!hasDb()) return [];
  const [v, ex, qu, au, vi, ar] = await Promise.all([
    q(sql`select name, extra from vocab where kind = 'topic' order by name`),
    q(sql`select t, count(*)::int n from (select unnest(topics) t from excerpts where status = 'published' and kind <> 'quote') x group by 1`),
    q(sql`select t, count(*)::int n from (select unnest(topics) t from excerpts where status = 'published' and kind = 'quote') x group by 1`),
    q(sql`select t, count(*)::int n from (select unnest(topics) t from audios where status = 'published') x group by 1`),
    q(sql`select t, count(*)::int n from (select unnest(topics) t from videos where status = 'published') x group by 1`),
    q(sql`select t, count(*)::int n from (select unnest(topics) t from articles where status = 'published') x group by 1`),
  ]);
  const m = (rows: any[]) => Object.fromEntries(rows.map((r) => [r.t, r.n]));
  const E = m(ex), Q = m(qu), A = m(au), V = m(vi), R = m(ar);
  const names = new Set<string>([...v.map((r: any) => r.name), ...Object.keys(Q), ...Object.keys(E), ...Object.keys(A), ...Object.keys(V), ...Object.keys(R)]);
  const out: Topic[] = [...names].filter(Boolean).sort((a, b) => a.localeCompare(b)).map((name) => {
    const x = (v.find((r: any) => r.name === name)?.extra || {}) as any; const counts = { quotes: Q[name] || 0, compilations: E[name] || 0, lectures: A[name] || 0, videos: V[name] || 0, articles: R[name] || 0 };
    return { name, slug: slugify(name), parent: x.parent || null, description: x.description || null, aliases: Array.isArray(x.aliases) ? x.aliases : String(x.aliases || "").split(/[,;]/).map((a: string) => a.trim()).filter(Boolean), counts, total: Object.values(counts).reduce((a, b) => a + b, 0), deep: 0, under: { quotes: 0, compilations: 0, lectures: 0, videos: 0, articles: 0 } };
  });
  const by = new Map(out.map((t) => [t.name, t]));
  out.forEach((t) => { if (t.parent && !by.has(t.parent)) t.parent = null; });
  // each topic with everything under it, every entry counted once
  const has = (await q(sql`with recursive c(root, name) as (
      select name, name from vocab where kind = 'topic' union select c.root, v.name from c join vocab v on v.kind = 'topic' and v.extra->>'parent' = c.name),
    e(kind, id, t) as (
      select case when kind = 'quote' then 'quotes' else 'compilations' end, id::text, unnest(topics) from excerpts where status = 'published'
      union all select 'lectures', id::text, unnest(topics) from audios where status = 'published'
      union all select 'videos', id::text, unnest(topics) from videos where status = 'published'
      union all select 'articles', id::text, unnest(topics) from articles where status = 'published')
    select c.root, e.kind, count(distinct e.id)::int n from c join e on e.t = c.name group by 1, 2`));
  has.forEach((r: any) => { const t = by.get(r.root); if (t) t.under[r.kind as keyof Counts] = r.n; });
  out.forEach((t) => { t.deep = Object.values(t.under).reduce((a, b) => a + b, 0) || t.total; });
  return out;
}
export const topics = unstable_cache(build, ["topics-v3"], { revalidate: 300, tags: ["topics"] });
/** All the names under a topic, at every level. */
export const namesBelow = (all: Topic[], name: string, seen = new Set<string>()): string[] => { if (seen.has(name)) return []; seen.add(name); return all.filter((c) => c.parent === name).flatMap((c) => [c.name, ...namesBelow(all, c.name, seen)]); };
export const childrenOf = (all: Topic[], name: string | null) => all.filter((t) => (t.parent || null) === name);
/** The lectures, videos, articles or other entries on a topic, a page at a time. */
export async function topicLectures(names: string[], per: number, page = 1) {
  return hasDb() ? q(sql`select slug, code, title, kind, type, date, date_note, place, country, scripture, canto, chapter, verse, language, series, topics, duration_sec, audio_url, audio_direct, audio_direct2, transcript_status from audios where status = 'published' and topics && ${names} order by date desc nulls last, slug limit ${per} offset ${(page - 1) * per}`) : [];
}
export async function topicVideos(names: string[], per: number, page = 1) {
  return hasDb() ? q(sql`select slug, title, to_char(date, 'YYYY-MM-DD') as date, youtube_id from videos where status = 'published' and topics && ${names} order by date desc nulls last, slug limit ${per} offset ${(page - 1) * per}`) : [];
}
export async function topicArticles(names: string[], per: number, page = 1) {
  return hasDb() ? q(sql`select slug, title, author, summary, date from articles where status = 'published' and topics && ${names} order by date desc nulls last, slug limit ${per} offset ${(page - 1) * per}`) : [];
}
export async function topicMore(names: string[], per: number, page = 1) {
  return hasDb() ? q(sql`select e.slug, e.kind, e.title, e.text, e.source from excerpts e where e.status = 'published' and e.kind <> 'quote' and e.topics && ${names} order by e.kind, e.position, e.id limit ${per} offset ${(page - 1) * per}`) : [];
}
/** Topics that are often spoken of together with this one. */
export async function topicsBeside(names: string[], limit = 8): Promise<string[]> {
  if (!hasDb() || !names.length) return [];
  return (await q(sql`select t, count(*)::int n from (
      select unnest(topics) t from excerpts where status = 'published' and topics && ${names}
      union all select unnest(topics) from audios where status = 'published' and topics && ${names}
      union all select unnest(topics) from videos where status = 'published' and topics && ${names}) x
    where t <> all(${names}) group by 1 order by 2 desc, 1 limit ${limit}`)).map((r: any) => r.t);
}
