import { sql, hasDb } from "@/lib/db";
import { listItems } from "@/lib/archive/server";
import { coverOf, thumb, whenOf, type Img } from "@/lib/archive/config";
import { withLife } from "@/lib/content/life-book";
import { diaryIndex } from "@/lib/content/diary-public";
import { getTimeline, when as whenEvent } from "@/lib/content/timeline";
import { tribute } from "@/lib/content/tribute";
import { fold } from "@/lib/content/text";
import { when } from "@/components/diary/dates";
import { AFTER, FIRST, type Collection, type Group, type GroupId, type Smriti } from "./model";

const dot = (...x: (string | number | null | undefined)[]) => [...new Set(x.filter(Boolean).map(String))].join(" · ") || undefined;
const LAST = "1996-02-09";
type Audio = { kind: string; slug: string; code: string | null; title: string; iso: string | null; d: string | null; y: number | null; place: string | null; url: string | null; sec: number | null };
type Film = { slug: string; title: string; youtube_id: string; y: number | null; channel: string | null };

async function library() {
  const z = { audio: [] as Audio[], books: [] as { slug: string; title: string; cover_url: string | null }[], films: [] as Film[], videos: 0 }; if (!hasDb()) return z;
  try {
    const [a, b, v, f] = (await Promise.all([
      sql`select kind, slug, code, title, to_char(date, 'YYYY-MM-DD') as iso, to_char(date, 'FMDD FMMonth YYYY') as d, extract(year from date)::int as y, place, audio_url as url, duration_sec as sec from audios where status = 'published' order by date desc nulls last, title`,
      sql`select slug, title, cover_url from books where status = 'published' and library = 'main' order by position, title`,
      sql`select count(*)::int as c from videos where status = 'published'`,
      // short films of his own talks, from the site's Videos
      sql`select distinct on (youtube_id) slug, title, youtube_id, coalesce(year, extract(year from date)::int) as y, channel from videos where status = 'published' and youtube_id is not null and channel in ('Video Excerpts', 'Gour Govinda Swami - Taptajivanam') and title ~* 'sri srimad gour govinda' and title !~* 'short|glorif|glories|memor' and length(title) < 90 order by youtube_id limit 24`,
    ])) as [Audio[], typeof z.books, { c: number }[], Film[]];
    return { audio: a, books: withLife(b), films: f, videos: v[0].c };
  } catch { return z; }
}
const isSong = (a: Audio) => /^(bhajan|kirtan|song)/i.test(a.kind);
const plain = (t: string) => t.split(/\s*\|+\s*/)[0].replace(/^[A-Z' ?!,.]+$/, (x) => x.charAt(0) + x.slice(1).toLowerCase()).trim();

/** One name for each place, however it was written down. */
const NAMES: [RegExp, string][] = [
  [/bhubaneswar/, "Bhubaneswar"], [/gadei ?giri/, "Gaḍeigiri"], [/mayapur/, "Śrīdhāma Māyāpur"], [/vrndavan|^vrindavan/, "Vṛndāvana"], [/new york|brooklyn/, "New York"], [/utkal university|cuttack/, "Cuttack"], [/^bombay$|mumbai/, "Mumbai"], [/towaco/, "Towaco, New Jersey"], [/new vrindaban|new vrindavan/, "New Vrindaban"],
];
function placeOf(p?: string | null): string | undefined {
  const t = (p || "").trim(); if (!t || / and |·/.test(t)) return undefined; const k = fold(t); return NAMES.find(([re]) => re.test(k))?.[1] || t;
}
/** Photographs for the first screen and the head of the page, chosen by eye; each is shown whole. */
const RIBBON = [61, 125, 119, 42, 182, 150, 39, 191, 8, 114, 120, 212, 218, 243, 141, 129, 172, 235, 184, 25, 206, 51];
const BEST = [18, 162, 152, 3, 139, 212, 191, 125, 71, 150, 182, 119, 77, 51, 206, 226, 128, 6, 111, 215];
/** From Śrīla Prabhupāda’s letter of 12 February 1976. */
const BLESSING = "You have my full blessings and you try your best and you will be successful.";
/** Titles that are still tape labels (“SP — Part 2”) stand after those that say what the talk is about. */
const label = (t: string) => !/ /.test(t) || /&|\d\d-\d\d|\b[A-Z]{2,}\b|\b[Pp]art \d/.test(t.replace(/\b(ISKCON|SB|BG|CC)\b/g, ""));
const num = (u: string) => Number(u.match(/\/(\d+)\.webp$/)?.[1]) || 0;

export async function collection(): Promise<Collection> {
  const [things, albums, centres, places, disciples, letters, diary, lib, trib, life] = await Promise.all([
    listItems("belongings"), listItems("gallery"), listItems("centres"), listItems("places"), listItems("disciples"), listItems("letters"), diaryIndex(), library(), tribute(), getTimeline(),
  ]);
  const year = (y?: number | string | null) => Number(String(y || "").match(/\b(19|20)\d\d\b/)?.[0]) || undefined;
  const upTo = (y?: number) => (y && y > 1996 ? AFTER : y);

  const pics: Smriti[] = albums.flatMap((a) => a.images.map((i: Img) => ({ t: i.caption || a.title, s: dot(i.occasion, i.place, i.date || i.year, i.caption ? a.title : null), h: `/gurudeva/gallery/${a.slug}`, y: upTo(year(i.year || i.date)), p: placeOf(i.place), photo: i })));
  const best = new Map(BEST.map((n, k) => [n, k])); const rank = (e: Smriti) => best.get(num(e.photo!.url)) ?? 99; pics.sort((a, b) => rank(a) - rank(b));

  const audio = (a: Audio): Smriti => ({ t: a.title, s: dot(a.d, a.place), h: isSong(a) ? "/teachings/kirtans" : a.code ? `/audios/${a.code}` : `/teachings/audio/${a.slug}`, y: a.iso && a.iso > LAST ? AFTER : a.y || undefined, p: placeOf(a.place), rec: a.url ? [a.slug, a.url, a.sec || 0] : undefined });
  // recordings after 9 February 1996 are homages by others, so they come after his own;
  // those without a date come last of all
  const talks = lib.audio.filter((a) => !isSong(a)).map(audio); const order = (e: Smriti) => (e.y === AFTER ? 2 : !e.y ? 3 : label(e.t) ? 1 : 0); talks.sort((a, b) => order(a) - order(b));

  const told = (room: string): Smriti[] => trib.entries.filter((e) => e.room === room && e.kind !== "audio").map((e) => ({ t: e.kind === "memory" && e.by ? e.by : e.title, s: dot(e.kind === "memory" ? e.role : e.by, e.when || e.year, e.place), h: e.href, img: e.face || e.img || undefined, q: e.text || undefined, y: upTo(e.year || undefined), out: e.out ? 1 as const : undefined }));
  const spots = [...centres.map((c) => ({ c, h: `/gurudeva/${c.slug}` })), ...places.filter((p) => !centres.some((c) => c.slug === p.slug)).map((c) => ({ c, h: `/gurudeva/places-of-remembrance/${c.slug}` }))];
  const g = (id: GroupId, title: string, layout: Group["layout"], href: string, all: string, items: Smriti[], total = items.length, note?: string): Group => ({ id, title, layout, href, all, items, total, note });
  const example = things.some((t) => /example/i.test(t.status_label || ""));

  const groups: Group[] = [
    g("photographs", "Photographs", "photos", "/gurudeva/gallery", "Open the gallery", pics),
    g("diary", "Devotional Diary", "diary", "/gurudeva/diaries", "Open the diary", diary.map((e) => ({ t: when(e), s: dot("A page of his diary", e.place), h: `/gurudeva/diaries/${e.slug}`, y: year(e.date), p: placeOf(e.place) }))),
    g("letters", "Letters", "letters", "/gurudeva/letters", "All letters", letters.map((l) => ({ t: l.title, s: dot(l.person && l.recipient ? `${l.person} to ${l.recipient}` : l.person, whenOf(l), l.place), h: `/gurudeva/letters/${l.slug}`, q: (l.slug.startsWith("1976-02-12") ? BLESSING : l.summary) || undefined, y: upTo(l.year || year(l.date)), p: placeOf(l.place) }))),
    g("books", "Books", "covers", "/teachings/books", "All books", lib.books.map((b) => ({ t: b.title.trim(), h: `/books/${b.slug}`, img: b.cover_url || undefined }))),
    g("lectures", "Lectures", "rows", "/teachings/audio", "All lectures", talks),
    g("kirtans", "Kīrtanas and bhajanas", "rows", "/teachings/kirtans", "All kīrtanas", lib.audio.filter(isSong).map(audio)),
    g("films", "Films", "films", "/teachings/videos", `All ${lib.videos.toLocaleString("en")} videos`, lib.films.map((f) => ({ t: plain(f.title), s: dot(f.channel, f.y), h: `/teachings/videos/${f.slug}`, img: `https://i.ytimg.com/vi/${f.youtube_id}/mqdefault.jpg`, y: f.y && f.y <= 1996 ? f.y : undefined })), lib.videos),
    g("pastimes", "Pastimes", "voices", "/gurudeva/pastimes", "All pastimes", told("pastimes")),
    g("memories", "Memories", "quotes", "/gurudeva/memories", "All memories", told("memories")),
    g("glorifications", "Glorifications", "voices", "/gurudeva/glorifications", "All glorifications", told("glorifications")),
    g("vyasa-puja", "Vyāsa-pūjā", "voices", "/gurudeva/vyasa-puja", "Every year’s offerings", told("vyasa-puja")),
    g("disciples", "His disciples", "names", "/gurudeva/disciples", "Open the page", disciples.map((d) => ({ t: d.title, s: d.country || undefined, h: `/gurudeva/disciples/${d.slug}` })), disciples.length, "Names from Ananda Sambada, gourgovindaswami.org"),
    g("places", "His places", "places", "/gurudeva/places-of-remembrance", "All places", spots.map(({ c, h }) => ({ t: c.title, s: c.subtitle || c.region || undefined, h, img: thumb(coverOf(c)) || undefined, p: placeOf(c.title.replace(/^ISKCON /, "")) }))),
    g("belongings", "His belongings", "objects", "/gurudeva/personal-belongings", "Open the page", things.map((t) => ({ t: t.title, s: t.subtitle || undefined, h: `/gurudeva/personal-belongings/${t.slug}`, img: thumb(coverOf(t)) || undefined, y: upTo(t.year || undefined), p: placeOf(t.place) })), things.length, example ? "The photograph and the story of each article will take their place here." : undefined),
    g("life", "His life", "moments", "/gurudeva/timeline", "Open the life timeline", life.events.map((e) => ({ t: e.title, s: dot(whenEvent(e), e.place), h: `/gurudeva/timeline#m-${e.slug}`, img: thumb(e.image) || undefined, q: e.summary || undefined, y: upTo(e.year), p: placeOf(e.place) }))),
  ];
  const byNum = new Map(pics.map((e) => [num(e.photo!.url), e]));
  const ribbon = RIBBON.flatMap((n) => { const e = byNum.get(n), i = e?.photo; return e && i?.w && i.h ? [{ img: thumb(i.url)!, r: Math.round((i.w / i.h) * 1000) / 1000, h: e.h, alt: i.caption || `Śrīla Gurudeva, from the album “${e.t}”` }] : []; });
  return { groups: groups.filter((x) => x.items.length), albums: albums.map((a) => ({ slug: a.slug, title: a.title, n: a.images.length })), eras: life.eras.map((e) => ({ title: e.title, from: e.year_from, to: e.year_to })), ribbon };
}
/** What the page itself carries: the first of each kind. The whole list follows when somebody searches or arranges. */
export async function opening(): Promise<Collection> { const c = await collection(); return { ...c, groups: c.groups.map((g) => ({ ...g, items: g.items.slice(0, FIRST[g.layout]) })) }; }
