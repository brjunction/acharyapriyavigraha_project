/* Two plain questions about every article, asked in the Studio and answered on the website:
   whose words are these (ORIGINS), and what is the article made from (MADE).
   His own words are always kept apart from what others have written about him. */

/** Whose words they are: the four shelves of the Articles page. Kept in articles.origin. */
export const ORIGINS = [
  ["gurudeva", "His own words", "Śrīla Gurudeva’s own words, compiled from his lectures and books. Each one names its source."],
  ["guru-maharaja", "Śrīla Guru Mahārāja", "Written or spoken by Śrīla Haladhara Swāmī Guru Mahārāja, the founder of Taptajīvanam."],
  ["taptajivanam", "Taptajīvanam", "Told by the devotees of this archive, in their own words."],
  ["devotees", "Other writers", "By disciples, devotees and scholars who write from outside this archive."],
] as const;
export type Origin = (typeof ORIGINS)[number][0];
export const isOrigin = (x: unknown): x is Origin => ORIGINS.some((o) => o[0] === x);
export const ORIGIN_NAME = Object.fromEntries(ORIGINS.map(([k, l]) => [k, l])) as Record<Origin, string>;
/** The author's name each shelf begins with; Other writers are always named. */
export const ORIGIN_AUTHOR: Record<Origin, string> = { gurudeva: "Śrīla Gurudeva", "guru-maharaja": "Śrīla Haladhara Swāmī Guru Mahārāja", taptajivanam: "Taptajīvanam", devotees: "" };
export const ORIGIN_PIC: Record<Origin, string | null> = { gurudeva: "/photos/gurudeva-portrait.webp", "guru-maharaja": "/photos/haladhara-sm.webp", taptajivanam: "/brand/tab-192.png", devotees: null };

/** What an article is made from. Kept in articles.made.from. */
export const MADE = [
  ["lecture", "A lecture", "From a recording or its transcription"],
  ["book", "A book", "From one of the books"],
  ["accounts", "Published accounts", "Retold from what others have published"],
  ["original", "An original piece", "Written for this place"],
] as const;
export type MadeFrom = (typeof MADE)[number][0];
export const isMade = (x: unknown): x is MadeFrom => MADE.some((m) => m[0] === x);

/** One lecture or book behind an article. `id` or `slug` lead to it on this website; without them it is only named. */
export type Source = { kind: "lecture" | "book"; id?: string | null; slug?: string | null; node?: string | null; title: string; place?: string | null };
export type Made = { from: MadeFrom | null; compiler: string | null; sources: Source[] };
const str = (x: unknown, n = 300) => (typeof x === "string" ? x.trim().slice(0, n) || null : null);
const uuid = (x: unknown) => (typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x) ? x : null);
/** Whatever is stored or sent, made safe and whole. */
export function toMade(x: any): Made {
  const list = Array.isArray(x?.sources) ? x.sources : [];
  return { from: isMade(x?.from) ? x.from : null, compiler: str(x?.compiler, 120), sources: list.slice(0, 20).map((s: any): Source => ({ kind: s?.kind === "book" ? "book" : "lecture", id: uuid(s?.id), slug: str(s?.slug, 200), node: uuid(s?.node), title: str(s?.title) || "", place: str(s?.place, 120) })).filter((s: Source) => s.title) };
}
/** His words may be published only with a named source. */
export const lacksSource = (a: { origin?: string | null; made?: any; source?: string | null }) => a.origin === "gurudeva" && !toMade(a.made).sources.length && !a.source;
