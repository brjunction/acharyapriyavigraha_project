import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { PREPARED } from "@/lib/content/calendar-prepared";
import { HOME_PLACE } from "@/lib/content/calendar-days";
import { revalidatePath } from "next/cache";

/** POST ?year=2027: puts the prepared days of that year into the Studio, so that they can be corrected. Days already there stay as they are. */
export async function POST(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res;
  const year = new URL(req.url).searchParams.get("year") || ""; const days = PREPARED.filter((p) => p[0].startsWith(`${year}-`)).map(([date, title, kind, fasting, paran, description]) => ({ date, title, kind, fasting, paran, description }));
  if (!/^\d{4}$/.test(year) || !days.length) return fail("There are no prepared days for this year.");
  const r = await sql`insert into calendar_events (date, title, kind, fasting, paran, description, location)
    select d.date, d.title, d.kind, d.fasting, d.paran, d.description, ${HOME_PLACE} from jsonb_to_recordset(${JSON.stringify(days)}::jsonb) as d(date date, title text, kind text, fasting text, paran text, description text)
    where not exists (select 1 from calendar_events e where e.date = d.date and lower(e.title) = lower(d.title) and e.location = ${HOME_PLACE}) returning id`;
  revalidatePath("/resources/vaishnava-calendar"); return json({ added: r.length });
}
