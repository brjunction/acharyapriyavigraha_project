/* Pictures of an issue's pages, made once from its PDF, so an issue opens at once and its pages turn without waiting.
   - Issues already on the site when this was made: files under public/issues/<first 8 letters of the file id>/.
   - Issues added in the Studio since: kept with the pictures (media), their list in magazine_issues.pages.
   An issue without them still opens, straight from its PDF. */
export type IssuePages = { w: number; h: number; pages: string[]; thumbs: string[]; mids?: string[] };
/** The first page alone, for a link to the issue: it is fetched when the pointer comes to the link, so the issue opens on a finished page. */
export type FirstPage = { src: string; srcSet: string };
export function firstPage(pdfUrl: string | null, kept: any): FirstPage | null { const x = issuePages(pdfUrl, kept); return x?.mids ? { src: x.pages[0], srcSet: srcSetOf(x, 0) } : null; }
export const srcSetOf = (x: IssuePages, i: number) => `${x.mids![i]} ${x.mids![i].endsWith("w=960") ? 960 : 800}w, ${x.pages[i]} ${x.w}w`;
/** What the Studio sends, checked: only pictures kept on this site. */
export function cleanPages(x: any) { return x && typeof x.pdf === "string" && Array.isArray(x.pages) && x.pages.length <= 80 && x.pages.every((p: any) => /^\/api\/media\/[0-9a-f-]{36}$/.test(p)) ? { pdf: x.pdf, w: Number(x.w) || 1200, h: Number(x.h) || 1600, pages: x.pages } : null; }
const MADE: Record<string, [n: number, w: number, h: number]> = {
  "19010b83-b8a1-424b-b649-e7ccee0fe687": [14, 1200, 1616],
  "5659f337-e5bb-46dd-9704-1673d40c7bfe": [12, 1200, 1616],
  "638f8883-53af-4bdb-b74f-ca5d34844f6d": [15, 1200, 1616],
  "80611e31-c58e-46c3-8209-6d824bf3b607": [12, 1200, 1616],
  "9f6dd853-30f0-46f8-b3fe-fe8a0e152751": [19, 1200, 1616],
  "a04f618c-3730-4e39-8b3d-9981a1199dcb": [13, 1200, 1616],
  "a749a5c2-1bcb-481b-857b-41c57e143cc9": [4, 1200, 1616],
};
export function issuePages(pdfUrl: string | null, kept: any): IssuePages | null {
  const id = /^\/api\/files\/([0-9a-f-]{36})$/.exec(pdfUrl || "")?.[1];
  // pictures belong to one file: when the PDF is replaced, the old ones are no longer used
  if (kept && kept.pdf === pdfUrl && Array.isArray(kept.pages) && kept.pages.length) return { w: Number(kept.w) || 1200, h: Number(kept.h) || 1600, pages: kept.pages, thumbs: kept.pages.map((p: string) => `${p}?w=160`), mids: kept.pages.map((p: string) => `${p}?w=960`) };
  const m = id ? MADE[id] : undefined; if (!m) return null; const dir = `/issues/${id!.slice(0, 8)}`;
  return { w: m[1], h: m[2], pages: Array.from({ length: m[0] }, (_, i) => `${dir}/${i + 1}.webp`), thumbs: Array.from({ length: m[0] }, (_, i) => `${dir}/t${i + 1}.webp`), mids: Array.from({ length: m[0] }, (_, i) => `${dir}/m${i + 1}.webp`) };
}
