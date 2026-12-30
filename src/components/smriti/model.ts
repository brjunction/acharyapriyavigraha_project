/** Smṛti Bhavan: everything kept in remembrance of Śrīla Gurudeva, in one place. One list of things, which can be
    arranged by kind, by year and by place, and searched as a whole. */
import type { Track } from "@/components/providers";
import type { Img } from "@/lib/archive/config";

export type GroupId = "photographs" | "diary" | "letters" | "books" | "lectures" | "kirtans" | "films" | "pastimes" | "memories" | "glorifications" | "vyasa-puja" | "disciples" | "belongings" | "places" | "life";
export type Layout = "photos" | "rows" | "covers" | "voices" | "names" | "objects" | "places" | "moments" | "films" | "quotes" | "diary" | "letters";
/** One smṛti: title, line under it, address; then its picture, words, year and place, and its recording. */
export type Smriti = { t: string; s?: string; h: string; img?: string; q?: string; y?: number; p?: string; out?: 1; rec?: [slug: string, url: string, sec: number]; /** a photograph, whole */ photo?: Img };
export type Group = { id: GroupId; title: string; layout: Layout; href: string; all: string; items: Smriti[]; total: number; note?: string };
export type Album = { slug: string; title: string; n: number };
export type Era = { title: string; from: number; to: number };
export type Collection = { groups: Group[]; albums: Album[]; eras: Era[]; /** what stands on the first screen */ ribbon: { img: string; r: number; h: string; alt: string }[] };

/** Things that came after 9 February 1996 stand together at the end of the years. */
export const AFTER = 9999;
/** How many of each stand on the page before “Show all”. */
export const FIRST: Record<Layout, number> = { photos: 16, rows: 8, covers: 8, voices: 6, names: 24, objects: 12, places: 9, moments: 8, films: 6, quotes: 4, diary: 6, letters: 6 };
export const trackOf = (e: Smriti): Track | undefined => (e.rec ? { slug: e.rec[0], title: e.t, subtitle: e.s || "", duration: e.rec[2], url: e.rec[1], href: e.h } : undefined);

/** The six chapters, each with a photograph of its own, and what belongs to it. */
export const CHAPTERS: { title: string; line: string; img: string; r: number; parts: [GroupId, string][] }[] = [
  { title: "Photographs", line: "Portraits, festivals, travels and quiet moments", img: "/photos/gallery/small/18.webp", r: 1415 / 2000, parts: [["photographs", "Photographs and albums"]] },
  { title: "His diary, letters and books", line: "What he wrote, and what was written to him", img: "/photos/gallery/small/114.webp", r: 1418 / 2000, parts: [["diary", "Diary"], ["letters", "Letters"], ["books", "Books"]] },
  { title: "His voice", line: "Hari-kathā and kīrtana, recorded as he spoke and sang", img: "/photos/gallery/small/119.webp", r: 1413 / 2000, parts: [["lectures", "Lectures"], ["kirtans", "Kīrtanas"], ["films", "Films"]] },
  { title: "Those who remember him", line: "Told, written and offered by devotees", img: "/photos/gallery/small/191.webp", r: 962 / 1489, parts: [["pastimes", "Pastimes"], ["memories", "Memories"], ["glorifications", "Glorifications"], ["vyasa-puja", "Vyāsa-pūjā"], ["disciples", "Disciples"]] },
  { title: "His belongings and places", line: "Where he lived and served, and what he used", img: "/photos/gallery/small/54.webp", r: 1006 / 1300, parts: [["places", "Places"], ["belongings", "Belongings"]] },
  { title: "His life", line: "From Jagannāthapura to Śrīdhāma Māyāpur", img: "/photos/gallery/small/42.webp", r: 1307 / 2000, parts: [["life", "Life, moment by moment"]] },
];
/** Addresses that were given out when the page still had rooms. */
export const OLD: Record<string, GroupId> = { portraits: "photographs", writing: "diary", listening: "lectures", remembrance: "memories", samadhi: "life" };
