import { sql } from "./db";

/* Recently deleted. Before anything is deleted in the Studio, the whole record (and what lies inside it) is kept in audit_log
   as JSON for 60 days, and can be brought back from Studio → Recently deleted. The copy is made inside the database, so even
   a long book does not travel. Table names come only from the lists below, never from a request. */
export const KEEP_DAYS = 60;
const TITLE: Record<string, string> = {
  audios: "title", videos: "title", articles: "title", excerpts: "coalesce(nullif(title, ''), left(text, 90))", books: "title", book_nodes: "title", magazines: "title", magazine_issues: "coalesce(title, number, slug)",
  archive_items: "title", diary_entries: "coalesce(title, date::text, date_note, 'Diary page')", life_events: "title", life_eras: "title", calendar_events: "title", announcements: "title", media: "filename", pages: "title", db_rows: "title",
};
/** What lies inside a record and is deleted with it. */
const INSIDE: Record<string, [table: string, key: string][]> = {
  books: [["book_nodes", "book_id"]], magazines: [["magazine_issues", "magazine_id"]], pages: [["page_versions", "page_id"]],
};
/** Chapters inside chapters, pages inside pages: the whole branch is kept. */
const TREE = new Set(["book_nodes", "pages"]);
/** Other records that only point at this one lose that link when it goes. The links are noted, and tied again when it returns. */
const POINTS: Record<string, [table: string, key: string, where: string][]> = {
  audios: [["videos", "audio_id", "l.audio_id = x.id"], ["excerpts", "audio_id", "l.audio_id = x.id"]],
  magazine_issues: [["articles", "issue_id", "l.issue_id = x.id"]],
  magazines: [["articles", "issue_id", "l.issue_id in (select i.id from magazine_issues i where i.magazine_id = x.id)"]],
};
const known = (t: string) => t in TITLE;

export async function toTrash(table: string, ids: string[], userId: string | null) {
  if (!known(table) || !ids.length) return;
  const inside = (INSIDE[table] || []).map(([t, k]) => `'${t}', coalesce((select jsonb_agg(to_jsonb(c)) from ${t} c where c.${k} = x.id), '[]'::jsonb)`);
  if (TREE.has(table)) inside.push(`'${table}', coalesce((with recursive b as (select k.* from ${table} k where k.parent_id = x.id union all select k.* from ${table} k join b on k.parent_id = b.id) select jsonb_agg(to_jsonb(b)) from b), '[]'::jsonb)`);
  const points = (POINTS[table] || []).map(([t, k, w]) => `'${t}.${k}', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'to', l.${k})) from ${t} l where ${w}), '[]'::jsonb)`);
  await sql.query(`insert into audit_log (user_id, action, entity, entity_id, meta)
    select $2::uuid, 'trash', '${table}', x.id::text, jsonb_build_object('title', ${TITLE[table].replace(/\b(title|text|number|slug|date_note|filename)\b/g, "x.$1").replace(/\bdate::text/, "x.date::text")}, 'row', to_jsonb(x), 'inside', jsonb_build_object(${inside.join(", ")}), 'points', jsonb_build_object(${points.join(", ")}))
    from ${table} x where x.id = any($1::uuid[])`, [ids, userId]);
}

export async function listTrash() {
  await sql`delete from audit_log where action = 'trash' and created_at < now() - make_interval(days => ${KEEP_DAYS})`;
  return await sql`select l.id, l.entity, l.entity_id, l.meta->>'title' as title, l.meta->'row'->>'kind' as kind, l.meta->'row'->>'collection' as collection, l.created_at, coalesce(nullif(u.name, ''), u.email) as by
    from audit_log l left join users u on u.id = l.user_id where l.action = 'trash' order by l.created_at desc, l.id desc limit 500`;
}

/** Puts a record back as it was. References to things that no longer exist are left empty rather than failing. */
export async function restore(id: string): Promise<{ title: string; entity: string } | null> {
  const l = (await sql`select entity, meta->>'title' as title, (select array_agg(k) from jsonb_object_keys(meta->'inside') k) as inside from audit_log where id = ${id} and action = 'trash'`)[0] as any; if (!l || !known(l.entity)) return null;
  const put = (t: string, from: string) => {
    const orphan = t === "articles" ? `|| jsonb_build_object('issue_id', (select i.id from magazine_issues i where i.id::text = r->>'issue_id'))`
      : t === "videos" || t === "excerpts" ? `|| jsonb_build_object('audio_id', (select a.id from audios a where a.id::text = r->>'audio_id'))`
      : t === "media" || t === "pages" ? `|| jsonb_build_object('created_by', (select u.id from users u where u.id::text = r->>'created_by'), 'updated_by', (select u.id from users u where u.id::text = r->>'updated_by'))`
      : t === "page_versions" ? `|| jsonb_build_object('saved_by', (select u.id from users u where u.id::text = r->>'saved_by'))` : "";
    return `insert into ${t} select (jsonb_populate_record(null::${t}, r ${orphan})).* from ${from} on conflict do nothing returning 1`;
  };
  const src = `(select meta->'row' as r from audit_log where id = $1) q`;
  const done = await sql.query(l.entity === "db_rows"
    ? `insert into db_rows (id, db_id, slug, title, data, status, position, seo, created_at, updated_at, blocks) select p.id, p.db_id, p.slug, p.title, p.data, p.status, p.position, p.seo, p.created_at, p.updated_at, p.blocks from ${src}, jsonb_populate_record(null::db_rows, r) p on conflict do nothing returning 1`
    : put(l.entity, src), [id]);
  if (!done.length) return null;
  for (const t of (l.inside || []) as string[]) if (known(t) || t === "page_versions") {
    // parents before children: a branch is stored from the top down, and one statement checks its links at the end
    await sql.query(put(t, `(select e as r from audit_log, jsonb_array_elements(meta->'inside'->'${t}') e where id = $1) q`), [id]);
  }
  for (const [t, k] of POINTS[l.entity] || []) await sql.query(`update ${t} t set ${k} = (e->>'to')::uuid from audit_log, jsonb_array_elements(coalesce(meta->'points'->'${t}.${k}', '[]'::jsonb)) e where audit_log.id = $1 and t.id::text = e->>'id' and t.${k} is null`, [id]);
  await sql`delete from audit_log where id = ${id}`;
  return { title: l.title, entity: l.entity };
}
