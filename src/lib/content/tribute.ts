import { sql, hasDb } from "@/lib/db";
import { COLLECTIONS, whenOf, youtubeThumb, thumb, type Img, type Item } from "@/lib/archive/config";
import { listItems } from "@/lib/archive/server";
import { STARTERS } from "@/lib/archive/starters";
import { allFilms, type Film } from "./films";
import { ACCOUNTS, LIFE_BOOKS } from "./ananda-sambada";
import type { Entry, RoomKey } from "./tribute-shared";

/** Everything said, written and filmed about Śrīla Gurudeva, gathered from four places (the Studio's collections, the Videos
    section, the recordings of 1996 and the accounts at Ananda Sambada) and put into four rooms, each thing in one room only. */
const ytId = (u?: string | null) => /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u || "")?.[1] || null;

/** Entries of the Studio that have a text of their own; the others lead straight to where they can be read. */
async function written(): Promise<Set<string>> {
  const s = new Set(["memories", "glorifications", "vyasapuja"].flatMap((k) => (STARTERS[k] || []).filter((x) => x.body.length).map((x) => x.id)));
  if (hasDb()) try { for (const r of await sql`select id from archive_items where collection in ('memories', 'glorifications', 'vyasapuja') and body::text ~ '"text": ?"[^"]'`) s.add((r as any).id); } catch {}
  return s;
}
const KIND: Record<string, Entry["kind"]> = { offerings: "offering", poems: "poem", articles: "article", reports: "article", books: "book", "his-words": "own" };
function ofItem(i: Item, room: RoomKey, full: Set<string>): Entry {
  const own = `${COLLECTIONS[i.collection].base}/${i.slug}`; const link = i.links?.[0]?.url; const out = !full.has(i.id) && !i.media && !i.images?.length && !!link;
  return { id: i.id, room, kind: room === "vyasa-puja" ? KIND[i.section || ""] || "offering" : i.section === "poems" ? "poem" : i.section === "articles" ? "article" : i.section === "books" ? "book" : i.media && !i.summary && !full.has(i.id) ? "film" : room === "memories" ? "memory" : "offering",
    title: i.title, by: i.person, role: i.person_role, year: i.year, when: whenOf(i) || null, place: i.place, text: i.summary, face: thumb(i.cover), img: youtubeThumb(i.media), lang: i.tags?.find((t) => /^(English|Hindi|Odia|Bengali|Spanish|Russian|Nepali|Tamil)$/i.test(t)) || null, occasion: room === "vyasa-puja" ? "vyasa-puja" : i.tags?.some((t) => /^disappearance/i.test(t)) ? "disappearance" : i.tags?.some((t) => /^sanny/i.test(t)) ? "sannyasa" : "other", href: out ? link! : own, out, first: i.featured };
}
const ofFilm = (f: Film): Entry => ({ id: f.youtube_id, room: f.room, kind: f.own ? "own" : "film", title: f.title, by: f.by, year: f.year, text: null, img: `https://i.ytimg.com/vi/${f.youtube_id}/mqdefault.jpg`, lang: f.lang, occasion: f.occasion, href: `/teachings/videos/${f.slug}`, src: f.channel });

/** Devotees speaking at Bhubaneswar and Māyāpur in the days after 9 February 1996, kept among the recordings. */
async function homages(): Promise<Entry[]> {
  if (!hasDb()) return [];
  try {
    const rows = (await sql`select slug, title, to_char(date, 'YYYY-MM-DD') as date, place from audios where status = 'published' and title ~* '(homage|gurudeva glorification)' order by date nulls last, title`) as any[];
    return rows.map((r) => { const part = /part (\d)/i.exec(r.title)?.[1], hom = /homage/i.test(r.title); const place = r.place || (/\bMYP\b/.test(r.title) ? "Māyāpur" : null);
      return { id: r.slug, room: "glorifications" as const, kind: "audio" as const, title: (hom ? "Homages by the devotees" : "Glorification of Śrīla Gurudeva") + (part ? `, part ${part}` : ""), by: null, year: r.date ? +r.date.slice(0, 4) : 1996, when: r.date ? whenOf({ date: r.date, year: null, date_label: null }) : null, place, text: null, img: null, occasion: hom ? "disappearance" : "other", href: `/teachings/audio/${r.slug}` }; });
  } catch { return []; }
}
const accounts = (): Entry[] => [...ACCOUNTS, LIFE_BOOKS].flatMap((g) => g.items.map((a) => ({ id: a.url, room: "pastimes" as const, kind: "account" as const, title: a.title, by: a.by, year: null, text: a.text, img: null, occasion: "other" as const, group: g.title, href: a.url, out: !a.url.startsWith("/") })));

export async function tribute(): Promise<{ entries: Entry[]; photos: Img[] }> {
  const [memories, glorifications, vp, films, audio, albums, full] = await Promise.all([listItems("memories"), listItems("glorifications"), listItems("vyasapuja"), allFilms(), homages(), listItems("gallery"), written()]);
  const items = [...vp.map((i) => ofItem(i, "vyasa-puja", full)), ...memories.map((i) => ofItem(i, "memories", full)), ...glorifications.map((i) => ofItem(i, "glorifications", full))];
  const told = new Set([...memories, ...glorifications, ...vp].map((i) => ytId(i.media)).filter(Boolean)); // a film with its own entry is not shown twice
  const album = albums.find((a) => a.slug === "vyasa-puja");
  const own = new Set(items.map((i) => i.href));
  return { entries: [...items, ...accounts().filter((a) => !own.has(a.href)), ...audio, ...films.filter((f) => !told.has(f.youtube_id)).map(ofFilm)], photos: album?.images || [] };
}
