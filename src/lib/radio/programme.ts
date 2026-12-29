import { unstable_cache } from "next/cache";
import { sql, hasDb } from "@/lib/db";
import { playUrl } from "@/lib/archive-url";
import { airTitle, notForAir, partNo, withoutPart } from "./titles";
import { indexAt, type Slot } from "./schedule";

/* The station has no server of its own: the whole programme is worked out from the clock.
   Every recording is dealt once, in a shuffled order, before any is heard again (a "round"); a bhajana follows each lecture.
   The shuffle depends only on the round and the recording, so everyone, everywhere, gets the same programme.
   A recording added today joins at the next midnight (UTC), so today's programme stays as it is. */
const EPOCH = Date.UTC(2026, 11, 28) / 1000, DAY = 86400;
type Rec = { id: string; slug: string; title: string; kind: "lecture" | "bhajan"; date: string | null; place: string | null; lang: string | null; dur: number; url: string; text: boolean; at: number };
type Item = Rec & { air: string; sub: string };

const load = unstable_cache(async (): Promise<Rec[]> => {
  const r = (await sql`select id, slug, title, kind, to_char(date, 'YYYY-MM-DD') date, place, language, duration_sec, audio_url, audio_direct, audio_direct2, extract(epoch from created_at)::bigint as at,
      ((transcript_show <> 'machine' and jsonb_array_length(transcript) > 0) or (transcript_show <> 'devotee' and jsonb_typeof(machine_transcript) = 'array' and jsonb_array_length(machine_transcript) > 0)) as text
    from audios where status = 'published' and audio_url is not null and duration_sec > 20 and coalesce(code, '') not like 'DEMO%' and coalesce(code, '') not like 'TEST%' order by id`) as any[];
  return r.map((a) => ({ id: a.id, slug: a.slug, title: a.title, kind: ["kirtan", "bhajan"].includes(a.kind) ? "bhajan" : "lecture", date: a.date, place: a.place, lang: a.language, dur: Number(a.duration_sec), url: playUrl(a.audio_url, a.audio_direct, a.audio_direct2)!, text: Boolean(a.text), at: Number(a.at) }));
}, ["radio-recordings-v2"], { revalidate: 300, tags: ["radio"] });

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
const shuffled = <T extends { id: string }>(xs: T[], salt: string) => xs.map((x) => ({ x, h: hash(`${salt}:${x.id}`) })).sort((a, b) => a.h - b.h || (a.x.id < b.x.id ? -1 : 1)).map((y) => y.x);

/** The next shuffle, with what was heard last put in its later half, so nothing comes back too soon. */
function reshuffled<T extends { id: string }>(xs: T[], salt: string, before: T[]) {
  const late = new Set(before.slice(-Math.floor(before.length / 3)).map((x) => x.id)), all = shuffled(xs, salt), half = Math.ceil(xs.length / 2);
  const first = all.filter((x) => !late.has(x.id)); return [...first.slice(0, half), ...shuffled([...first.slice(half), ...all.filter((x) => late.has(x.id))], `${salt} late`)];
}
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (d: string) => { const [y, m, x] = d.split("-").map(Number); return `${x} ${MONTHS[m - 1]} ${y}`; };
function dress(r: Rec): Item {
  const when = r.date && !/-01-01$/.test(r.date) ? longDate(r.date) : r.date ? r.date.slice(0, 4) : "";
  if (r.kind === "bhajan") return { ...r, air: r.title, sub: "Bhajana, sung by Śrīla Gurudeva" };
  const t = airTitle(r.title); if (r.place && t.title.endsWith(` - ${r.place}`)) t.title = t.title.slice(0, -r.place.length - 3);
  const word = /interview/i.test(r.title) ? "Interview" : "Lecture"; const named = Boolean(t.title);
  // most lectures are in English; another language is told beforehand
  const tongue = r.lang && !/english/i.test(r.lang) && !r.title.includes(r.lang) ? `in ${r.lang}` : "";
  const name = named ? t.title : r.place ? `Lecture in ${r.place}` : "Lecture by Śrīla Gurudeva";
  return { ...r, air: name + (t.part ? `, ${t.part}` : ""), sub: [named ? [word, tongue].filter(Boolean).join(" ") : tongue ? `Lecture ${tongue}` : "", named ? r.place : "", when].filter(Boolean).join(" · ") || "Lecture" };
}

/** Lectures as they are dealt: the parts of one lecture stay together, in order; a second copy of the same recording is left out. */
function units(recs: Item[]) {
  const kept: Item[] = [];
  for (const r of recs) if (!kept.some((k) => k.date === r.date && k.place === r.place && k.title.replace(/ \(recording \d+\)/, "") === r.title.replace(/ \(recording \d+\)/, "") && Math.abs(k.dur - r.dur) < 4)) kept.push(r);
  const groups = new Map<string, Item[]>(); const out: { id: string; items: Item[] }[] = [];
  for (const r of kept) if (partNo(r.title)) { const k = `${r.date}|${withoutPart(r.title)}`; groups.set(k, [...(groups.get(k) || []), r]); } else out.push({ id: r.id, items: [r] });
  for (const g of groups.values()) {
    const ns = g.map((r) => partNo(r.title)).sort((a, b) => a - b);
    if (ns.every((n, i) => n === i + 1)) out.push({ id: g[0].id, items: g.sort((a, b) => partNo(a.title) - partNo(b.title)) });
    else for (const r of g) out.push({ id: r.id, items: [r] });
  }
  return out;
}

/** The programme between two moments, for one set of recordings. */
function deal(recs: Item[], from: number, to: number): Slot[] {
  const songs = recs.filter((r) => r.kind === "bhajan"), talks = units(recs.filter((r) => r.kind === "lecture"));
  if (!songs.length && !talks.length) return [];
  const out: Slot[] = []; let t = EPOCH, song = 0; let order: Item[] = [];
  const nextSong = () => { if (!songs.length) return null; const k = song % songs.length; if (!k) order = reshuffled(songs, `songs ${Math.floor(song / songs.length)}`, order); song++; return order[k]; };
  const put = (r: Item | null) => { if (!r) return; if (t + r.dur > from && t < to) out.push({ s: t, e: t + r.dur, from: 0, slug: r.slug, kind: r.kind, title: r.air, sub: r.sub, url: r.url, href: `/teachings/audio/${r.slug}`, text: r.text }); t += r.dur; };
  let talk: typeof talks = [];
  for (let round = 0; t < to; round++) {
    if (!talks.length) { put(nextSong()); continue; }
    talk = reshuffled(talks, `talks ${round}`, talk);
    for (const u of talk) { u.items.forEach(put); put(nextSong()); if (t >= to) break; }
  }
  return out;
}

export async function programme(from: number, to: number): Promise<Slot[]> {
  if (!hasDb()) return [];
  const recs = (await load()).filter((r) => r.kind === "bhajan" || !notForAir(r.title, r.date)).map(dress);
  const out: Slot[] = []; let last = -1, whole: Slot[] = [];
  for (let d = Math.floor(from / DAY) * DAY; d < to; d += DAY) {
    // the recordings known when this day began (all of them, if the archive is newer than that)
    let set = recs.filter((r) => r.at < d); if (!set.length) set = recs;
    if (set.length !== last) { whole = deal(set, d, to); last = set.length; }
    for (const x of whole) { if (x.e <= d || x.s >= d + DAY) continue;
      const p = out[out.length - 1];
      if (p && p.slug === x.slug && p.e === d && p.s - p.from === x.s) { p.e = Math.min(x.e, d + DAY); continue; }
      const s = Math.max(x.s, d); out.push({ ...x, s, e: Math.min(x.e, d + DAY), from: s - x.s }); }
  }
  return out.filter((x) => x.e > from && x.s < to);
}

/** What the page and the player need: yesterday, now, and the day ahead. */
export const HOURS_BACK = 24, HOURS_AHEAD = 36;
export async function nowProgramme() { const now = Date.now() / 1000; const slots = await programme(now - HOURS_BACK * 3600, now + HOURS_AHEAD * 3600).catch(() => [] as Slot[]); return { now: Date.now() / 1000, slots, on: indexAt(slots, now) }; }
