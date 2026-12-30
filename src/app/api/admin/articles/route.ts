import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { fold } from "@/lib/content/text";
import { revalidatePath } from "next/cache";
import { cleanArticle, articleSearch, articleSlug, hasMade, JSON_COLS, NO_SOURCE } from "@/lib/content/articles";
import { readyArticles } from "@/lib/content/articles-public";
import { isOrigin, lacksSource } from "@/lib/content/article-origin";

/** What is still missing in an article; the names are fixed here and never come from the request. */
const NEED: Record<string, string> = { source: "origin = 'gurudeva' and coalesce(jsonb_array_length(to_jsonb(articles) -> 'made' -> 'sources'), 0) = 0 and source is null", summary: "summary is null", section: "section is null", text: "jsonb_array_length(body) = 0" };

/** ?q=&author=&series=&section=&origin=&made=&need=&status=&sort=&page=&per= — one page of the list, with the numbers for every filter. */
export async function GET(req: Request) {
  const g = await guard("viewer"); if ("res" in g) return g.res;
  const u = new URL(req.url).searchParams; const p = (k: string) => u.get(k) || null; const page = Math.max(1, Math.floor(Number(p("page")) || 1)), PER = Math.min(1000, Math.max(1, Math.floor(Number(p("per")) || 1000)));
  const conds: string[] = [], vals: unknown[] = []; const add = (c: string, v: unknown) => { vals.push(v); conds.push(c.replace("?", `$${vals.length}`)); };
  for (const w of fold(p("q") || "").split(" ").filter(Boolean).slice(0, 8)) add("search like ?", `%${w}%`);
  for (const k of ["author", "series", "section", "origin", "status"]) if (p(k)) add(`${k} = ?`, p(k));
  if (p("made")) add("to_jsonb(articles) -> 'made' ->> 'from' = ?", p("made"));
  const need = p("need"); if (need && Object.hasOwn(NEED, need)) conds.push(`(${NEED[need]})`);
  const where = conds.length ? `where ${conds.join(" and ")}` : "";
  const order = p("sort") === "title" ? "title" : p("sort") === "series" ? "series nulls last, series_part nulls last, title" : p("sort") === "updated" ? "updated_at desc" : "created_at desc, title";
  const facet = (c: "author" | "series" | "section" | "origin") => sql.query(`select ${c} as name, count(*)::int as n from articles where ${c} is not null group by 1 order by 1`) as Promise<any[]>;
  const [rows, authors, series, sections, origins, made, needs, column, ready] = await Promise.all([
    sql.query(`select id, slug, title, subtitle, author, series, series_part, section, origin, to_jsonb(articles) -> 'made' as made, source, date, status, cover, updated_at, jsonb_array_length(body) as blocks, count(*) over()::int as total from articles ${where} order by ${order} limit ${PER} offset ${(page - 1) * PER}`, vals) as Promise<any[]>,
    facet("author"), facet("series"), facet("section"), facet("origin"),
    sql.query("select to_jsonb(articles) -> 'made' ->> 'from' as name, count(*)::int as n from articles where to_jsonb(articles) -> 'made' ->> 'from' is not null group by 1") as Promise<any[]>,
    sql.query(`select ${Object.entries(NEED).map(([k, c]) => `count(*) filter (where ${c})::int as "${k}"`).join(", ")}, count(*)::int as "all", count(*) filter (where status <> 'published')::int as hidden from articles`) as Promise<any[]>,
    hasMade(), readyArticles(),
  ]);
  return json({ rows: rows.map(({ total: _t, ...r }) => r), total: rows[0]?.total || 0, per: PER, authors, series, sections, origins, made, needs: needs[0], column, ready: ready.map(({ slug, title, series, section, cover, origin }) => ({ slug, title, series, section, cover, origin })) });
}
export async function POST(req: Request) {
  const g = await guard("contributor"); if ("res" in g) return g.res;
  const b = await req.json(); const a = cleanArticle(b); if (!a.title) return fail("Give the article a title.");
  if (g.user.role === "contributor") a.status = "draft";
  if ((a.status ?? "published") === "published" && lacksSource({ ...a, made: b.made })) return fail(NO_SOURCE);
  if ("made" in a && !(await hasMade())) delete a.made;
  // an article that came ready with the website keeps its address when it is first changed here
  const ready = b.slug ? (await readyArticles()).find((x) => x.slug === b.slug) : null;
  const cols = Object.keys(a);
  const r = await sql.query(`insert into articles (slug, search, ${cols.join(", ")}) values ($1, $2, ${cols.map((k, i) => (JSON_COLS.has(k) ? `$${i + 3}::jsonb` : `$${i + 3}`)).join(", ")}) returning id, slug`, [ready ? ready.slug : await articleSlug(a.title), articleSearch(a), ...cols.map((k) => a[k])]);
  revalidatePath("/teachings/articles"); revalidatePath(`/teachings/articles/${r[0].slug}`); return json(r[0]);
}
/** The same change for many articles at once: { ids, set: { origin?, section?, series?, author? } } */
export async function PATCH(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res;
  const b = await req.json().catch(() => ({})); const ids = Array.isArray(b.ids) ? b.ids.filter((x: unknown) => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 1000) : [];
  const set = Object.entries((b.set || {}) as Record<string, unknown>).filter(([k]) => ["origin", "section", "series", "author"].includes(k)); if (!ids.length || set.length !== 1) return fail("Tick the articles first.");
  const [k, raw] = set[0]; const v = String(raw || "").trim() || null; if (k === "origin" && !isOrigin(v)) return fail("Choose whose words they are.");
  // the text that is searched holds the author, series and section too, so it is written again for each article
  const rows = await sql`select * from articles where id = any(${ids}::uuid[])`;
  if (k === "origin" && rows.some((r: any) => r.status === "published" && lacksSource({ ...r, origin: v }))) return fail("Some of these are live and name no lecture or book. Add the source, or hide them, before marking them as his own words.");
  await sql.transaction(rows.map((r: any) => sql.query(`update articles set ${k} = $1, search = $2, updated_at = now() where id = $3`, [v, articleSearch({ ...r, [k]: v }), r.id])));
  revalidatePath("/teachings/articles", "layout"); return json({ ok: true, n: rows.length });
}
