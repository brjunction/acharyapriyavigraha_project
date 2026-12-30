/* Videos, organised by sections made in the Studio — each with its own design and colour — plus channels and search. */
import { cleanTitle } from "./video-layouts";
import { sql, hasDb } from "./db";

/** `fresh`: put on YouTube within the last month. `from`: the section it was taken from (on the stage). */
export type VCard = { slug: string; title: string; yt: string; seconds: number; date: string; description?: string; fresh?: boolean; from?: { name: string; q: string } };
export type Shelf = { id: string; name: string; avatar: string | null; description: string | null; showAs: string; kind: string; ref: string; url?: string; count: number; items: VCard[] };
import { LAYOUTS, COLORS, type Layout } from "./video-layouts";
export { LAYOUTS, COLORS, type Layout };
export type VSection = { id: string; name: string; slug: string; intro: string | null; layout: Layout; color: string; count: number; items: VCard[]; playlists: Shelf[]; fold: string; parent: { name: string; slug: string } | null; children: VSection[] };
export type NavItem = { name: string; slug: string; color: string; layout: string; parent: string | null; count: number };
export type VNav = { sections: { name: string; slug: string; color: string; layout: string }[]; channels: number; all: NavItem[] };

/** Each YouTube video once, even when it was saved twice. */
const once = <T extends { yt: string }>(xs: T[]) => { const seen = new Set<string>(); return xs.filter((x) => (seen.has(x.yt) ? false : (seen.add(x.yt), true))); };
const day = (d: any) => (d ? String(d instanceof Date ? d.toISOString() : d).slice(0, 10) : "");
const card = (r: any): VCard => ({ slug: r.slug, title: cleanTitle(r.title), yt: r.youtube_id, seconds: r.duration_sec || 0, date: day(r.date) || (r.year ? String(r.year) : ""), ...(r.published_at && Date.now() - new Date(r.published_at).getTime() < 31 * 864e5 ? { fresh: true } : {}), ...(r.description ? { description: String(r.description).slice(0, 400) } : {}) });
/** How many videos each design shows on the Home tab. */
const HOME_N: Record<string, number> = { featured: 7, spotlight: 5, row: 12, grid: 10, shorts: 14, playlists: 0, carousel: 6, list: 6, channels: 0, folder: 0, tabs: 0 };
const SHELF_N = 6;

/* ---------- Taking turns ----------
   On Home every section and playlist shows a few videos at a time, and the next few follow every hour. Each section has one
   fixed, well-mixed order of its own and the turn moves along it, so every video is shown once before any comes a second time.
   The section's own tab keeps the order given in the Studio. */
export const turnNow = () => Math.floor(Date.now() / 3_600_000);
const asTurn = (t: unknown) => { const n = Math.floor(Number(t)); return Number.isFinite(n) && n >= 0 && n < 1e7 ? n : turnNow(); };
/** The videos whose turn it is, for several sections at once. */
async function sectionTurns(want: { id: string; n: number }[], turn: number): Promise<any[]> {
  const w = want.filter((x) => x.n > 0); if (!w.length) return [];
  return (await sql`with w as (select * from unnest(${w.map((x) => x.id)}::uuid[], ${w.map((x) => x.n)}::int[]) as w(id, n)),
    r as (select i.section_id, i.youtube_id, w.n, row_number() over (partition by i.section_id order by md5(i.youtube_id || i.section_id::text)) - 1 as k, count(*) over (partition by i.section_id) as c
      from video_section_items i join w on w.id = i.section_id where not i.removed and exists (select 1 from videos v where v.youtube_id = i.youtube_id and v.status = 'published')),
    t as (select section_id, youtube_id, n, c, mod(k - mod(${turn}::bigint * n, c) + c, c) as at from r)
    select t.section_id, t.at, t.c, v.slug, v.title, v.youtube_id, v.duration_sec, v.date, v.year, v.published_at from t join videos v on v.youtube_id = t.youtube_id and v.status = 'published' where t.at < t.n order by t.section_id, t.at`) as any[];
}
async function shelfTurns(ids: string[], turn: number, n = SHELF_N): Promise<any[]> {
  if (!ids.length) return [];
  return (await sql`with r as (select i.source_id, i.youtube_id, row_number() over (partition by i.source_id order by md5(i.youtube_id || i.source_id::text)) - 1 as k, count(*) over (partition by i.source_id) as c
      from video_source_items i where i.source_id = any(${ids}::uuid[]) and exists (select 1 from videos v where v.youtube_id = i.youtube_id and v.status = 'published')),
    t as (select source_id, youtube_id, c, mod(k - mod(${turn}::bigint * ${n}::int, c) + c, c) as at from r)
    select t.source_id, t.at, t.c, v.slug, v.title, v.youtube_id, v.duration_sec, v.date, v.year, v.published_at from t join videos v on v.youtube_id = t.youtube_id and v.status = 'published' where t.at < ${n} order by t.source_id, t.at`) as any[];
}
/** The next few of one section or one playlist (the "Show others" button). */
export async function getTurn(o: { sec?: string; list?: string; turn: unknown }): Promise<{ turn: number; items: VCard[] } | null> {
  const turn = asTurn(o.turn); if (!hasDb()) return null;
  if (o.list) { if (!/^[0-9a-f-]{36}$/.test(o.list)) return null; return { turn, items: once((await shelfTurns([o.list], turn)).map(card)) }; }
  const s = (await sql`select id, layout from video_sections where slug = ${o.sec || ""} and not hidden`)[0] as any; if (!s) return null;
  return { turn, items: once((await sectionTurns([{ id: s.id, n: HOME_N[s.layout] || 6 }], turn)).map(card)) };
}
/** A few videos of one kind, taking turns in the same way. */
export async function getKind(kind: string, turn: number, n: number): Promise<VCard[]> {
  if (!hasDb()) return [];
  try {
    return once(((await sql`with r as (select id, row_number() over (order by md5(id::text)) - 1 as k, count(*) over () as c from videos where status = 'published' and youtube_id is not null and kind = ${kind}),
      t as (select id, mod(k - mod(${turn}::bigint * ${n}::int, c) + c, c) as at from r)
      select v.slug, v.title, v.youtube_id, v.duration_sec, v.date, v.year, v.published_at from t join videos v on v.id = t.id where t.at < ${n} order by t.at`) as any[]).map(card));
  } catch { return []; }
}
/* A film in which Śrīla Gurudeva himself is seen speaking opens the stage. The pictures of the complete lectures are pages of
   text, so they come last there (the section itself stands further down on Home). Sections are known by their address. */
const STAGE_FIRST = "sg-videos", STAGE_LAST = "complete-lectures-with-transcriptions";
/** The stage at the top: one video from every part of the archive, each part in its turn. Upright shorts stay in their own rows. */
function stageOf(roots: VSection[], turn: number): VCard[] {
  const flat = (xs: VSection[]): VSection[] => xs.flatMap((x) => [x, ...flat(x.children)]);
  const parts = flat(roots).filter((s) => !["shorts", "channels"].includes(s.layout)).flatMap((s) => {
    const shelf = s.layout === "playlists" ? s.playlists.filter((p) => p.items.length)[turn % Math.max(1, s.playlists.filter((p) => p.items.length).length)] : null;
    const items = shelf ? shelf.items : s.items; const v = items[items.length - 1]; // the last of the few: it is not the one that leads the section below
    return v ? [{ ...v, from: { name: shelf ? shelf.name : s.name, q: shelf ? `list=${shelf.id}` : `sec=${s.slug}` } }] : [];
  });
  const k = parts.length ? turn % parts.length : 0;
  const rank = (v: VCard) => (v.from?.q === `sec=${STAGE_FIRST}` ? 0 : v.from?.q === `sec=${STAGE_LAST}` ? 2 : 1);
  return once([...parts.slice(k), ...parts.slice(0, k)].sort((a, b) => rank(a) - rank(b))).slice(0, 6);
}

async function shelvesOf(sectionIds: string[], turn: number): Promise<(Shelf & { section_id: string })[]> {
  if (!sectionIds.length) return [];
  const rows = (await sql`select * from video_sources s where s.section_id = any(${sectionIds}::uuid[]) and not s.hidden order by s.position, s.created_at`) as any[];
  const its = await shelfTurns(rows.filter((s) => s.kind !== "channel").map((s) => s.id), turn);
  return rows.map((s) => { const mine = its.filter((i) => i.source_id === s.id); return { id: s.id, section_id: s.section_id, name: s.name || s.url, avatar: s.avatar, description: s.description, showAs: "playlist", kind: s.kind, ref: s.ref, url: s.url, count: Number(mine[0]?.c || 0), items: once(mine.map(card)) }; });
}

/** Every visible section as a tree (a hidden section hides what is inside it). With `focus`, only that section and what is inside it:
    that one with all its videos in the Studio's order, the rest with the few whose turn it is. */
async function sectionTree(focus?: string, turn = turnNow()): Promise<{ roots: (VSection & { on_home: boolean })[]; bySlug: Map<string, VSection> }> {
  const all = (await sql`select * from video_sections order by position, created_at`) as any[];
  const byId = new Map(all.map((s) => [s.id, s]));
  const chain = (s: any) => { const out: any[] = []; for (let x = s; x && !out.includes(x); x = x.parent_id ? byId.get(x.parent_id) : null) out.push(x); return out; };
  const shown = all.filter((s) => chain(s).every((x) => !x.hidden)); const fid = focus ? shown.find((s) => s.slug === focus)?.id || null : null;
  if (focus && !fid) return { roots: [], bySlug: new Map() };
  const secs = fid ? shown.filter((s) => chain(s).some((x) => x.id === fid)) : shown; const ids = secs.map((s) => s.id);
  if (!ids.length) return { roots: [], bySlug: new Map() };
  const [turns, whole, shelves] = await Promise.all([
    sectionTurns(secs.filter((s) => s.id !== fid).map((s) => ({ id: s.id, n: HOME_N[s.layout] ?? 12 })), turn),
    fid ? sql`select v.slug, v.title, v.youtube_id, v.duration_sec, v.date, v.year, v.description, v.published_at from video_section_items i join videos v on v.youtube_id = i.youtube_id and v.status = 'published' where i.section_id = ${fid} and not i.removed order by i.position limit 5000` : [],
    shelvesOf(ids, turn),
  ]);
  const node = new Map<string, VSection & { on_home: boolean; parent_id: string | null }>();
  for (const s of secs) {
    const mine = s.id === fid ? (whole as any[]) : turns.filter((i) => i.section_id === s.id); const its = once(mine.map(card));
    const up = s.parent_id ? byId.get(s.parent_id) : null;
    node.set(s.id, { id: s.id, name: s.name, slug: s.slug, intro: s.intro, layout: s.layout, color: s.color, fold: s.fold || "none", on_home: s.on_home, parent_id: s.parent_id, parent: up ? { name: up.name, slug: up.slug } : null, count: s.id === fid ? its.length : Number(mine[0]?.c || 0), items: its, playlists: shelves.filter((x) => x.section_id === s.id), children: [] });
  }
  const roots: (VSection & { on_home: boolean })[] = [];
  for (const s of secs) { const n = node.get(s.id)!; const p = s.parent_id ? node.get(s.parent_id) : null; if (p && p.id !== n.id) p.children.push(n); else roots.push(n); }
  return { roots, bySlug: new Map([...node.values()].map((n) => [n.slug, n])) };
}

/** When the database does not answer: while the site is being built an empty page is made; afterwards the error is passed on,
    so that the last good page stays instead of an empty one taking its place. */
const pause = <T,>(e: unknown, empty: T): T => { if (process.env.NEXT_PHASE === "phase-production-build") return empty; throw e; };

/** The tabs along the top of every Videos page. */
export async function getVideoNav(): Promise<VNav> {
  if (!hasDb()) return { sections: [], channels: 0, all: [] };
  try {
    // every visible section and sub-section, for the "All sections" panel
    const every = (await sql`select s.name, s.slug, s.color, s.layout, p.slug as parent, (select count(distinct v.youtube_id)::int from video_section_items i join videos v on v.youtube_id = i.youtube_id and v.status = 'published' where i.section_id = s.id and not i.removed) as count
      from video_sections s left join video_sections p on p.id = s.parent_id where not s.hidden and (p.id is null or not p.hidden) order by coalesce(p.position, s.position), s.parent_id nulls first, s.position, s.created_at`.catch(() => [])) as NavItem[];
    const [s, c] = await Promise.all([sql`select name, slug, color, layout from video_sections where not hidden and on_tabs and parent_id is null order by position, created_at`, sql`select count(*)::int as c from video_sources where kind = 'channel' and not hidden`]);
    return { sections: s as any[], channels: (c as any[])[0]?.c || 0, all: every };
  } catch (e) { return pause(e, { sections: [], channels: 0, all: [] }); }
}

/** Home: the stage, the newest, and every section marked “show on Home” with the few videos whose turn it is, in its own design. */
export type VideoHome = { turn: number; total: number; stage: VCard[]; sections: VSection[]; latest: VCard[]; channels: Shelf[] };
export async function getVideoHome(): Promise<VideoHome> {
  const none: VideoHome = { turn: 0, total: 0, stage: [], sections: [], latest: [], channels: [] };
  if (!hasDb()) return none;
  try {
    await ensureDefaultSections(); const turn = turnNow();
    const [secs, latest, channels, n] = await Promise.all([
      sectionTree(undefined, turn).then((t) => t.roots.filter((r) => r.on_home)),
      sql`select slug, title, youtube_id, duration_sec, date, year, published_at from videos where status = 'published' and youtube_id is not null order by published_at desc nulls last, created_at desc limit 12`,
      getChannels(8),
      sql`select count(distinct youtube_id)::int as c from videos where status = 'published' and youtube_id is not null`,
    ]);
    const newest = once((latest as any[]).map((r) => ({ ...card(r), date: day(r.published_at) || day(r.date) })));
    return { turn, total: (n as any[])[0]?.c || 0, stage: stageOf(secs, turn), sections: secs, latest: newest, channels };
  } catch (e) { return pause(e, none); }
}
/** The stage at another turn. */
export async function getStage(t: unknown): Promise<{ turn: number; items: VCard[] } | null> {
  if (!hasDb()) return null; const turn = asTurn(t);
  return { turn, items: stageOf((await sectionTree(undefined, turn)).roots.filter((r) => r.on_home), turn) };
}

/** One section's own tab: all its videos (or all its playlists). */
export async function getSection(slug: string): Promise<VSection | null> {
  if (!hasDb()) return null;
  for (let k = 0; k < 2; k++) { try { return (await sectionTree(slug)).bySlug.get(slug) || null; } catch { await new Promise((r) => setTimeout(r, 400)); } }
  return null;
}

export async function getChannels(limit = 200): Promise<Shelf[]> {
  if (!hasDb()) return [];
  try {
    const rows = (await sql`select s.*, (select count(*)::int from video_source_items i join videos v on v.youtube_id = i.youtube_id and v.status = 'published' where i.source_id = s.id) as c from video_sources s where s.kind = 'channel' and not s.hidden order by s.position, s.created_at limit ${limit}`) as any[];
    return rows.map((s) => ({ id: s.id, name: s.name || s.url, avatar: s.avatar, description: s.description, showAs: "channel", kind: s.kind, ref: s.ref, url: s.url, count: 0, items: [] }));
  } catch { return []; }
}

/** One channel or playlist with all its videos, in order. */
export async function getShelf(id: string): Promise<Shelf | null> {
  if (!hasDb() || !/^[0-9a-f-]{36}$/.test(id)) return null;
  for (let k = 0; k < 2; k++) { const r = await shelfOnce(id); if (r !== undefined) return r; await new Promise((res) => setTimeout(res, 400)); }
  return null;
}
async function shelfOnce(id: string): Promise<Shelf | null | undefined> {
  try {
    const s = (await sql`select * from video_sources where id = ${id}`)[0] as any; if (!s) return null;
    // a channel is only a link to YouTube: its videos are not listed here
    const rows = s.kind === "channel" ? [] : (await sql`select v.slug, v.title, v.youtube_id, v.duration_sec, v.date, v.year from video_source_items i join videos v on v.youtube_id = i.youtube_id and v.status = 'published' where i.source_id = ${id} order by i.position limit 5000`) as any[];
    return { id: s.id, name: s.name || s.url, avatar: s.avatar, description: s.description, showAs: s.show_as || "row", kind: s.kind, ref: s.ref, url: s.url, count: once(rows.map(card)).length, items: once(rows.map(card)) };
  } catch { return undefined; }
}

/** The queue a watch page follows: a section (sec=) or a channel/playlist (list=). */
export async function getQueue(o: { sec?: string; list?: string }): Promise<{ id: string; name: string; href: string; param: string; items: VCard[] } | null> {
  try { return await queueOnce(o); } catch { return null; }
}
async function queueOnce(o: { sec?: string; list?: string }): Promise<{ id: string; name: string; href: string; param: string; items: VCard[] } | null> {
  if (o.list) { const s = await getShelf(o.list); return s ? { id: s.id, name: s.name, href: `/teachings/videos/list/${s.id}`, param: `list=${s.id}`, items: s.items } : null; }
  if (!o.sec || !hasDb()) return null;
  // only the list itself: the rest of the section's page is not needed beside a video
  const rows = (await sql`select s.id as sid, s.name as sname, v.slug, v.title, v.youtube_id, v.duration_sec, v.date, v.year from video_sections s left join video_section_items i on i.section_id = s.id and not i.removed left join videos v on v.youtube_id = i.youtube_id and v.status = 'published' where s.slug = ${o.sec} and not s.hidden order by i.position limit 5000`) as any[];
  return rows.length ? { id: rows[0].sid, name: rows[0].sname, href: `/teachings/videos/s/${o.sec}`, param: `sec=${o.sec}`, items: once(rows.filter((r) => r.youtube_id).map(card)) } : null;
}
/** Where a video belongs when its address does not say: the first section it is in, so that something always follows it. */
export async function homeOf(yt: string): Promise<{ sec?: string; list?: string } | null> {
  if (!hasDb() || !yt) return null;
  try {
    const r = (await sql`select s.slug as sec, null::uuid as list, s.position from video_section_items i join video_sections s on s.id = i.section_id left join video_sections p on p.id = s.parent_id where i.youtube_id = ${yt} and not i.removed and not s.hidden and not coalesce(p.hidden, false)
      union all select null, x.id, s.position from video_source_items i join video_sources x on x.id = i.source_id and x.kind = 'playlist' and not x.hidden join video_sections s on s.id = x.section_id and not s.hidden where i.youtube_id = ${yt} order by position limit 1`)[0] as any;
    return r ? (r.sec ? { sec: r.sec } : { list: r.list }) : null;
  } catch { return null; }
}

export async function searchVideos(q: string): Promise<VCard[]> {
  if (!hasDb() || !q.trim()) return [];
  const words = q.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
  try {
    const rows = (await sql`select slug, title, youtube_id, duration_sec, date, year from videos where status = 'published' and youtube_id is not null and search ilike all(${words.map((w) => `%${w}%`)}::text[]) order by coalesce(published_at, date::timestamptz) desc nulls last limit 200`) as any[];
    return rows.map(card);
  } catch { return []; }
}

/** Studio: add videos to a section without duplicates; removed ones stay removed. */
export async function addToSection(sectionId: string, ids: string[], top = false) {
  if (!ids.length) return 0;
  const have = new Set(((await sql`select youtube_id from video_section_items where section_id = ${sectionId}`) as any[]).map((r) => r.youtube_id));
  const add = [...new Set(ids)].filter((y) => !have.has(y)); if (!add.length) return 0;
  const edge = (await sql`select coalesce(min(position), 0) as lo, coalesce(max(position), 0) as hi from video_section_items where section_id = ${sectionId}`)[0] as any;
  const pos = add.map((_, i) => (top ? edge.lo - add.length + i : edge.hi + 1 + i));
  await sql`insert into video_section_items (section_id, youtube_id, position) select ${sectionId}::uuid, y, p from unnest(${add}::text[], ${pos}::int[]) as t(y, p) on conflict do nothing`;
  return add.length;
}

/* ---------- Sections that fill themselves by kind ---------- */
/** Kinds of video, and the section each starts in. */
export const KIND_SECTIONS: { name: string; kinds: string[]; layout: string; color: string }[] = [
  { name: "Shorts", kinds: ["short", "daily-diary"], layout: "shorts", color: "rose" },
  { name: "Lectures", kinds: ["lecture"], layout: "featured", color: "saffron" },
  { name: "Kīrtanas", kinds: ["kirtan"], layout: "row", color: "teal" },
  { name: "Festivals", kinds: ["festival"], layout: "spotlight", color: "indigo" },
  { name: "Darśanas", kinds: ["darshan"], layout: "row", color: "gold" },
  { name: "Memories", kinds: ["memory"], layout: "row", color: "leaf" },
  { name: "Documentaries", kinds: ["documentary"], layout: "grid", color: "plum" },
  { name: "More videos", kinds: ["other"], layout: "grid", color: "teal" },
];
const slugOf = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Add every video of a section's kinds that is not in it yet (newest at the top). Removed ones stay removed. */
export async function feedKinds(sectionId?: string) {
  await sql`insert into video_section_items (section_id, youtube_id, position)
    select s.id, v.youtube_id, (select coalesce(min(position), 0) from video_section_items x where x.section_id = s.id) - row_number() over (partition by s.id order by coalesce(v.published_at, v.date::timestamptz) asc nulls first, v.created_at asc)
    from video_sections s join (select distinct on (youtube_id) * from videos where youtube_id is not null order by youtube_id, created_at) v on v.kind = any(s.kinds)
    where cardinality(s.kinds) > 0 and (${sectionId ?? null}::uuid is null or s.id = ${sectionId ?? null}::uuid)
      and not exists (select 1 from video_section_items i where i.section_id = s.id and i.youtube_id = v.youtube_id)
    on conflict do nothing`;
}

/** The first time, start with one section for each kind of video there is — so the page is organised at once. Done only once; after that the Studio decides. */
export async function ensureDefaultSections() {
  const done = (await sql`select 1 from settings where key = 'video_sections_seeded'`).length;
  if (!done) {
    const have = (await sql`select count(*)::int as c from video_sections`)[0] as any;
    if (!have.c) {
      const kinds = new Set(((await sql`select distinct kind from videos where youtube_id is not null`) as any[]).map((r) => r.kind));
      let pos = 0;
      for (const k of KIND_SECTIONS) if (k.kinds.some((x) => kinds.has(x))) await sql`insert into video_sections (name, slug, layout, color, position, kinds) values (${k.name}, ${slugOf(k.name)}, ${k.layout}, ${k.color}, ${pos++}, ${k.kinds}) on conflict (slug) do nothing`;
    }
    await sql`insert into settings (key, value) values ('video_sections_seeded', 'true'::jsonb) on conflict (key) do nothing`;
  }
  await feedKinds();
}
