import { sql, hasDb } from "@/lib/db";
import { slugify } from "./text";
import { SEED_COUNTRIES, SEED_ERAS, SEED_EVENTS, cleanCountries, type Countries, type Era, type LifeEvent } from "./timeline-shared";
export * from "./timeline-shared";

export async function eventSlug(r: any, id?: string) { const b = slugify(`${r.year || ""} ${r.title || "event"}`); let s = b, n = 1; while ((await sql`select 1 from life_events where slug = ${s} and id is distinct from ${id ?? null}`).length) s = `${b}-${++n}`; return s; }

const sortEv = (a: LifeEvent, b: LifeEvent) => a.year - b.year || (a.month || 0) - (b.month || 0) || (a.day || 0) - (b.day || 0) || a.position - b.position || a.importance - b.importance;

const KEY = "timeline_countries";
/** Countries visited each year: the Studio's list once it has been saved, else what the archive documents. */
export async function getCountries(): Promise<Countries> {
  if (!hasDb()) return SEED_COUNTRIES;
  try { const r = await sql`select value from settings where key = ${KEY}`; return r.length ? cleanCountries(r[0].value) : SEED_COUNTRIES; } catch { return SEED_COUNTRIES; }
}
export async function saveCountries(v: unknown) {
  const c = cleanCountries(v);
  await sql`insert into settings (key, value) values (${KEY}, ${JSON.stringify(c)}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()`;
  return c;
}

/** Everything the public timeline needs, in order. */
export async function getTimeline(): Promise<{ eras: Era[]; events: LifeEvent[]; recordings: Record<number, number>; countries: Countries }> {
  if (!hasDb()) return { eras: SEED_ERAS, events: SEED_EVENTS, recordings: {}, countries: SEED_COUNTRIES };
  try {
    const [eras, events, rec, countries] = await Promise.all([
      sql`select id, title, subtitle, year_from, year_to, summary, image, position from life_eras order by year_from, position`,
      sql`select id, slug, year, month, day, year_to, circa, date_label, title, summary, body, kind, place, country, people, image, image_caption, links, source, importance, status, position from life_events where status = 'published'`,
      // his recordings, sound and film, made before his disappearance
      sql`select y, count(*)::int as n from (
        select extract(year from date)::int as y from audios where date <= '1996-02-09' and status = 'published'
        union all select coalesce(extract(year from date)::int, year) from videos where status = 'published' and coalesce(date <= '1996-02-09', year < 1996)) r
        where y between 1974 and 1996 group by 1`.catch(() => []),
      getCountries(),
    ]);
    const recordings = Object.fromEntries((rec as any[]).map((r) => [r.y, r.n]));
    return { eras: eras.length ? (eras as Era[]) : SEED_ERAS, events: events.length ? (events as LifeEvent[]).sort(sortEv) : SEED_EVENTS, recordings, countries };
  } catch { return { eras: SEED_ERAS, events: SEED_EVENTS, recordings: {}, countries: SEED_COUNTRIES }; }
}
