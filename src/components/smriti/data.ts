import { sql, hasDb } from "@/lib/db";
import { listItems, sectionsOf } from "@/lib/archive/server";
import { coverOf, thumb, whenOf, youtubeThumb, type Img, type Item } from "@/lib/archive/config";
import { LETTER } from "@/lib/prabhupada";
import { diaryIndex } from "@/lib/content/diary-public";
import { filmsAbout } from "@/lib/content/films";
import { when } from "@/components/diary/dates";
import type { Bhavan, Entry, Group, Room, Thing } from "./model";
import { relicOf } from "./relics";
import { houseThings, ownFilms } from "./house-things";

const n = (x: number, one: string, many = one + "s") => `${x.toLocaleString("en")} ${x === 1 ? one : many}`;
const dot = (...x: (string | null | undefined)[]) => x.filter(Boolean).join(" · ");
type Audio = { kind: string; slug: string; code: string | null; title: string; d: string | null; place: string | null; url: string | null; sec: number | null };

async function library() {
  const z = { audio: [] as Audio[], books: [] as { slug: string; title: string; cover_url: string | null }[], videos: 0 }; if (!hasDb()) return z;
  try {
    const [a, b, v] = (await Promise.all([
      sql`select kind, slug, code, title, to_char(date, 'FMDD FMMonth YYYY') as d, place, audio_url as url, duration_sec as sec from audios where status = 'published' order by kind = 'lecture' desc, date desc nulls last, title`,
      sql`select slug, title, cover_url from books where status = 'published' and library = 'main' order by position, title`,
      sql`select count(*)::int as c from videos where status = 'published'`,
    ])) as [Audio[], typeof z.books, { c: number }[]];
    return { audio: a, books: b, videos: v[0].c };
  } catch { return z; }
}
/** Titles that are still tape labels ("EP ZIM", "SP — Part 2") stay in the lists, but are not hung on the wall. */
const readable = (t: string) => / /.test(t) && !/&|\b[A-Z]{2,}\b/.test(t) && !/part [2-9]/i.test(t);
const audioHref = (a: Audio) => (a.kind !== "lecture" ? "/teachings/kirtans" : a.code ? `/audios/${a.code}` : `/teachings/audio/${a.slug}`);
const track = (a: Audio) => (a.url ? { slug: a.slug, title: a.title, subtitle: dot(a.d, a.place), duration: a.sec || 0, url: a.url, href: audioHref(a) } : undefined);

export async function bhavan(): Promise<Bhavan> {
  const [things, secs, albums, memories, offerings, centres, places, disciples, letters, diary, lib, past, mem, glo, own] = await Promise.all([
    listItems("belongings"), sectionsOf("belongings"), listItems("gallery"), listItems("memories"), listItems("glorifications"), listItems("centres"), listItems("places"), listItems("disciples"), listItems("letters"),
    diaryIndex(), library(), filmsAbout("pastimes", 60), filmsAbout("memories", 60), filmsAbout("glorifications", 60), ownFilms(),
  ]);
  const order = secs.map((x) => x.key); const relics = [...things].sort((a, b) => order.indexOf(a.section || "") - order.indexOf(b.section || ""));
  const otherPlaces = places.filter((p) => !centres.some((c) => c.slug === p.slug));
  // recordings made after 9 February 1996 are homages by others, so they come after his own
  const at = (a: Audio) => (a.d ? Date.parse(`${a.d} UTC`) || 0 : 0), LAST = Date.UTC(1996, 1, 9), later = (a: Audio) => (at(a) > LAST ? 1 : 0);
  const lectures = lib.audio.filter((a) => a.kind === "lecture").sort((a, b) => later(a) - later(b) || at(b) - at(a)), kirtans = lib.audio.filter((a) => a.kind !== "lecture");
  const photos = albums.reduce((s, a) => s + a.images.length, 0); const letter = letters.find((l) => l.slug.includes("1976")) || letters[0];
  const T: Thing[] = []; const add = (t: Thing) => T.push(t);

  /* ---------------------------------------------------------------- portrait hall */
  const ratio = (i: Img) => (i.w && i.h ? i.w / i.h : 1);
  const pic = (a: Item, i: Img, room: Thing["room"], id = i.url): Thing => ({ id, room, kind: "photo", title: i.caption || a.title, sub: dot(i.date || i.year, i.place, i.occasion !== i.caption ? i.occasion : null) || (i.caption ? a.title : n(a.images.length, "photograph")), img: thumb(i.url)!, full: i.url, ratio: ratio(i), href: `/gurudeva/gallery/${a.slug}`, cta: `See the album “${a.title}”` });
  const portraits = albums.find((a) => a.slug === "portraits") || albums[0]; if (portraits) portraits.images.filter((i) => ratio(i) < 0.9).slice(0, 10).forEach((i) => add(pic(portraits, i, "portraits")));
  albums.filter((a) => a !== portraits && a.section !== "deities" && a.section !== "temples").flatMap((a) => { const i = a.images.find((x) => x.url === a.cover); return i && ratio(i) > 1.1 ? [pic(a, i, "portraits")] : []; }).slice(0, 6).forEach(add);

  /* ---------------------------------------------------------------- places */
  const spots = [...centres.map((c) => ({ c, href: `/gurudeva/${c.slug}` })), ...otherPlaces.map((c) => ({ c, href: `/gurudeva/places-of-remembrance/${c.slug}` }))];
  spots.slice(0, 8).forEach(({ c, href }) => add({ id: `place-${c.slug}`, room: "places", kind: "plaque", title: c.title, sub: c.subtitle || c.region || undefined, text: c.summary || "Its story and photographs are being gathered.", href, cta: "Open this place", full: coverOf(c) || undefined }));

  /* ---------------------------------------------------------------- belongings */
  relics.forEach((t) => add({ id: `thing-${t.slug}`, room: "belongings", kind: "belonging", title: t.title, sub: t.subtitle || undefined, text: t.summary || undefined, img: coverOf(t) || relicOf(t.title), full: coverOf(t) || undefined, href: `/gurudeva/personal-belongings/${t.slug}`, cta: "Open its page", example: !!t.status_label && /example/i.test(t.status_label) }));

  /* ---------------------------------------------------------------- writing room */
  add({ id: "diary", room: "writing", kind: "diary", title: "Devotional Diary", sub: "Written to Śrī Gopāl Jiu", text: "Śrīla Gurudeva’s diary to his beloved Deity, Śrī Gopāl Jiu.", img: "/photos/gallery/large/218.webp", full: "/photos/gallery/large/218.webp", ratio: 987 / 1172, href: "/gurudeva/diaries", cta: "Open the diary" });
  add({ id: "letter", room: "writing", kind: "letter", title: "A letter from Śrīla Prabhupāda", sub: "12 February 1976", paras: [LETTER.salutation, ...LETTER.paras.map((x) => x.replace(/[«»]/g, ""))], href: letter ? `/gurudeva/letters/${letter.slug}` : "/gurudeva/letters", cta: "Read the whole letter" });
  add({ id: "desk-writing", room: "writing", kind: "photo", title: "Śrīla Gurudeva writing", img: "/photos/gurudeva-writing.webp", full: "/photos/gurudeva-writing.webp", ratio: 1.6, href: "/gurudeva/gallery", cta: "Open the gallery" });
  const serving = albums.find((a) => a.slug === "serving-prabhupada"); if (serving) serving.images.filter((i) => ratio(i) > 1.1 && i.url !== serving.cover).slice(0, 3).forEach((i) => add(pic(serving, i, "writing")));
  lib.books.filter((b) => b.cover_url).forEach((b) => add({ id: `book-${b.slug}`, room: "writing", kind: "book", title: b.title.trim(), sub: "Book", img: b.cover_url!, full: b.cover_url!, ratio: 0.7, href: `/books/${b.slug}`, cta: "Open the book" }));

  /* ---------------------------------------------------------------- listening hall */
  add({ id: "speaker", room: "listening", kind: "speaker", title: "Śrīla Gurudeva speaking hari-kathā", img: "/photos/gallery/large/115.webp", full: "/photos/gallery/large/115.webp", ratio: 1370 / 2000, href: "/gurudeva/gallery/hari-katha", cta: "See the album “Speaking hari-kathā”" });
  const talks = lectures.filter((a) => a.d && !later(a) && a.url && readable(a.title) && !/homage/i.test(a.title)).slice(0, 5);
  if (talks.length) add({ id: "talks", room: "listening", kind: "talks", title: "From his last recorded classes", sub: "1996", href: "/teachings/audio", cta: `All ${n(lectures.length, "lecture")}`, rows: talks.map((a) => ({ title: a.title, sub: dot(a.d, a.place), href: audioHref(a), track: track(a) })) });
  add({ id: "shelf-lectures", room: "listening", kind: "shelf", title: "Hari-kathā", sub: n(lectures.length, "lecture"), text: "His recorded classes and talks.", href: "/teachings/audio", cta: "Open the lectures" });
  add({ id: "shelf-kirtans", room: "listening", kind: "shelf", title: "Kīrtanas and bhajanas", sub: n(kirtans.length, "recording"), text: "The songs of the ācāryas in his voice.", href: "/teachings/kirtans", cta: "Open the kīrtanas" });
  add({ id: "shelf-films", room: "listening", kind: "shelf", title: "Films", sub: n(lib.videos, "video"), text: "Classes, festivals and travels on film.", href: "/teachings/videos", cta: "Open the films" });

  /* ---------------------------------------------------------------- remembrance */
  memories.filter((m) => m.summary).slice(0, 3).forEach((m) => add({ id: `memory-${m.slug}`, room: "remembrance", kind: "memory", title: m.person || m.title, sub: dot(m.person_role, m.place), text: m.summary!, href: `/gurudeva/memories/${m.slug}`, cta: "Open this memory" }));
  if (disciples.length) add({ id: "names", room: "remembrance", kind: "names", title: "His disciples", sub: n(disciples.length, "name"), names: disciples.map((d) => d.title), href: "/gurudeva/disciples", cta: "See all his disciples" });
  add({ id: "link-memories", room: "remembrance", kind: "link", title: "Memories", sub: n(memories.length, "entry", "entries"), text: "Those who knew him remember him.", href: "/gurudeva/memories", cta: "Read the memories" });
  add({ id: "link-pastimes", room: "remembrance", kind: "link", title: "Pastimes on film", sub: n(past.total, "film"), text: "His pastimes, told by devotees.", href: "/gurudeva/pastimes-and-glorifications?films=pastimes", cta: "See the films" });
  add({ id: "link-glorifications", room: "remembrance", kind: "link", title: "Glorifications", sub: n(offerings.length + glo.total, "offering"), text: "Offerings and glorifications of Śrīla Gurudeva.", href: "/gurudeva/pastimes-and-glorifications", cta: "Open the glorifications" });
  add({ id: "link-accounts", room: "remembrance", kind: "link", title: "Accounts of his life", sub: "Ananda Sambada", text: "Life stories and recollections kept by his disciples.", href: "/gurudeva/pastimes-and-glorifications#accounts", cta: "Open the accounts" });

  /* ---------------------------------------------------------------- samādhi */
  add({ id: "altar", room: "samadhi", kind: "altar", title: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva", sub: "2 September 1929 – 9 February 1996", text: "Śrīla Gurudeva left this world at Śrīdhāma Māyāpur on 9 February 1996. His samādhi is at ISKCON Bhubaneswar, where he lived and served.", img: "/photos/gurudeva-marigold.webp", full: "/photos/gurudeva-marigold.webp", ratio: 931 / 1400, href: "/gurudeva/who-is-srila-gurudeva", cta: "Who is Śrīla Gurudeva" });
  add({ id: "link-temple", room: "samadhi", kind: "link", title: "ISKCON Bhubaneswar", sub: "His temple", text: "The temple he built, and his samādhi.", href: "/gurudeva/iskcon-bhubaneswar", cta: "Open its page" });
  add({ id: "link-life", room: "samadhi", kind: "link", title: "His life, year by year", sub: "Timeline", text: "From his birth to his disappearance.", href: "/gurudeva/timeline", cta: "Open the timeline" });
  add({ id: "link-disappearance", room: "samadhi", kind: "link", title: "His disappearance pastimes", sub: "Accounts", text: "Accounts by those who were there.", href: "/gurudeva/pastimes-and-glorifications#accounts", cta: "Read the accounts" });
  add({ id: "link-day", room: "samadhi", kind: "link", title: "9 February", sub: "In the archive", text: "What he did, said and wrote on this day.", href: "/gurudeva/on-this-day?d=02-09", cta: "Open this day" });

  const rooms: Room[] = [
    { id: "portraits", title: "Portrait hall", line: "Photographs of Śrīla Gurudeva", all: [{ label: `All ${n(photos, "photograph")}`, href: "/gurudeva/gallery" }] },
    { id: "places", title: "Courtyard of his places", line: "Where he was born, lived and served", all: [{ label: "All places", href: "/gurudeva/places-of-remembrance" }] },
    { id: "belongings", title: "His belongings", line: "Things Śrīla Gurudeva used", all: [{ label: `All ${n(relics.length, "article")}`, href: "/gurudeva/personal-belongings" }] },
    { id: "writing", title: "Writing room", line: "His diary, letters and books", all: [{ label: "The diary", href: "/gurudeva/diaries" }, { label: "Letters", href: "/gurudeva/letters" }, { label: "Books", href: "/teachings/books" }] },
    { id: "listening", title: "Listening hall", line: "Sit, and hear him", all: [{ label: "Lectures", href: "/teachings/audio" }, { label: "Kīrtanas", href: "/teachings/kirtans" }, { label: "Films", href: "/teachings/videos" }] },
    { id: "remembrance", title: "Hall of remembrance", line: "Those who knew him remember him", all: [{ label: "Memories", href: "/gurudeva/memories" }, { label: "Disciples", href: "/gurudeva/disciples" }] },
    { id: "samadhi", title: "Samādhi", line: "9 February 1996", all: [{ label: "ISKCON Bhubaneswar", href: "/gurudeva/iskcon-bhubaneswar" }] },
  ];

  /* ---------------------------------------------------------------- Simple: everything, in lists */
  const film = (f: { slug: string; title: string; channel: string | null; year: number | null; youtube_id: string }): Entry => ({ t: f.title, s: dot(f.channel, f.year ? String(f.year) : null), h: `/teachings/videos/${f.slug}`, img: `https://i.ytimg.com/vi/${f.youtube_id}/mqdefault.jpg` });
  const g = (id: string, room: Group["room"], title: string, href: string, hrefLabel: string, layout: Group["layout"], items: Entry[], total = items.length, note?: string): Group => ({ id, room, title, href, hrefLabel, layout, items, total, note });
  const groups: Group[] = [
    g("photographs", "portraits", "Photographs", "/gurudeva/gallery", "Open the gallery", "photos", albums.map((a) => ({ t: a.title, s: n(a.images.length, "photograph"), h: `/gurudeva/gallery/${a.slug}`, img: thumb(coverOf(a)) || undefined })), photos),
    g("diary", "writing", "Devotional Diary", "/gurudeva/diaries", "Open the diary", "rows", diary.map((e) => ({ t: when(e), s: dot("Diary", e.place), h: `/gurudeva/diaries/${e.slug}` }))),
    g("letters", "writing", "Letters", "/gurudeva/letters", "All letters", "rows", letters.map((l) => ({ t: l.title, s: dot(l.person && l.recipient ? `${l.person} to ${l.recipient}` : l.person, whenOf(l), l.place), h: `/gurudeva/letters/${l.slug}` }))),
    g("books", "writing", "Books", "/teachings/books", "All books", "covers", lib.books.map((b) => ({ t: b.title.trim(), h: `/books/${b.slug}`, img: b.cover_url || undefined }))),
    g("belongings", "belongings", "His belongings", "/gurudeva/personal-belongings", "Open the page", "cards", relics.map((t) => ({ t: t.title, s: t.subtitle || undefined, h: `/gurudeva/personal-belongings/${t.slug}`, img: thumb(coverOf(t)) || relicOf(t.title) })), relics.length, relics.some((t) => /example/i.test(t.status_label || "")) ? "These are examples for now. The photograph and story of each article will take its place here." : undefined),
    g("lectures", "listening", "Lectures", "/teachings/audio", "Open the lectures", "rows", lectures.map((a) => ({ t: a.title, s: dot(a.d, a.place), h: audioHref(a), track: track(a) }))),
    g("kirtans", "listening", "Kīrtanas and bhajanas", "/teachings/kirtans", "Open the kīrtanas", "rows", kirtans.map((a) => ({ t: a.title, h: audioHref(a), track: track(a) }))),
    g("films", "listening", "Films about him", "/teachings/videos", `All ${n(lib.videos, "video")}`, "cards", [...new Map([...mem.films, ...past.films, ...glo.films].map((f) => [f.youtube_id, film(f)])).values()], new Set([...mem.films, ...past.films, ...glo.films].map((f) => f.youtube_id)).size),
    g("memories", "remembrance", "Memories", "/gurudeva/memories", "All memories", "rows", memories.map((m) => ({ t: m.person || m.title, s: dot(m.person_role, m.place), h: `/gurudeva/memories/${m.slug}`, img: m.cover || youtubeThumb(m.media) || undefined }))),
    g("glorifications", "remembrance", "Glorifications", "/gurudeva/glorifications", "All glorifications", "rows", offerings.map((m) => ({ t: m.person || m.title, s: m.person_role || undefined, h: `/gurudeva/glorifications/${m.slug}`, img: m.cover || youtubeThumb(m.media) || undefined }))),
    g("disciples", "remembrance", "His disciples", "/gurudeva/disciples", "Open the page", "names", disciples.map((d) => ({ t: d.title, s: dot(d.summary, d.country) || undefined, h: `/gurudeva/disciples/${d.slug}` })), disciples.length, "Names from Ananda Sambada, gourgovindaswami.org"),
    g("places", "places", "His places", "/gurudeva/places-of-remembrance", "All places", "rows", spots.map(({ c, href }) => ({ t: c.title, s: c.subtitle || c.region || undefined, h: href, img: thumb(coverOf(c)) || undefined }))),
    g("life", "samadhi", "His life", "/gurudeva", "Śrīla Gurudeva", "rows", [
      { t: "Who is Śrīla Gurudeva", h: "/gurudeva/who-is-srila-gurudeva" }, { t: "Life timeline", s: "Year by year", h: "/gurudeva/timeline" }, { t: "On this day", h: "/gurudeva/on-this-day" }, { t: "Pastimes and glorifications", h: "/gurudeva/pastimes-and-glorifications" },
      { t: "Śrīla Prabhupāda", s: "His beloved spiritual master", h: "/gurudeva/srila-prabhupada" }, { t: "Śrī Śrī Rādhā-Gopāl Jiu", s: "His beloved Deity", h: "/gurudeva/radha-gopal-jiu" }, { t: "Projects in his relation", h: "/gurudeva/projects-in-his-relation" }, { t: "Taptajīvanam projects", h: "/gurudeva/taptajivanam-projects" },
    ]),
  ].filter((x) => x.items.length);
  const good = lectures.filter((a) => a.d && !later(a) && a.url && readable(a.title) && !/homage/i.test(a.title)).slice(0, 10).map((a) => ({ title: a.title, sub: dot(a.d, a.place), href: audioHref(a), track: track(a) }));
  return { rooms, things: T, house: houseThings({ albums, flat: T, lectures: good, own, memories: mem.films }), groups };
}
