import { sql, hasDb } from "@/lib/db";

/** A short quotation from Śrīla Gurudeva, always with its source and a link to where it can be read in full. */
export type Words = { text: string; source: string; note: string; href: string | null };

/* Copied letter for letter from the books and diary pages in this archive. Shown until quotes are added in the
   Studio (Quotes & compilations); from then on the Studio's quotes come first. */
const GARLAND = "The Garland of Prema-nāma", GN = "Lecture in Bhubaneswar, 7 April 1995", FIND = "How to Find Guru", BOOK = "the book of his lectures";
export const SEED_WORDS: Words[] = [
  { text: "Gaurāṅga Mahāprabhu made a garland and garlanded the entire material world.", source: GARLAND, note: GN, href: "/books/the-garland-of-prema-nama/the-garland-of-prema-nama/mahaprabhu-garlands-the-entire-world" },
  { text: "Faith is the most important thing.", source: FIND, note: BOOK, href: "/books/how-to-find-guru/how-to-find-a-sadhu/simplicity-and-faith/why-depressed-and-disappointed" },
  { text: "This servant is an instrument in Your hands. Whatever You are performing through this servant, is all Yours.", source: "Devotional Diary", note: "1 May 1975", href: "/gurudeva/diaries/1993-05-04-bhubaneswar" },
  { text: "Chant loudly and fill the atmosphere with transcendental sound vibration! You should have full faith in the holy name, in Gopal, in Krishna and Mahaprabhu.", source: FIND, note: BOOK, href: "/books/how-to-find-guru/how-to-find-a-sadhu/simplicity-and-faith/chant-loudly" },
  { text: "So for what purpose do we chant Hare Kṛṣṇa? To achieve this prema, which is the end, sādhya.", source: GARLAND, note: GN, href: "/books/the-garland-of-prema-nama/the-garland-of-prema-nama/sadhana-and-sadhya" },
  { text: "If you just once say with an open heart, “Krishna, I am Yours!” then immediately Krishna will accept you.", source: FIND, note: BOOK, href: "/books/how-to-find-guru/how-to-find-a-sadhu/simplicity-and-faith/there-is-no-sadhu-present" },
  { text: "All these glories are meant for my revered Spiritual Master Śrī Śrīmad A.C. Bhaktivedānta Swāmī Prabhupāda.", source: "Devotional Diary", note: "15 September 1985", href: "/gurudeva/diaries/1985-09-15" },
  { text: "This simplicity is vaiṣṇavism. It is the only thing required. Make your heart simple.", source: FIND, note: BOOK, href: "/books/how-to-find-guru/how-to-find-a-sadhu/simplicity-and-faith/there-is-no-sadhu-present" },
  { text: "Kṛṣṇa is the object of love, and the gopīs headed by Rādhārāṇī are the abode of love. Because there are two sides there is loving reciprocation.", source: GARLAND, note: GN, href: "/books/the-garland-of-prema-nama/the-garland-of-prema-nama/causeless-love" },
  { text: "There is no question of pessimism in Mahaprabhu’s movement. There is all optimism.", source: FIND, note: BOOK, href: "/books/how-to-find-guru/how-to-find-a-sadhu/simplicity-and-faith/chant-loudly" },
];

/** Three quotations for a day of the year (1–366): those written for that day first, then the others in turn. */
export async function wordsFor(month: number, day: number): Promise<Words[]> {
  const n = Math.floor((Date.UTC(2024, month - 1, day) - Date.UTC(2024, 0, 1)) / 864e5);
  let own: Words[] = [], pool: Words[] = [];
  if (hasDb()) try {
    const rows = (await sql`select e.kind, e.slug, e.text, e.source, to_char(e.date, 'FMDD FMMonth YYYY') as d, a.title as lecture, a.code, to_jsonb(e)->>'source_url' as url,
        (extract(month from e.date) = ${month} and extract(day from e.date) = ${day}) or e.day_of_year = ${n + 1} as own
      from excerpts e left join audios a on a.id = e.audio_id
      where e.status = 'published' and e.kind in ('quote', 'nectar', 'desire') and e.text <> '' and char_length(e.text) < 420 and coalesce(e.source, a.title) is not null
      order by e.created_at, e.id limit 2000`) as any[];
    const to = (r: any): Words => ({ text: r.text, source: r.source || r.lecture, note: r.d || "", href: r.url || (r.code ? `/audios/${r.code}` : null) });
    own = rows.filter((r) => r.own).map(to); pool = rows.filter((r) => !r.own).map(to);
  } catch { /* the ready quotations below are enough */ }
  const rest = pool.length >= 3 ? pool : [...pool, ...SEED_WORDS];
  // three neighbours in the list, moving on by three every day
  const turn = Array.from({ length: Math.min(3, rest.length) }, (_, i) => rest[(n * 3 + i) % rest.length]);
  return [...own, ...turn].slice(0, 3);
}
