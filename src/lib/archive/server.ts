import { sql, hasDb } from "@/lib/db";
import { fold, slugify } from "@/lib/content/text";
import { docText } from "@/components/cms/doc-text";
import { STARTER, STARTERS } from "./starters";
import { COLLECTIONS, type Item, type Section } from "./config";

export const ITEM_COLS = ["section", "title", "subtitle", "person", "person_role", "recipient", "date", "year", "date_label", "place", "region", "country", "cover", "images", "summary", "body", "chapters", "links", "media", "tags", "related", "status_label", "featured", "position", "status"] as const;
const JSONB = new Set(["images", "body", "chapters", "links"]);
export const isJsonb = (k: string) => JSONB.has(k);

export function cleanItem(b: any) {
  const o: Record<string, any> = {};
  for (const k of ITEM_COLS) if (k in b) {
    let v = b[k]; if (v === "") v = null;
    if (k === "year" || k === "position") v = v === null || v === undefined ? (k === "position" ? 0 : null) : Number(v) || (k === "position" ? 0 : null);
    if (k === "featured") v = !!v;
    if (k === "tags") v = Array.isArray(v) ? v.map(String).map((x) => x.trim()).filter(Boolean) : String(v || "").split(/[;,]/).map((x) => x.trim()).filter(Boolean);
    if (k === "related") v = Array.isArray(v) ? v.filter((x: string) => /^[0-9a-f-]{36}$/.test(x)) : [];
    if (JSONB.has(k)) v = JSON.stringify(Array.isArray(v) ? v : []);
    if (k === "date" && v && !/^\d{4}-\d{2}-\d{2}/.test(String(v))) v = null;
    o[k] = v;
  }
  if (o.date && !o.year) o.year = Number(String(o.date).slice(0, 4));
  return o;
}
export const itemSearch = (r: any) => fold([r.title, r.subtitle, r.person, r.person_role, r.recipient, r.place, r.region, r.country, r.year, r.date_label, r.summary, ...(r.tags || []), docText(typeof r.body === "string" ? JSON.parse(r.body) : r.body || [])].filter(Boolean).join(" ")).slice(0, 20000);
export async function itemSlug(collection: string, r: any, id?: string) { const b = slugify(r.title || "item"); let s = b, n = 1; while ((await sql`select 1 from archive_items where collection = ${collection} and slug = ${s} and id is distinct from ${id ?? null}`).length) s = `${b}-${++n}`; return s; }

/** The sections of a collection: the Studio’s own, or the defaults until somebody changes them there. */
export async function sectionsOf(collection: string): Promise<Section[]> {
  const c = COLLECTIONS[collection]; const def = c.sections.map(([key, title, description], position) => ({ key, title, description, position }));
  if (!hasDb()) return def;
  try {
    const rows = (await sql`select key, title, description, position from archive_sections where collection = ${collection} order by position, title`) as Section[];
    return rows.length ? [...rows, ...def.filter((d) => d.key === "departed" && !rows.some((r) => r.key === d.key))] : def;
  } catch { return def; }
}

/* ------------------------------------------------------------------ ready-made entries (starters.ts)
   Shown until the Studio takes them over. Which ones were taken over is kept in settings under “archive_starters”. */
const USED = "archive_starters";
export async function starters(collection: string): Promise<Item[]> {
  const xs = STARTERS[collection]; if (!xs) return []; if (!hasDb()) return xs;
  const [set, rows] = await Promise.all([sql`select value from settings where key = ${USED}`, sql`select slug from archive_items where collection = ${collection}`]);
  const gone = new Set<string>([...((set[0]?.value as string[]) || []).filter((k) => k.startsWith(collection + "/")).map((k) => k.slice(collection.length + 1)), ...rows.map((r: any) => r.slug)]);
  return xs.filter((x) => !gone.has(x.slug));
}
export const starterSlug = (id: string) => (id.startsWith(STARTER) ? id.slice(STARTER.length) : null);
/** From now on the Studio decides about this entry. */
export async function retireStarter(collection: string, slug: string) {
  const k = JSON.stringify([`${collection}/${slug}`]);
  await sql`insert into settings (key, value) values (${USED}, ${k}::jsonb) on conflict (key) do update set value = (select jsonb_agg(distinct v) from jsonb_array_elements(settings.value || excluded.value) v), updated_at = now()`;
}
/** Write a ready-made entry into the archive, so that it can be edited, moved or hidden. Returns its new id. */
export async function adoptStarter(collection: string, slug: string, changes: any = {}): Promise<{ id: string; slug: string } | null> {
  const s = (await starters(collection)).find((x) => x.slug === slug);
  if (!s) return ((await sql`select id, slug from archive_items where collection = ${collection} and slug = ${slug}`)[0] as any) || null;
  const o = cleanItem({ ...s, ...changes }); const cols = Object.keys(o);
  const r = (await sql.query(`insert into archive_items (collection, slug, search, ${cols.join(", ")}) values ($1, $2, $3, ${cols.map((k, i) => `$${i + 4}${isJsonb(k) ? "::jsonb" : k === "related" ? "::uuid[]" : ""}`).join(", ")}) returning id, slug`, [collection, slug, itemSearch(o), ...cols.map((k) => o[k])]))[0] as any;
  await retireStarter(collection, slug); return r;
}
const byOrder = (sort: string) => (a: Item, b: Item) => Number(b.featured) - Number(a.featured) || (sort === "title" ? a.title.localeCompare(b.title) : sort === "date" ? (b.year || 0) - (a.year || 0) || a.position - b.position : a.position - b.position);

const ORDER: Record<string, string> = { date: "coalesce(date, make_date(year, 1, 1)) desc nulls last, position, title", position: "position, title", title: "title" };
/** Published items of a collection (light: no body), optionally one section and a search. */
export async function listItems(collection: string, o: { section?: string | null; q?: string | null; limit?: number } = {}): Promise<Item[]> {
  const c = COLLECTIONS[collection];
  const pick = (xs: Item[]) => xs.filter((i) => (!o.section || i.section === o.section) && (!o.q || itemSearch(i).includes(fold(o.q)))).map((i) => ({ ...i, body: [], chapters: [] }));
  if (!hasDb()) return pick(STARTERS[collection] || []);
  try {
    const [rows, more] = await Promise.all([sql.query(`select id, collection, section, slug, title, subtitle, person, person_role, recipient, to_char(date, 'YYYY-MM-DD') as date, year, date_label, place, region, country, cover, images, summary, '[]'::jsonb as body, '[]'::jsonb as chapters, links, media, tags, related, status_label, featured, position, status
      from archive_items where collection = $1 and status = 'published' and ($2::text is null or section = $2) and ($3::text is null or search like $3) order by featured desc, ${ORDER[c.sort]} limit $4`,
      [collection, o.section || null, o.q ? `%${fold(o.q)}%` : null, o.limit || 2000]), starters(collection)]);
    const add = pick(more); return add.length ? [...(rows as Item[]), ...add].sort(byOrder(c.sort)) : (rows as Item[]);
  } catch { return []; }
}
export async function getItem(collection: string, slug: string): Promise<Item | null> {
  if (!hasDb()) return STARTERS[collection]?.find((x) => x.slug === slug) || null;
  try { return ((await sql`select *, to_char(date, 'YYYY-MM-DD') as date from archive_items where collection = ${collection} and slug = ${slug} and status = 'published'`)[0] as Item) || (await starters(collection)).find((x) => x.slug === slug) || null; } catch { return null; }
}
export async function itemsByIds(ids: string[]): Promise<Item[]> {
  if (!hasDb() || !ids?.length) return [];
  try { return (await sql`select id, collection, section, slug, title, subtitle, person, person_role, cover, images, summary, year, date_label, to_char(date, 'YYYY-MM-DD') as date from archive_items where id = any(${ids}) and status = 'published'`) as Item[]; } catch { return []; }
}
