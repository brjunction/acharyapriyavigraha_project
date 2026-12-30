import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { cleanDetails, DEFAULT_DETAILS } from "@/lib/site-details";
import { freshSite } from "@/lib/fresh";

/* Only these may be changed from here. Keys of YouTube and the AI, and what the nightly work writes, have their own routes and never leave the server. */
const MAY = ["site", "menus", "simple_menu"];

export async function GET() {
  const g = await guard("viewer"); if ("res" in g) return g.res;
  const r = await sql`select value from settings where key = 'site'`;
  return json({ site: { ...DEFAULT_DETAILS, ...cleanDetails(r[0]?.value) } });
}
export async function PUT(req: Request) {
  const g = await guard("admin"); if ("res" in g) return g.res;
  const b = await req.json().catch(() => null); const all = Object.entries(b || {}).filter(([k]) => MAY.includes(k)); if (!all.length) return fail("There is nothing to save.");
  for (const [k, v] of all) await sql`insert into settings (key, value) values (${k}, ${JSON.stringify(k === "site" ? cleanDetails(v) : v)}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()`;
  freshSite(); return json({ ok: true });
}
