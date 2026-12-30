import { LIFE_BOOK } from "@/lib/content/life-book";
import { cmsOverride } from "@/lib/cms/render";
import { TeachingsHub } from "@/components/hub/teachings";
import { getMenus } from "@/lib/menus-server";
import { wordsFor } from "@/lib/content/his-words";
import { sql, hasDb } from "@/lib/db";

export const metadata = { title: "His Teachings" };
export const revalidate = 600;

export default async function Page() {
  const cms = await cmsOverride('/teachings'); if (cms) return cms;
  // real counts only (no figure is shown when it cannot be read)
  const n = async (q: Promise<any[]>) => { try { return Number((await q)[0]?.n) || 0; } catch { return 0; } };
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const [books, lectures, videos, songs, covers, menus, words] = await Promise.all([
    ...(hasDb() ? [n(sql`select count(*)::int n from books where status = 'published' and library = 'main' and slug <> ${LIFE_BOOK.slug}`), n(sql`select count(*)::int n from audios where status = 'published' and kind not in ('kirtan','bhajan')`), n(sql`select count(*)::int n from videos where status = 'published'`), n(sql`select count(*)::int n from audios where status = 'published' and kind in ('kirtan','bhajan')`)] as const : [0, 0, 0, 0] as const),
    hasDb() ? sql`select cover_url from books where status = 'published' and library = 'main' and cover_url is not null and slug <> ${LIFE_BOOK.slug} order by position, title limit 3`.then((r) => r.map((x) => x.cover_url as string)).catch(() => []) : [],
    getMenus(), wordsFor(now.getMonth() + 1, now.getDate()),
  ]);
  return <TeachingsHub groups={menus.find((m) => m.key === "teachings")?.groups ?? []} counts={{ books: books + 1, lectures, videos, songs }} covers={[LIFE_BOOK.cover_url, ...covers]} words={words[0]} />;
}
