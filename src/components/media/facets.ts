/* What the media libraries can be narrowed by, and how dates, lengths and verses are written. Shared by the audio, kīrtana and video libraries. */
import type { Lecture } from "@/lib/data";

export type MediaItem = Lecture & { thumb?: string; singer?: string; author?: string; song?: string; video?: boolean };
export type Mode = "audio" | "kirtan" | "video";
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const BOOK: Record<string, string> = { SB: "Śrīmad-Bhāgavatam", BG: "Bhagavad-gītā", CC: "Caitanya-caritāmṛta", BS: "Brahma-saṁhitā", NOI: "Nectar of Instruction", ISO: "Śrī Īśopaniṣad" };
export const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** A filter is a tree: each item gives its path (e.g. India › Bhubaneswar). Choosing a branch keeps everything under it. */
export type Facet = { k: string; title: string; open?: boolean; get: (l: MediaItem) => string[] | null; label?: (path: string[]) => string; order?: (a: string, b: string, depth: number) => number };
export const num = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
export function scripturePath(s?: string): string[] | null {
  if (!s) return null; const [b, a, c] = s.split(" ");
  if (b === "CC") { const [ch] = (c || "").split("."); return ["CC", a || "—", ...(ch ? [ch] : [])]; }
  if (!BOOK[b]) return ["Other"];
  const [x, y] = (a || "").split("."); return b === "SB" ? ["SB", ...(x ? [x] : []), ...(y ? [y] : [])] : [b, ...(x ? [x] : [])];
}
export const scrLabel = (p: string[]) => { const [b] = p; if (p.length === 1) return BOOK[b] || "Other scriptures"; if (b === "CC") return p.length === 2 ? `${p[1]}-līlā` : `Chapter ${p[2]}`; if (b === "SB") return p.length === 2 ? `Canto ${p[1]}` : `Chapter ${p[2]}`; return `Chapter ${p[1]}`; };
export const LILA = ["Ādi", "Adi", "Madhya", "Antya"];
/** Length of a recording, in four plain groups. */
export const LENGTHS = ["Under 30 minutes", "30 minutes to 1 hour", "1 to 2 hours", "Over 2 hours"];
export const lengthOf = (sec: number): string[] | null => (!sec ? null : [sec < 1800 ? LENGTHS[0] : sec < 3600 ? LENGTHS[1] : sec < 7200 ? LENGTHS[2] : LENGTHS[3]]);

export function facetsFor(mode: Mode, items: MediaItem[]): Facet[] {
  const f: Facet[] = [
    { k: "year", title: "Year", open: true, get: (l) => (l.date ? [l.date.slice(0, 4), ...(l.date.length >= 7 ? [l.date.slice(5, 7)] : [])] : ["Undated"]), label: (p) => (p.length === 2 ? MONTHS[Number(p[1]) - 1] : p[0]), order: (a, b, d) => (d === 0 ? (a === "Undated" ? 1 : b === "Undated" ? -1 : b.localeCompare(a)) : a.localeCompare(b)) },
    { k: "place", title: "Place", open: true, get: (l) => (l.place || l.country ? [l.country || "Unknown country", ...(l.place ? [l.place] : [])] : null), order: (a, b, d) => (d === 0 ? (a === "India" ? -1 : b === "India" ? 1 : a.localeCompare(b)) : a.localeCompare(b)) },
    { k: "type", title: mode === "kirtan" ? "Kind of song" : "Type", open: true, get: (l) => (l.type ? [l.type] : null) },
    ...(mode !== "kirtan" ? [{ k: "scripture", title: "Scripture", open: true, get: (l: MediaItem) => scripturePath(l.scripture), label: scrLabel, order: (a: string, b: string, d: number) => (d === 0 ? Object.keys(BOOK).concat("Other").indexOf(a) - Object.keys(BOOK).concat("Other").indexOf(b) : d === 1 && LILA.includes(a) ? LILA.indexOf(a) - LILA.indexOf(b) : num(a, b)) }] : []),
    ...(mode === "kirtan" ? [{ k: "song", title: "Song", get: (l: MediaItem) => (l.song ? [l.song] : null) }, { k: "author", title: "Written by", get: (l: MediaItem) => (l.author ? [l.author] : null) }, { k: "singer", title: "Sung by", get: (l: MediaItem) => (l.singer ? [l.singer] : null) }] : []),
    { k: "series", title: mode === "video" ? "Channel / series" : "Series", get: (l) => (l.series ? [l.series] : null) },
    { k: "topic", title: "Topic", get: (l) => (l.topics?.length ? l.topics.map((t) => t) : null) },
    { k: "language", title: "Language", get: (l) => (l.languages?.length ? [l.languages[0]] : null) },
    { k: "length", title: "Length", open: true, get: (l) => lengthOf(l.duration), order: (a, b) => LENGTHS.indexOf(a) - LENGTHS.indexOf(b) },
  ];
  return f.filter((x) => items.some((l) => x.get(l)));
}
/** Topics are many values per item; every other facet is one path. */
export const paths = (fc: Facet, l: MediaItem): string[][] => { const v = fc.get(l); if (!v) return []; return fc.k === "topic" ? v.map((t) => [t]) : [v]; };
export const under = (p: string[], sel: string[]) => sel.every((s, i) => p[i] === s);

export const SORTS = [["new", "Newest first"], ["old", "Oldest first"], ["title", "Title A–Z"], ["long", "Longest first"], ["short", "Shortest first"]] as const;
export const GROUPS = [["none", "No grouping"], ["year", "By year"], ["place", "By place"], ["scripture", "By scripture"]] as const;
export const dur = (s: number) => (!s ? "" : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
export const date = (d: string) => { if (!d) return "Undated"; const [y, m, dd] = d.split("-").map(Number); return dd ? `${dd} ${MONTHS[m - 1].slice(0, 3)} ${y}` : m ? `${MONTHS[m - 1].slice(0, 3)} ${y}` : String(y); };
