/** What stands and hangs in the 3D house: his photographs, films, books and letters. Photographs are named by their
    numbers in the gallery; their captions come from the gallery itself, so a correction there appears here. */
import { sql, hasDb } from "@/lib/db";
import type { Img, Item } from "@/lib/archive/config";
import type { Film } from "@/lib/content/films";
import type { RoomId, Row, Thing } from "./model";

const dot = (...x: (string | null | undefined)[]) => [...new Set(x.filter(Boolean))].join(" · ");
/** The best photographs, chosen by eye, in the order of the places of house.json. */
const WALLS: [RoomId, string, number[]][] = [
  ["portraits", "tall", [61, 18, 212, 71, 184, 206, 6, 152, 75, 150, 47, 193]], ["portraits", "end", [111, 172, 88, 141]],
  ["places", "w", [219, 13, 27, 33, 35]], ["places", "n", [14, 23, 101, 64, 102, 58]], ["places", "e", [125, 254, 120, 122, 265]], ["places", "s", [133, 132, 146, 54]],
  ["belongings", "b", [34, 113, 118, 123, 119, 142, 77]], ["writing", "wall", [128, 39, 189]], ["writing", "wall2", [114]],
  ["remembrance", "r", [8, 226, 162, 174, 51]], ["remembrance", "big", [129]], ["remembrance", "r2", [191]],
  ["samadhi", "life", [29, 25, 42, 210, 117, 243, 53, 234, 164, 85]],
];
/** Things that can be seen in his photographs. The models in the room are made after them, and say so. */
const MODELS: [string, string][] = [
  ["Walking stick", "The stick in his hands in the photograph on the wall."], ["Spectacles", "The black spectacles he wears in the photograph on the wall."], ["Book-stand", "The folding wooden stand that holds the book before him as he speaks."],
  ["Microphone", "The microphone before him in the photograph on the wall."], ["Sandals", "The sandals under his table in the photograph on the wall."], ["Bead bag", "The cloth bag for chanting beads, in his hand in the photograph on the wall."], ["Pen and book", "He is signing a book in the photograph on the wall."],
];

/** Excerpts of his own talks, from the site's Videos. */
export async function ownFilms(): Promise<Film[]> {
  if (!hasDb()) return [];
  try { return (await sql`select distinct on (youtube_id) slug, title, youtube_id, channel, coalesce(year, extract(year from date)::int) as year from videos where status = 'published' and youtube_id is not null and channel in ('Video Excerpts', 'Gour Govinda Swami - Taptajivanam') and title ~* 'sri srimad gour govinda' and title !~* 'short|glorif|glories|memor' and length(title) < 90 order by youtube_id limit 6`) as Film[]; } catch { return []; }
}
const plainTitle = (t: string) => t.split(/\s*\|+\s*/)[0].replace(/^[A-Z' ?!]+$/, (x) => x.charAt(0) + x.slice(1).toLowerCase()).trim();

export function houseThings(o: { albums: Item[]; flat: Thing[]; lectures: Row[]; own: Film[]; memories: Film[] }): Thing[] {
  const photos = new Map<string, { a: Item; i: Img }>(); for (const a of o.albums) for (const i of a.images) { const n = i.url.match(/\/(\w+)\.webp$/)?.[1]; if (n && !photos.has(n)) photos.set(n, { a, i }); }
  const out: Thing[] = []; const flat = (id: string) => o.flat.find((t) => t.id === id);
  const photo = (n: number, room: RoomId, at: string): Thing | null => { const p = photos.get(String(n)); if (!p) return null; const { a, i } = p; return { id: `p-${at}-${n}`, room, at, kind: "photo", title: i.caption || "Śrīla Gurudeva", sub: dot(i.date || i.year, i.place, a.title), img: `/photos/gallery/small/${n}.webp`, full: i.url, ratio: i.w && i.h ? i.w / i.h : 1, href: `/gurudeva/gallery/${a.slug}`, cta: `See the album “${a.title}”` }; };
  for (const [room, at, ids] of WALLS) for (const n of ids) { const t = photo(n, room, at); if (t) out.push(t); }
  const B = WALLS.find((w) => w[1] === "b")![2];
  MODELS.forEach(([title, text], k) => { const p = photos.get(String(B[k])); if (p) out.push({ id: `model-${k}`, room: "belongings", at: "case", kind: "model", title, sub: "A model, made after his photograph", text: `${text} This is a model made for the house, not the article itself.`, img: `/photos/gallery/small/${B[k]}.webp`, full: p.i.url, href: "/gurudeva/personal-belongings", cta: "His personal belongings" }); });
  const desk = photos.get("114"); if (desk) out.push({ id: "model-desk", room: "belongings", at: "desk", kind: "model", title: "Writing desk", sub: "A model, made after his photograph", text: "The desk with the glass top, the lamp and the pens, as they stand before him in this photograph. This is a model made for the house, not the article itself.", img: "/photos/gallery/small/114.webp", full: desk.i.url, href: "/gurudeva/personal-belongings", cta: "His personal belongings" });

  const diary = flat("diary"); if (diary) { out.push({ ...diary, id: "gopal", at: "gopal", kind: "photo", title: "Śrī Gopāl Jiu", sub: "His beloved Deity", text: undefined, href: "/gurudeva/radha-gopal-jiu", cta: "Śrī Śrī Rādhā-Gopāl Jiu" }, { ...diary, id: "diary", at: "diary", kind: "model" }); }
  const letter = flat("letter"); if (letter) out.push({ ...letter, at: "letter" });
  o.flat.filter((t) => t.kind === "book").slice(0, 7).forEach((t) => out.push({ ...t, at: "book" }));
  const speaker = flat("speaker"); if (speaker) out.push({ ...speaker, at: "speaker", kind: "photo" });
  [155, 98].forEach((n, k) => { const p = photo(n, "listening", "talk"), rows = o.lectures.slice(k * 5, k * 5 + 5); if (p && rows.length) out.push({ ...p, kind: "talks", title: k ? "Hear more of his classes" : "Hear his classes", sub: "From his recorded classes", rows, href: "/teachings/audio", cta: "All lectures" }); });
  const film = (f: Film, room: RoomId, at: string): Thing => ({ id: `film-${at}-${f.youtube_id}`, room, at, kind: "film", title: plainTitle(f.title), sub: dot(f.channel, f.year ? String(f.year) : null), film: f.youtube_id, img: `/api/film-picture/${f.youtube_id}`, ratio: 16 / 9, href: `/teachings/videos/${f.slug}`, cta: "Open its page" });
  o.own.slice(0, 6).forEach((f) => out.push(film(f, "listening", "film"))); o.memories.slice(0, 3).forEach((f) => out.push(film(f, "remembrance", "mem")));
  const names = flat("names"); if (names) out.push({ ...names, at: "names" });
  const altar = flat("altar"), him = photos.get("151"); if (altar) out.push(him ? { ...altar, at: "altar", kind: "photo", img: "/photos/gallery/small/151.webp", full: him.i.url, ratio: him.i.w && him.i.h ? him.i.w / him.i.h : 0.66 } : { ...altar, at: "altar" });
  return out;
}
