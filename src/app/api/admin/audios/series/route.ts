/* Series and cassettes. GET ?kind=songs|lectures → each series with how many are live, hidden, hours, years.
   POST { name, op: "live" | "hide" | "rename" | "undo", to? } acts on every recording of the series. “undo” only takes the series name off; the recordings stay. */
import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { freshSite } from "@/lib/fresh";
import { rememberVocab } from "@/lib/content/audios";
export async function GET(req: Request) {
  const g = await guard("viewer"); if ("res" in g) return g.res; const songs = new URL(req.url).searchParams.get("kind") === "songs";
  const [rows, none] = await Promise.all([
    sql`select series as name, count(*)::int n, count(*) filter (where status = 'published')::int live, count(*) filter (where audio_url is null)::int no_audio, coalesce(sum(duration_sec), 0)::int secs, min(extract(year from date))::int y1, max(extract(year from date))::int y2 from audios where series is not null and (kind in ('kirtan','bhajan')) = ${songs} group by 1 order by 1`,
    sql`select count(*)::int n from audios where series is null and (kind in ('kirtan','bhajan')) = ${songs}`]);
  return json({ rows, none: none[0].n });
}
export async function POST(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res; const b = await req.json(); const name = String(b.name || ""); if (!name) return fail("Which series?"); const songs = b.kind === "songs"; let n = 0;
  if (b.op === "live" || b.op === "hide") n = (await sql`update audios set status = ${b.op === "live" ? "published" : "draft"}, updated_at = now() where series = ${name} and (kind in ('kirtan','bhajan')) = ${songs} returning 1`).length;
  else if (b.op === "undo") n = (await sql`update audios set series = null, updated_at = now() where series = ${name} and (kind in ('kirtan','bhajan')) = ${songs} returning 1`).length;
  else if (b.op === "rename") { const to = String(b.to || "").trim(); if (!to) return fail("Give the series a name."); n = (await sql`update audios set series = ${to}, updated_at = now() where series = ${name} and (kind in ('kirtan','bhajan')) = ${songs} returning 1`).length; await rememberVocab({ topics: [], series: to }); }
  else return fail("Unknown action.");
  if (b.op !== "live" && b.op !== "hide") await sql`delete from vocab where kind = 'series' and name = ${name} and not exists (select 1 from audios where series = ${name}) and not exists (select 1 from videos where series = ${name})`;
  freshSite(); return json({ ok: true, n });
}
