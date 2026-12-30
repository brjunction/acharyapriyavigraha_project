import { sql } from "@/lib/db";
import { guard, json } from "@/lib/api";
import { fold } from "@/lib/content/text";
import { COLLECTIONS } from "@/lib/archive/config";

/** Search everything in the Studio (Ctrl K): one query over all sections, best matches first. Each answer opens that very item. */
export async function GET(req: Request) {
  const g = await guard("viewer"); if ("res" in g) return g.res;
  const q = fold(new URL(req.url).searchParams.get("q")).replace(/[%_\\]/g, " ").trim(); if (q.length < 2) return json([]);
  const words = q.split(" ").filter(Boolean).slice(0, 6).map((w) => `%${w}%`); const t = q.split(" ")[0] + "%", whole = `%${q}%`;
  const one = (k: string, table: string, title: string, sub: string, extra = "null") => `(select '${k}' as k, id::text as id, ${title} as title, ${sub} as sub, ${extra} as x, status, (case when search like $2 then 2 else 0 end) + (case when search like $3 then 1 else 0 end) as score from ${table} where search like all($1::text[]) order by score desc, updated_at desc limit 6)`;
  const rows = await sql.query([
    one("audio", "audios", "title", "concat_ws(' · ', coalesce(date::text, date_note), place)", "kind"),
    one("video", "videos", "title", "concat_ws(' · ', coalesce(date::text, year::text), place, channel)"),
    one("article", "articles", "title", "author"),
    one("quote", "excerpts", "coalesce(nullif(title, ''), left(text, 90))", "source"),
    one("diary", "diary_entries", "coalesce(title, date::text, date_note, 'Diary page')", "concat_ws(' · ', date::text, place)"),
    one("event", "life_events", "title", "concat_ws(' · ', year::text, place)"),
    one("archive", "archive_items", "title", "concat_ws(' · ', person, coalesce(year::text, date_label), place)", "collection"),
    `(select 'book', id::text, title, author, null, status, 1 from books where translate(lower(title || ' ' || coalesce(author, '')), 'āīūṛṝḷṅñṭḍṇśṣṁḥ', 'aiurrlnntdnssmh') like all($1::text[]) limit 6)`,
  ].join(" union all ") + " order by score desc", [words, t, whole]) as any[];
  const NAME: Record<string, string> = { audio: "Audio lecture", video: "Video", article: "Article", quote: "Quote", diary: "Diary page", event: "Life timeline", book: "Book" };
  const HREF: Record<string, string> = { audio: "/admin/audio?edit=", video: "/admin/videos?edit=", article: "/admin/articles?edit=", quote: "/admin/compilations?edit=", diary: "/admin/diary?edit=", event: "/admin/timeline?edit=", book: "/admin/books/" };
  return json(rows.map((r) => {
    const song = r.k === "audio" && (r.x === "kirtan" || r.x === "bhajan");
    return { id: r.id, title: r.title, sub: r.sub || "", kind: song ? (r.x === "kirtan" ? "Kīrtana" : "Bhajana") : r.k === "archive" ? COLLECTIONS[r.x]?.label || "Archive" : NAME[r.k], icon: song ? "song" : r.k, live: r.status === "published", href: song ? `/admin/kirtans?edit=${r.id}` : r.k === "archive" ? `/admin/archive/${r.x}?edit=${r.id}` : HREF[r.k] + r.id };
  }));
}
