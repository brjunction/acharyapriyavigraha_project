import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { BOOK_LANGS } from "@/lib/content/book-langs";
import { deleteDiaryTranslation, diaryTranslations, saveDiaryTranslation } from "@/lib/content/diary-translations";

type P = { params: Promise<{ id: string }> };
const entry = async (id: string) => (await sql`select id::text, slug from diary_entries where id::text = ${id}`)[0] as { id: string; slug: string } | undefined;
const fresh = (slug: string) => { revalidatePath("/gurudeva/diaries"); revalidatePath(`/gurudeva/diaries/${slug}`); };

/** One diary page in other languages: GET lists them, PUT saves one, DELETE { lang } removes one. */
export async function GET(_: Request, { params }: P) { const g = await guard("viewer"); if ("res" in g) return g.res; const e = await entry((await params).id); return e ? json(await diaryTranslations(e.id, true)) : fail("Not found", 404); }
export async function PUT(req: Request, { params }: P) {
  const g = await guard("editor"); if ("res" in g) return g.res; const e = await entry((await params).id); if (!e) return fail("Not found", 404);
  const b = await req.json(); const lang = String(b.lang || ""); const text = String(b.text || "").trim();
  if (lang === "en") return fail("The English translation is written in the page itself."); if (!BOOK_LANGS.some((l) => l[0] === lang)) return fail("Choose the language."); if (!text) return fail("Write or paste the translation first.");
  await saveDiaryTranslation(e.id, { lang, text, title: String(b.title || "").trim() || null, translator: String(b.translator || "").trim() || null, status: b.status });
  fresh(e.slug); return json(await diaryTranslations(e.id, true));
}
export async function DELETE(req: Request, { params }: P) {
  const g = await guard("editor"); if ("res" in g) return g.res; const e = await entry((await params).id); if (!e) return fail("Not found", 404);
  await deleteDiaryTranslation(e.id, String((await req.json()).lang || "")); fresh(e.slug); return json(await diaryTranslations(e.id, true));
}
