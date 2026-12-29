import { sql } from "@/lib/db";
import { fold } from "./text";

/** One diary page in one more language. Kept in the translations table (entity “diary”); English stays with the page itself. */
export type DiaryTr = { lang: string; title: string | null; text: string; translator: string | null; status: string };
const toBlocks = (t: string) => t.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((text) => ({ type: "paragraph", content: [{ type: "text", text, styles: {} }] }));
const toText = (b: any) => (Array.isArray(b) ? b : []).map((x) => (Array.isArray(x?.content) ? x.content.map((c: any) => c?.text || "").join("") : String(x?.content || ""))).filter(Boolean).join("\n\n");
const shape = (r: any): DiaryTr => ({ lang: r.lang, title: r.title, text: toText(r.blocks), translator: r.translator, status: r.status });

export async function diaryTranslations(entryId: string, all = false): Promise<DiaryTr[]> {
  return ((await sql`select lang, title, blocks, translator, status from translations where entity = 'diary' and entity_id = ${entryId}::uuid and (${all} or status = 'published') order by lang`) as any[]).map(shape);
}
export async function saveDiaryTranslation(entryId: string, t: DiaryTr) {
  const blocks = JSON.stringify(toBlocks(t.text)); const status = t.status === "published" ? "published" : "draft";
  await sql`insert into translations (entity, entity_id, lang, title, blocks, status, translator, search)
    values ('diary', ${entryId}::uuid, ${t.lang}, ${t.title || null}, ${blocks}::jsonb, ${status}, ${t.translator || null}, ${fold([t.title, t.text].filter(Boolean).join(" "))})
    on conflict (entity, entity_id, lang) do update set title = excluded.title, blocks = excluded.blocks, status = excluded.status, translator = excluded.translator, search = excluded.search, updated_at = now()`;
}
export async function deleteDiaryTranslation(entryId: string, lang: string) { await sql`delete from translations where entity = 'diary' and entity_id = ${entryId}::uuid and lang = ${lang}`; }
