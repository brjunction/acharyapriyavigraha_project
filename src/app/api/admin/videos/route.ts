import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { fold } from "@/lib/content/text";
import { VIDEO, insertRow, rememberTopics } from "@/lib/content/generic";
import { freshSite } from "@/lib/fresh";

export async function GET(req: Request) {
  const g = await guard("viewer"); if ("res" in g) return g.res;
  const u = new URL(req.url).searchParams; const p = (k: string) => u.get(k) || null; const page = Math.max(1, Number(p("page")) || 1);
  const q = p("q") ? `%${fold(p("q"))}%` : null;
  // status=off: everything not on the website, whether hidden by hand or put away in bulk
  const off = p("status") === "off"; const status = off ? null : p("status"); const sec = p("section");
  if (p("ids")) { // the ids of everything that matches, to tick them all at once
    const all = await sql`select id from videos v where (${p("kind")}::text is null or kind = ${p("kind")}) and (${q}::text is null or search like ${q}) and (${p("year")}::text is null or extract(year from date)::text = ${p("year")}) and (${status}::text is null or status = ${status}) and (not ${off}::boolean or status <> 'published') and (${sec}::text is null or exists (select 1 from video_section_items i where i.section_id::text = ${sec} and i.youtube_id = v.youtube_id and not i.removed)) limit 5000`;
    return json({ ids: all.map((x) => x.id) });
  }
  const [rows, kinds, years, off_n] = await Promise.all([
    sql`select id, slug, kind, title, date, youtube_id, place, series, topics, duration_sec, channel, status, count(*) over() as total from videos v
    where (${p("kind")}::text is null or kind = ${p("kind")}) and (${q}::text is null or search like ${q}) and (${p("year")}::text is null or extract(year from date)::text = ${p("year")}) and (${status}::text is null or status = ${status}) and (not ${off}::boolean or status <> 'published') and (${sec}::text is null or exists (select 1 from video_section_items i where i.section_id::text = ${sec} and i.youtube_id = v.youtube_id and not i.removed))
    order by date desc nulls last, created_at desc, id limit 60 offset ${(page - 1) * 60}`,
    sql`select kind, count(*)::int as n from videos group by 1`,
    sql`select extract(year from date)::int as year, count(*)::int as n from videos where date is not null group by 1 order by 1 desc`,
    sql`select count(*)::int as n from videos where status <> 'published'`]);
  return json({ rows: rows.map(({ total, ...r }) => r), total: Number(rows[0]?.total || 0), kinds, years, hidden: off_n[0]?.n || 0 });
}
export async function POST(req: Request) {
  const g = await guard("contributor"); if ("res" in g) return g.res;
  const b = await req.json(); if (!String(b.title || "").trim()) return fail("Give the video a title.");
  if (g.user.role === "contributor") b.status = "draft";
  const r = await insertRow(VIDEO, b); await rememberTopics(b.topics); freshSite(); return json(r);
}
