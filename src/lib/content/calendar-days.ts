/* Gurudeva calendar: its days (from the Studio, and the prepared ones for a year until the Studio has its own full list, 20 days or more), the moon and the words for them. */
import { CHECKED, FROM, TITHI, MASA, PREPARED } from "./calendar-prepared";
import { sql, hasDb } from "@/lib/db";

export type CalEvent = { date: string; title: string; kind: string; fasting: string | null; paran: string | null; description: string | null; location: string; link: string | null };
export type Lunar = { from: string; tithi: string; masa: string };
export const LUNAR: Lunar = { from: FROM, tithi: TITHI, masa: MASA };
export { CHECKED };
export const HOME_PLACE = "Bhubaneswar";

export async function calendarDays(): Promise<CalEvent[]> {
  const db = hasDb() ? ((await sql`select to_char(date, 'YYYY-MM-DD') as date, title, kind, fasting, paran, description, location, link from calendar_events where status = 'published' and date >= now() - interval '400 days' and date <= now() + interval '800 days' order by date`.catch(() => [])) as CalEvent[]) : [];
  const n: Record<string, number> = {}; for (const e of db) n[e.date.slice(0, 4)] = (n[e.date.slice(0, 4)] || 0) + 1;
  const has = new Set(db.map((e) => e.date + e.title));
  const own = PREPARED.filter((p) => !(n[p[0].slice(0, 4)] >= 20) && !has.has(p[0] + p[1])).map(([date, title, kind, fasting, paran, description]) => ({ date, title, kind, fasting, paran, description, location: HOME_PLACE, link: null }));
  return [...db, ...own].sort((a, b) => a.date.localeCompare(b.date));
}
/** Today in India, as YYYY-MM-DD. */
export const todayIndia = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
