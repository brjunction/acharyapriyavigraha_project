import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { listTrash, restore } from "@/lib/trash";
import { freshSite } from "@/lib/fresh";

/** Recently deleted. GET: the list · POST { ids }: bring back · DELETE { ids } or { all: true }: remove for good. */
export async function GET() { const g = await guard("editor"); if ("res" in g) return g.res; return json(await listTrash()); }
const idsOf = (b: any) => (Array.isArray(b.ids) ? b.ids.map(String).filter((x: string) => /^\d+$/.test(x)) : []).slice(0, 500) as string[];
export async function POST(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res; const ids = idsOf(await req.json()); if (!ids.length) return fail("Choose what to bring back.");
  let n = 0; const not: string[] = [];
  for (const id of ids) { try { const r = await restore(id); if (r) n++; else not.push(id); } catch { not.push(id); } }
  if (n) await freshSite();
  if (!n) return fail("This could not be brought back: the same item, or one with the same link, is already on the website.");
  return json({ n, not: not.length });
}
export async function DELETE(req: Request) {
  const g = await guard("admin"); if ("res" in g) return g.res; const b = await req.json(); const ids = idsOf(b);
  if (b.all) await sql`delete from audit_log where action = 'trash'`; else if (ids.length) await sql`delete from audit_log where action = 'trash' and id = any(${ids}::bigint[])`;
  return json({ ok: true });
}
