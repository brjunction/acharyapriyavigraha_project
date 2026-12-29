/* Reads the standard databases (audio lectures, videos) for the public library pages. */
import { sql, hasDb } from "@/lib/db";
import type { Lecture } from "@/lib/data";

type F = { key: string; label: string; type: string };
const pick = (fields: F[], data: Record<string, any>, ...names: string[]) => {
  for (const n of names) { const f = fields.find((x) => x.key === n || x.label.toLowerCase() === n); if (f && data[f.key] !== undefined && data[f.key] !== "") return data[f.key]; }
  return undefined;
};
const dur = (v: any) => { if (typeof v === "number") return v > 400 ? v : v * 60; const m = /^(?:(\d+):)?(\d+):(\d+)$/.exec(String(v || "")); return m ? (Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3])) : Number(v) * 60 || 0; };

export async function dbRows(slug: string) {
  if (!hasDb()) return null;
  try {
    const d = (await sql`select id, slug, fields from dbs where slug = ${slug} and public`)[0]; if (!d) return null;
    const rows = await sql`select title, slug, data from db_rows where db_id = ${d.id} and status = 'published' order by position, created_at desc limit 20000`;
    return { slug: d.slug as string, fields: (d.fields || []) as F[], rows: rows as { title: string; slug: string; data: Record<string, any> }[] };
  } catch { return null; }
}

import { verseRef } from "@/lib/content/text";
import { playUrl } from "@/lib/archive-url";
type ARow = { slug: string; title: string; kind: string; date: string | null; date_note: string | null; place: string | null; country: string | null; scripture: string | null; canto: number | null; chapter: number | null; verse: string | null; language: string | null; series: string | null; topics: string[]; duration_sec: number | null; audio_url: string | null; transcript_status: string; summary?: string | null };
/** “1996-01-24”, whether the database driver gives text or a Date. */
const ymd = (d: unknown) => (!d ? "" : d instanceof Date ? new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : String(d).slice(0, 10));
const KIND: Record<string, string> = { lecture: "Lecture", darshan: "Darśana", seminar: "Seminar", festival: "Festival", qa: "Questions & answers", initiation: "Initiation", kirtan: "Kīrtana", bhajan: "Bhajana", other: "Other" };
export const toLecture = (r: ARow): Lecture => (({
  slug: r.slug, title: r.title, date: ymd(r.date), place: r.place || "", country: r.country || "", type: (r as any).type || KIND[r.kind] || "Lecture",
  scripture: verseRef(r) || undefined, duration: r.duration_sec || 0, transcribed: r.transcript_status === "done", languages: r.language ? [r.language] : [], topics: r.topics || [],
  series: r.series || undefined, url: playUrl(r.audio_url, (r as any).audio_direct, (r as any).audio_direct2), href: `/teachings/audio/${r.slug}`,
  ...((r as any).singer ? { singer: (r as any).singer } : {}), ...((r as any).song_author ? { author: (r as any).song_author } : {}), ...((r as any).song ? { song: (r as any).song } : {}),
}) as Lecture);
const MON = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
/** A date the source knows only in part: “April 1989” gives “1989-04”, “1989” gives “1989”. Anything else stays undated. */
const partDate = (note?: string | null) => { const m = /^(?:([A-Za-z]+) )?(\d{4})$/.exec((note || "").trim()); if (!m) return ""; const i = m[1] ? MON.indexOf(m[1].toLowerCase()) : -1; return m[1] && i < 0 ? "" : i < 0 ? m[2] : `${m[2]}-${String(i + 1).padStart(2, "0")}`; };
/** Published recordings from the Audio panel. songs = kīrtanas and bhajanas. Null when there are none yet. */
export async function getLectures(songs = false): Promise<Lecture[] | null> {
  if (!hasDb()) return null;
  try {
    const rows = await sql`select slug, title, kind, type, date, date_note, place, country, scripture, canto, chapter, verse, language, series, topics, duration_sec, audio_url, audio_direct, audio_direct2, transcript_status, song, song_author, singer from audios where status = 'published' and (kind in ('kirtan','bhajan')) = ${songs} order by date desc nulls last, title limit 20000`;
    return rows.length ? (rows as ARow[]).map((r) => { const l = toLecture(r); return l.date ? l : { ...l, date: partDate(r.date_note) }; }) : null;
  } catch { return null; }
}
export async function getAudio(slug: string) {
  if (!hasDb()) return null;
  try { return ((await sql`select * from audios where slug = ${slug} and status = 'published'`)[0] as any) || null; } catch { return null; }
}

const VKIND: Record<string, string> = { lecture: "Lecture", kirtan: "Kīrtana", festival: "Festival", darshan: "Darśana", memory: "Memory", short: "Short", other: "Other" };
/** Published videos as library items. */
export async function getVideos() {
  if (!hasDb()) return [];
  try {
    const rows = (await sql`select slug, title, kind, type, date, year, place, country, scripture, language, series, channel, topics, duration_sec, youtube_id from videos where status = 'published' order by date desc nulls last, title limit 20000`) as any[];
    return rows.map((v) => ({ slug: v.slug, title: v.title, date: v.date ? String(v.date instanceof Date ? v.date.toISOString() : v.date).slice(0, 10) : v.year ? String(v.year) : "", place: v.place || "", country: v.country || "", type: v.type || VKIND[v.kind] || "Video",
      scripture: v.scripture || undefined, duration: v.duration_sec || 0, transcribed: false, languages: v.language ? [v.language] : [], topics: v.topics || [], series: v.series || v.channel || undefined,
      href: `/teachings/videos/${v.slug}`, thumb: v.youtube_id ? `https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg` : undefined, video: true }));
  } catch { return []; }
}

export async function getVideo(slug: string) {
  if (!hasDb()) return null;
  const one = (q: Promise<any[]>) => q.then((r) => (r[0] as any) || null);
  const bySlug = (x: string) => one(sql`select v.*, to_char(v.date, 'YYYY-MM-DD') as day, a.slug as audio_slug, a.title as audio_title from videos v left join audios a on a.id = v.audio_id where v.slug = ${x} and v.status = 'published'`);
  // a database hiccup is retried once rather than shown as “not found”
  for (let k = 0; k < 2; k++) { try { return await bySlug(slug); } catch { await new Promise((r) => setTimeout(r, 400)); } }
  return null;
}
/** When a video's address has changed (it was brought in again, or renamed): find it by its YouTube id or by its address without a trailing number. */
export async function findMovedVideo(slug: string): Promise<string | null> {
  if (!hasDb()) return null;
  try {
    const yt = /^[\w-]{11}$/.test(slug) ? slug : null; const base = slug.replace(/-\d+$/, "");
    const r = (await sql`select slug from videos where status = 'published' and (youtube_id = ${yt} or slug = ${base} or slug like ${base + "-%"}) order by (youtube_id = ${yt}) desc nulls last, length(slug) limit 1`)[0] as any;
    return r?.slug && r.slug !== slug ? r.slug : null;
  } catch { return null; }
}
