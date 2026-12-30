import { cache } from "react";
import { sql, hasDb } from "@/lib/db";
import { slugify } from "./text";
import { AS_ARTICLES, AS_AUTHOR } from "./ananda-articles";
import { toMade, type MadeFrom } from "./article-origin";

export type Author = { name: string; slug: string; photo: string | null; role: string | null; bio: string | null; n: number };
/** A lecture or book an article is made from, with its address on this website if it has one. */
export type ASource = { kind: "lecture" | "book"; key: string; title: string; href: string | null; place: string | null; node: string | null; cover: string | null; note: string | null };
export type ACard = { slug: string; title: string; subtitle: string | null; author: string | null; series: string | null; series_part: number | null; section: string | null; date: string | null; summary: string | null; cover: string | null; topics: string[] | null; minutes: number; mag: string | null; mag_slug: string | null; issue: string | null; issue_slug: string | null; origin: string; made: MadeFrom | null; compiler: string | null; from: ASource[]; added: string | null };

const q = async <T,>(p: Promise<any[]>) => { try { return (await p) as T[]; } catch { return [] as T[]; } };

/** Articles kept in the code (ananda-articles.ts and life-articles.ts), except those the Studio has an article of its own for, published or not. */
export const readyArticles = cache(async () => {
  if (!hasDb()) return AS_ARTICLES;
  const mine = new Set((await q<{ slug: string }>(sql`select slug from articles where slug = any(${AS_ARTICLES.map((a) => a.slug)})`)).map((r) => r.slug));
  return AS_ARTICLES.filter((a) => !mine.has(a.slug));
});
const card = ({ body: _b, source: _s, source_url: _u, source_label: _l, day: _d, ...a }: (typeof AS_ARTICLES)[number]): ACard => a;
/** The lectures and books named by articles, as they are called now. Hidden ones are named without a link. */
async function sourcesOf(list: any[]): Promise<Map<any, ASource[]>> {
  const made = list.map((a) => [a, toMade(a.made).sources] as const); const ids = (k: string) => [...new Set(made.flatMap(([, s]) => s.filter((x) => x.kind === k && x.id).map((x) => x.id!)))];
  const L = ids("lecture"), B = ids("book");
  const [au, bo] = await Promise.all([
    L.length ? q<any>(sql`select id, slug, code, title, place, to_char(date, 'YYYY-MM-DD') as day from audios where status = 'published' and id = any(${L}::uuid[])`) : [],
    B.length ? q<any>(sql`select id, slug, title, author, cover_url from books where status = 'published' and id = any(${B}::uuid[])`) : [],
  ]);
  const am = new Map(au.map((x) => [x.id, x])), bm = new Map(bo.map((x) => [x.id, x]));
  return new Map(made.map(([a, s]) => [a, s.map((x): ASource => {
    if (x.kind === "book") { const b = x.id ? bm.get(x.id) : null; const slug = b?.slug || (x.id ? null : x.slug); return { kind: "book", key: slug || x.title, title: b?.title?.trim() || x.title, href: slug ? `/books/${slug}` : null, place: x.place || null, node: x.node || null, cover: b?.cover_url || null, note: b?.author || null }; }
    const r = x.id ? am.get(x.id) : null; const day = r?.day ? new Date(r.day).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null;
    return { kind: "lecture", key: r?.slug || x.title, title: r?.title || x.title, href: r ? (r.code ? `/audios/${r.code}` : `/teachings/audio/${r.slug}`) : null, place: x.place || null, node: null, cover: null, note: [r?.place, day].filter(Boolean).join(", ") || null };
  })]));
}
/** Every published article, with its magazine issue if it has one. Filtering happens in the browser. */
export const allArticles = cache(async () => {
  const ready = (await readyArticles()).map(card); if (!hasDb()) return ready;
  const rows = await q<any>(sql`select a.slug, a.origin, to_jsonb(a) -> 'made' as made, to_char(a.created_at, 'YYYY-MM-DD') as added, a.title, a.subtitle, a.author, a.series, a.series_part, a.section, to_char(a.date, 'YYYY-MM-DD') as date, a.summary, a.cover, a.topics,
    greatest(1, round(length(coalesce(a.search, '')) / 1100.0))::int as minutes, m.title as mag, m.slug as mag_slug, coalesce(i.title, i.number) as issue, i.slug as issue_slug
    from articles a left join magazine_issues i on i.id = a.issue_id left join magazines m on m.id = i.magazine_id
    where a.status = 'published' order by a.created_at desc, a.title limit 10000`);
  const src = await sourcesOf(rows);
  return [...rows.map((r): ACard => { const m = toMade(r.made); return { ...r, made: m.from, compiler: m.compiler, from: src.get(r) || [] }; }), ...ready];
});
/** Authors: everyone who has written an article, with the photo and line about them set in the Studio. */
export const allAuthors = cache(async () => {
  const n = (await readyArticles()).length; if (!hasDb()) return [{ ...AS_AUTHOR, n }] as Author[];
  const [meta, counts] = await Promise.all([q<any>(sql`select name, extra from vocab where kind = 'author'`), q<any>(sql`select author as name, count(*)::int n from articles where status = 'published' and author is not null group by 1`)]);
  if (n) { const c = counts.find((x) => x.name === AS_AUTHOR.name); if (c) c.n += n; else counts.push({ name: AS_AUTHOR.name, n }); }
  const names = new Set([...meta.map((m) => m.name), ...counts.map((c) => c.name)]);
  return [...names].map((name) => { const m = meta.find((x) => x.name === name)?.extra || {}; return { name, slug: slugify(name), photo: m.photo || null, role: m.role || (name === AS_AUTHOR.name ? AS_AUTHOR.role : null), bio: m.bio || null, n: counts.find((c) => c.name === name)?.n || 0, pos: m.position ?? 999 }; })
    .filter((a) => a.n > 0).sort((a, b) => a.pos - b.pos || b.n - a.n).map(({ pos: _p, ...a }) => a as Author);
});
export async function getArticle(slug: string) {
  const ready = (await readyArticles()).find((a) => a.slug === slug); if (ready) return ready as any; if (!hasDb()) return null;
  try { const a = ((await sql`select a.*, to_char(a.date, 'YYYY-MM-DD') as day, greatest(1, round(length(coalesce(a.search, '')) / 1100.0))::int as minutes, m.title as mag, m.slug as mag_slug, m.cover as mag_cover, coalesce(i.title, i.number) as issue, i.slug as issue_slug, i.cover as issue_cover from articles a left join magazine_issues i on i.id = a.issue_id left join magazines m on m.id = i.magazine_id where a.slug = ${slug} and a.status = 'published'`)[0] as any) || null; if (!a) return null; const m = toMade(a.made); return { ...a, made: m.from, compiler: m.compiler, from: (await sourcesOf([a])).get(a) || [] }; } catch { return null; }
}
export async function related(a: any) {
  const ready = (await readyArticles()).filter((x) => a.series && x.series === a.series).map(({ slug, title, series_part }) => ({ slug, title, series_part }));
  if (!hasDb()) return { series: ready as any[], byAuthor: [] as any[], inIssue: [] as any[] };
  const [series, byAuthor, inIssue] = await Promise.all([
    a.series ? q<any>(sql`select slug, title, series_part from articles where status = 'published' and series = ${a.series} order by series_part nulls last, date, title`) : [],
    a.author ? q<any>(sql`select slug, title, to_char(date, 'YYYY-MM-DD') date from articles where status = 'published' and author = ${a.author} and slug <> ${a.slug} and (series is distinct from ${a.series ?? null}) order by date desc nulls last limit 5`) : [],
    a.issue_id ? q<any>(sql`select slug, title, author from articles where status = 'published' and issue_id = ${a.issue_id} order by issue_position nulls last, title`) : [],
  ]);
  return { series: [...series, ...ready].sort((x, y) => (x.series_part ?? 999) - (y.series_part ?? 999)), byAuthor, inIssue };
}

export type Mag = { id: string; slug: string; title: string; publisher: string | null; description: string | null; cover: string | null; url: string | null; subscribe_url: string | null; subscribe_email: string | null; n_issues: number; first: number | null; last: number | null; latest: { slug: string; label: string; cover: string | null; pdf: boolean; pdf_url: string | null; pages?: any; date: string | null }[] };
export const listMagazines = cache(async () => {
  if (!hasDb()) return [] as Mag[];
  const mags = await q<any>(sql`select m.id, coalesce(m.slug, m.id::text) slug, m.title, m.publisher, m.description, m.cover, m.url, m.subscribe_url, m.subscribe_email, (select count(*)::int from magazine_issues i where i.magazine_id = m.id and i.status = 'published') n_issues, (select min(year) from magazine_issues i where i.magazine_id = m.id and i.status = 'published') "first", (select max(year) from magazine_issues i where i.magazine_id = m.id and i.status = 'published') "last" from magazines m where m.status = 'published' order by m.position, m.title`);
  const latest = await q<any>(sql`select magazine_id, slug, case when number is not null and title is not null then number || ' · ' || title else coalesce(title, number) end label, cover, pdf_url is not null as pdf, pdf_url, to_jsonb(x) -> 'pages' as pages, to_char(date, 'YYYY-MM-DD') date from (select *, row_number() over (partition by magazine_id order by date desc nulls last, position desc) r from magazine_issues where status = 'published') x where r <= 6`);
  return mags.map((m) => ({ ...m, latest: latest.filter((l) => l.magazine_id === m.id) })) as Mag[];
});
export const getMagazine = cache(async (slug: string) => {
  if (!hasDb()) return null;
  const m = (await q<any>(sql`select * from magazines where (slug = ${slug} or id::text = ${slug}) and status = 'published'`))[0]; if (!m) return null;
  const issues = await q<any>(sql`select i.id, i.slug, i.number, i.title, to_char(i.date, 'YYYY-MM-DD') date, i.year, i.cover, i.pdf_url, i.url, i.description, i.toc, to_jsonb(i) -> 'pages' as pages, (select count(*)::int from articles a where a.issue_id = i.id and a.status = 'published') n from magazine_issues i where i.magazine_id = ${m.id} and i.status = 'published' order by i.date desc nulls last, i.position desc`);
  return { magazine: { ...m, slug: m.slug || m.id }, issues };
});
export async function getIssue(mag: string, issue: string) {
  const r = await getMagazine(mag); if (!r) return null;
  const k = r.issues.findIndex((i: any) => i.slug === issue); if (k < 0) return null; const i = r.issues[k];
  const articles = await q<any>(sql`select slug, title, subtitle, author, summary, section, greatest(1, round(length(coalesce(search, '')) / 1100.0))::int as minutes from articles where issue_id = ${i.id} and status = 'published' order by issue_position nulls last, title`);
  return { ...r, issue: i, articles, newer: r.issues[k - 1] || null, older: r.issues[k + 1] || null };
}

/** Every published magazine with its issues — the library shown inside the PDF reader, to move from issue to issue. */
export type ShelfIssue = { slug: string; label: string; cover: string | null; date: string | null };
export type Shelf = { slug: string; title: string; subscribe?: string | null; email?: string | null; issues: ShelfIssue[] }[];
export const readerShelf = cache(async (): Promise<Shelf> => {
  if (!hasDb()) return [];
  const rows = await q<any>(sql`select m.slug mslug, m.id mid, m.title mtitle, m.subscribe_url msub, m.subscribe_email mmail, i.slug, case when i.number is not null and i.title is not null then i.number || ' · ' || i.title else coalesce(i.title, i.number, 'Issue') end label, i.cover, to_char(i.date, 'YYYY-MM-DD') date
    from magazine_issues i join magazines m on m.id = i.magazine_id where i.status = 'published' and m.status = 'published' order by m.position nulls last, m.title, i.date desc nulls last, i.position desc`);
  const out: Shelf = []; for (const r of rows) { const s = r.mslug || r.mid; let g = out.find((x) => x.slug === s); if (!g) out.push((g = { slug: s, title: r.mtitle, subscribe: r.msub, email: r.mmail, issues: [] })); g.issues.push({ slug: r.slug, label: r.label, cover: r.cover, date: r.date }); }
  return out;
});
