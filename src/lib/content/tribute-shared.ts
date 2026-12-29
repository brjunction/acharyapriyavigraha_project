import type { Occasion } from "./films";
export type RoomKey = "pastimes" | "memories" | "glorifications" | "vyasa-puja";
export type Entry = {
  id: string; room: RoomKey; kind: "offering" | "poem" | "article" | "book" | "own" | "film" | "audio" | "memory" | "account";
  title: string; by?: string | null; role?: string | null; year: number | null; when?: string | null; place?: string | null; text: string | null;
  face?: string | null; img: string | null; lang?: string | null; occasion: Occasion; group?: string; href: string; out?: boolean; src?: string | null; first?: boolean;
};
export const FRONT = "/gurudeva/pastimes-and-glorifications";
export const ROOMS: { key: RoomKey; href: string; title: string; line: string; text: string }[] = [
  { key: "pastimes", href: "/gurudeva/pastimes", title: "Pastimes", line: "Told on film and in writing", text: "Pastimes of Śrīla Gurudeva, told on film and in writing by those who love to speak of him." },
  { key: "memories", href: "/gurudeva/memories", title: "Memories", line: "In the words of those who knew him", text: "Those who knew Śrīla Gurudeva remember his words, his moods and the days they spent with him." },
  { key: "glorifications", href: "/gurudeva/glorifications", title: "Glorifications", line: "By his disciples, godbrothers and Vaiṣṇavas", text: "Disciples, godbrothers and Vaiṣṇavas of many lands glorify Śrīla Gurudeva, on his disappearance day and on other occasions." },
  { key: "vyasa-puja", href: "/gurudeva/vyasa-puja", title: "Vyāsa-pūjā", line: "Letters, offerings, poems and festivals, year by year", text: "Every year, on the day of his appearance, devotees worship Śrīla Gurudeva and offer him their words. Their letters, poems and articles are kept here, with films of the festivals." },
];
/** Publishers and sites are not offered where one chooses a devotee. */
export const isPerson = (n?: string | null): n is string => !!n && !/taptaj|sambada|publications|^the followers/i.test(n);
export const roomOf = (k: string) => ROOMS.find((r) => r.key === k)!;
export const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const HEAD = /^(HH|HG|Dr\.?|Swami BV|Sripad|His Holiness|Her Grace|His Grace|The)\s+/i;
/** For sorting and for the letters in the circle: the name without its titles. */
export const bare = (n: string) => n.replace(HEAD, "");
export const letters = (n: string) => bare(n).split(/\s+/).filter((x) => x && !/^(das|dasa|dasi|devi|swami|maharaja|prabhu|and|of)$/i.test(x)).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
