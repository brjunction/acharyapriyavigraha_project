import { sql, hasDb } from "@/lib/db";
import { diaryTranslations, type DiaryTr } from "./diary-translations";
import type { Entry } from "@/components/diary/diary-reader";

/** The index of published diary pages (dates only; texts load page by page). */
export async function diaryIndex(): Promise<Entry[]> {
  if (!hasDb()) return [];
  try { return (await sql`select slug, to_char(date, 'YYYY-MM-DD') as date, date_note, volume, page, place from diary_entries d where status = 'published' and (coalesce(translation, '') <> '' or exists (select 1 from translations t where t.entity = 'diary' and t.entity_id = d.id and t.status = 'published')) order by date nulls last, position, created_at`) as Entry[]; } catch { return []; }
}
/** One page. The team's notes stay in the Studio. */
export async function diaryPage(slug: string): Promise<{ slug: string; date: string | null; date_note: string | null; translation: string | null; original: string | null; original_lang: string | null; place: string | null; title: string | null; scan_url: string | null; others: DiaryTr[] } | null> {
  if (!hasDb()) return null;
  try {
    const r = (await sql`select id::text, slug, to_char(date, 'YYYY-MM-DD') as date, date_note, translation, original, original_lang, place, title, scan_url from diary_entries where slug = ${slug} and status = 'published'`)[0] as any; if (!r) return null;
    const { id, ...e } = r; return { ...e, others: await diaryTranslations(id).catch(() => []) };
  } catch { return null; }
}
export async function diaryCover(): Promise<{ image: string; caption: string | null } | null> {
  if (!hasDb()) return null;
  try { const v = (await sql`select value from settings where key = 'diary_cover'`)[0]?.value as any; return v?.image ? { image: String(v.image), caption: v.caption || null } : null; } catch { return null; }
}

/** The languages the published diary pages can be read in, English first. */
export async function diaryLanguages(): Promise<string[]> {
  if (!hasDb()) return ["en"];
  try { const r = (await sql`select distinct t.lang from translations t join diary_entries d on d.id = t.entity_id where t.entity = 'diary' and t.status = 'published' and d.status = 'published' order by t.lang`) as any[]; return ["en", ...r.map((x) => x.lang).filter((l) => l !== "en")]; } catch { return ["en"]; }
}
