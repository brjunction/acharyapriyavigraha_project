/* What the new home screen shows from the archive itself: counts, a few lectures, the books and the moments of his life. */
import { sql, hasDb } from "@/lib/db";
import { playUrl } from "@/lib/archive-url";
import { getTimeline } from "@/lib/content/timeline";
import { topics } from "@/lib/content/topics";

export type HomeTrack = { slug: string; title: string; date: string; place: string; duration: number; url?: string; transcript: boolean };
export type HomeBook = { slug: string; title: string; cover: string | null };
export type HomeMoment = { slug: string; when: string; title: string; summary: string };
export type HomeData = {
  counts: { lectures: number; kirtans: number; videos: number; transcripts: number; books: number; issues: number; topics: number; diary: number };
  tracks: HomeTrack[]; books: HomeBook[]; life: HomeMoment[];
};

const rows = async (q: Promise<any[]>) => { try { return await q; } catch { return [] as any[]; } };

export async function getHomeData(): Promise<HomeData> {
  const db = hasDb();
  const [c, tracks, books, tl, tps] = await Promise.all([
    db ? rows(sql`select
      (select count(*)::int from audios where status = 'published' and kind not in ('kirtan','bhajan')) lectures,
      (select count(*)::int from audios where status = 'published' and kind in ('kirtan','bhajan')) kirtans,
      (select count(*)::int from videos where status = 'published') videos,
      (select count(*)::int from audios where status = 'published' and transcript_status = 'done') transcripts,
      (select count(*)::int from books where status = 'published' and library = 'main') books,
      (select count(*)::int from magazine_issues where status = 'published') issues,
      (select count(*)::int from diary_entries where status = 'published') diary`) : [],
    // Lectures on one verse, with a place, a date and a recording. Titles that still carry tape labels are left out.
    db ? rows(sql`select slug, title, to_char(date, 'YYYY-MM-DD') date, place, duration_sec, transcript_status, audio_url, audio_direct, audio_direct2
      from audios where status = 'published' and kind = 'lecture' and scripture is not null and place is not null and date <= '1996-02-09'
      and audio_url is not null and duration_sec > 1800 and title !~ '(96-|&|·|Part [2-9]|recording)' order by date desc limit 5`) : [],
    db ? rows(sql`select slug, title, cover_url from books where status = 'published' and library = 'main' order by position, title limit 7`) : [],
    getTimeline(),
    topics().catch(() => []),
  ]);
  const n = c[0] || {};
  return {
    counts: { lectures: n.lectures || 0, kirtans: n.kirtans || 0, videos: n.videos || 0, transcripts: n.transcripts || 0, books: n.books || 0, issues: n.issues || 0, topics: tps.length, diary: n.diary || 0 },
    tracks: tracks.map((t) => ({ slug: t.slug, title: t.title, date: t.date, place: t.place, duration: Number(t.duration_sec) || 0, url: playUrl(t.audio_url, t.audio_direct, t.audio_direct2), transcript: t.transcript_status === "done" })),
    books: books.map((b) => ({ slug: b.slug, title: b.title.trim(), cover: b.cover_url })),
    life: tl.events.slice(0, 7).map((e) => ({ slug: e.slug, when: e.date_label || (e.year_to ? `${e.year}–${e.year_to}` : String(e.year)), title: e.title, summary: e.summary || "" })),
  };
}
