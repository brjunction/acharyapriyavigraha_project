import { sql, hasDb } from "@/lib/db";

/* Films about Śrīla Gurudeva, found in the Videos section, so a new video there takes its place here by itself.
   Two things decide where a film belongs: the video sections it stands in (“Pastimes of SG”, “SG Glorifications”),
   and the words of its title. Titles are never changed in the archive; only numbers and # marks are left off here. */
export type FilmRoom = "vyasa-puja" | "glorifications" | "pastimes" | "memories";
export type Occasion = "vyasa-puja" | "disappearance" | "sannyasa" | "other";
export type Film = { slug: string; title: string; youtube_id: string; channel: string | null; year: number | null; date: string | null; room: FilmRoom; occasion: Occasion; by: string | null; lang: string | null; own: boolean };
export type FilmKind = "memories" | "pastimes" | "glorifications";

const HIM = "(g[ao]u?ra?[ -]*go[vb]ind|guru ?de[vb]|vyas(a)?[ -]?puja)";
const TOPIC = "(remember|remembr|rememb|memor|recollect|pastime|leela|merciful glance|colleague|glorif|glories|offering|tribute|vyas|appearance|sannyasa? anniv|homage)";
/** Films that carry such words but are not about him. */
const NOT_HIM = /remembering hg|memories of srila prabhupada|service to srila gurudeva|as told by|do you know who is|legacy of thakura|lord balaram|ke tirobhava? katha/i;
const BIRTH = 1929, DEPARTED = 1996;

/** Who speaks, when the title says so. The name is written the same way every time, so his films stand together. */
const SPEAKERS: [RegExp, string][] = [
  [/bhakti ?charu/i, "HH Bhakti Charu Swami"], [/jaya?dwaita/i, "HH Jayadvaita Swami"], [/chandramauli/i, "HH Candramauli Swami"], [/vaisesika/i, "HG Vaiśeṣika Prabhu"], [/bhurijana/i, "HG Bhūrijana Prabhu"], [/pancharatna/i, "HG Pañcaratna Prabhu"],
  [/partha sarathi/i, "HH Partha Sarathi Das Goswami"], [/devamrta/i, "HH Devāmṛta Swami"], [/romapada/i, "HH Romapāda Swami"], [/sacinandana swami/i, "HH Śacīnandana Swami"], [/giriraja swami and niranjana/i, "HH Giriraj Swami and HH Niranjana Swami"], [/giriraj/i, "HH Giriraj Swami"], [/tamal krishna/i, "HH Tamal Krishna Goswami"],
  [/bhakti chaitanya maharaja/i, "HH Bhakti Caitanya Swami"], [/h(ala)dh?ar/i, "HH Haladhara Swami"], [/murali kr[si]/i, "HH Murali Krsna Swami"], [/suddhadvaiti/i, "Swami BV Suddhadvaiti"], [/(bv|b v) bhagavat/i, "Swami BV Bhagavat"], [/(b ?v) ?muni/i, "Swami BV Muni"], [/bv ashram/i, "Swami BV Ashram"], [/bv padmanabha/i, "Swami BV Padmanabha"],
  [/madhavananda/i, "HG Madhavananda Prabhu"], [/prasanna mahapatra/i, "Prasanna Mahapatra"], [/badrika/i, "HG Badrika Prabhu"], [/amogh ?a? ?lila/i, "HG Amogh Lila Prabhu"], [/asita krishna/i, "HH Asita Krishna Swami"], [/adipurush/i, "HH Bhakti Dayita Adipurusa Swami"], [/hari parshad/i, "HG Hari Parshad Prabhu"], [/rajendranandana/i, "HG Rajendranandana Prabhu"], [/sauri prabhu/i, "HG Sauri Prabhu"],
  [/chaitanya chandra/i, "Sripad Chaitanya Chandra Maharaja"], [/gaurava narayan/i, "HH Bhakti Gaurava Narayana Swami"], [/premananda pr/i, "HG Premananda Prabhu"], [/gokuldas/i, "HG Gokuldas Prabhu"], [/gokulananda/i, "HG Gokulananda Prabhu"], [/amarendra/i, "HG Amarendra Prabhu"], [/sachinandan das/i, "HG Sachinandan Das"], [/anadi jagannath/i, "HG Anadi Jagannath Prabhu"], [/vaikuntha nayak/i, "HG Vaikuntha Nayak Prabhu"],
  [/lila purushottam/i, "Dr. Lila Purushottam Das"], [/gad[āa]dhara d/i, "Adi Gadadhara Das"], [/mohan rupa/i, "HG Mohan Rupa Prabhu"], [/lagudi/i, "HG Lagudi Das"], [/sachisuta/i, "HG Sachisuta Gourahari Das"], [/mathuradhish/i, "HG Mathuradhish Prabhu"],
];
/** The channel itself, when it belongs to the speaker. */
const CHANNELS: Record<string, string> = { "Lokanath Swami Official": "HH Lokanath Swami", "Subhag Swami": "HH Subhag Swami", "His Holiness Murali Krishna Swami Maharaja": "HH Murali Krsna Swami" };

const real = (y: number) => (y >= 1980 && y <= 2099 ? y : null);
/** The year of the festival: as written in the title, or counted from “96th Vyāsa-pūjā” and the like. */
export function yearIn(title: string, occasion: Occasion): number | null {
  const t = title.replace(/_/g, " ").replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  const full = /(?:^|\D)(19[89]\d|20\d\d)(?!\d)/.exec(t); if (full) return real(+full[1]);
  const nth = /\b(\d{1,3})(?:st|nd|rd|th)\b(?! *(?:feb|jan|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))/i.exec(t); const n = nth ? +nth[1] : 0;
  if (n >= 60 && occasion === "vyasa-puja") return real(BIRTH + n);
  if (n >= 10 && n < 60 && occasion === "disappearance") return real(DEPARTED + n);
  if (n >= 10 && occasion === "sannyasa") return real(1975 + n);
  const short = /\b\d{1,2}[./ ]+(?:\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[./' ]+(\d{2})\b/i.exec(t); return short ? real(2000 + +short[1]) : null;
}
/** Days of his Vyāsa-pūjā and disappearance festivals, for titles that give only the date. */
const VP_DATES = /\b2[12][- ](08|august)[- ]2017|\b10-09-2018|\b31-08-2019|\b16(\/09\/23|th sep 2023)/i, DIS_DATES = /\b0?6(th)?[ .-](02|feb)[ .-]2026/i;
function occasionOf(t: string): Occasion {
  if (VP_DATES.test(t)) return "vyasa-puja"; if (DIS_DATES.test(t)) return "disappearance";
  if (/disappearance|dissappearance|disappearence|tirobh|remember?ance ceremony|years? of separation|\bdis\. ?anniv|enters nitya|25th year remem|तिरोभाव/i.test(t)) return "disappearance";
  if (/sannyasa? ?.?anniv/i.test(t)) return "sannyasa";
  if (/vyas(a)?[ -]?puja|व्यास पूजा|\bappearance|\bholy app\.|aparici[oó]n|abirbhav/i.test(t) && !/sarasvati|saraswati|sidhanta/i.test(t)) return "vyasa-puja";
  return "other";
}
const langOf = (t: string) => (/\bodia|oriya/i.test(t) ? (/eng/i.test(t) ? "English, Odia" : "Odia") : /tamil/i.test(t) ? "Tamil" : /burmese/i.test(t) ? "Burmese" : /aparici[oó]n/i.test(t) ? "Spanish" : /[а-я]{4}/i.test(t) ? "Russian" : /hindi/i.test(t) ? (/english/i.test(t) ? "Hindi, English" : "Hindi") : /[\u0900-\u097f]{3}/.test(t) ? "Hindi" : null);
/** The title as its channel wrote it, without list numbers, # words and rows of bars. */
export const tidy = (t: string) => t.replace(/^\s*(?:\(\d{1,3}\)|\d{1,4}[.)])(?!\d)\s*/, "").replace(/\s#(?!\d)[\w-]+/g, "").replace(/_+/g, " ").replace(/\bBBSR\b/g, "Bhubaneswar").replace(/(?:\s*\|+)+\s*/g, " · ").replace(/[|\s·.]+$/g, "").replace(/\s{2,}/g, " ").trim();

type Row = { slug: string; title: string; youtube_id: string; channel: string | null; date: string | null; year: number | null; secs: string[] };
export function place(r: Row): Film | null {
  const t = r.title, inPastimes = r.secs.filter((s) => /pastime/i.test(s) && !/prabhupada/i.test(s)), listed = r.secs.some((s) => /glorif/i.test(s));
  if (!inPastimes.length && NOT_HIM.test(t)) return null;
  const occasion = occasionOf(t);
  const own = /vyas(a)?[ -]?puja (speech|lecture)|why gaudiyas celebrate/i.test(t);
  const room: FilmRoom = own ? "vyasa-puja" : inPastimes.length && !/glorification by/i.test(t) ? "pastimes"
    : occasion === "vyasa-puja" ? "vyasa-puja" : occasion !== "other" ? "glorifications"
    : /pastime|leela|merciful glance|last wish|\bevent$|symptoms|speaking on how|story of iskcon/i.test(t) ? "pastimes" : /remember|remembr|memor|recollect|colleague/i.test(t) ? "memories" : "glorifications";
  if (!own && !inPastimes.length && !listed && occasion === "other" && !/glorif|glories|tribute|offering|remem|memor|pastime|leela|colleague|merciful/i.test(t)) return null;
  return { slug: r.slug, title: tidy(t), youtube_id: r.youtube_id, channel: r.channel, date: r.date, room, occasion, own, year: yearIn(t, occasion) ?? (r.year ? real(r.year) : null),
    by: own ? "Śrīla Gurudeva" : SPEAKERS.find(([re]) => re.test(t))?.[1] || CHANNELS[r.channel || ""] || null,
    lang: langOf(t) || (inPastimes.length ? (inPastimes.some((s) => /english/i.test(s)) ? "English" : inPastimes.some((s) => /hindi/i.test(s)) ? "Hindi" : null) : null) };
}

/** Every film about him, each in one place only. Newest festival first, films without a year last. */
export async function allFilms(): Promise<Film[]> {
  if (!hasDb()) return [];
  try {
    const rows = (await sql`with inside as (select i.youtube_id, array_agg(s.name) as secs from video_section_items i join video_sections s on s.id = i.section_id where not i.removed and s.name ~* '(glorif|pastime)' and s.name !~* 'prabhupada' group by 1)
      select v.slug, v.title, v.youtube_id, v.channel, to_char(v.date, 'YYYY-MM-DD') as date, v.year, coalesce(i.secs, '{}') as secs from videos v left join inside i on i.youtube_id = v.youtube_id
      where v.status = 'published' and v.youtube_id is not null and (i.youtube_id is not null or (v.title ~* ${HIM} and v.title ~* ${TOPIC})) order by v.title`) as Row[];
    return rows.map(place).filter((f): f is Film => !!f).sort((a, b) => (b.year || 0) - (a.year || 0) || (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
  } catch { return []; }
}
/** For pages that show only a few. “Glorifications” here also holds the Vyāsa-pūjā films. */
export async function filmsAbout(kind: FilmKind, limit = 9): Promise<{ films: Film[]; total: number }> {
  const xs = (await allFilms()).filter((f) => !f.own && (kind === "glorifications" ? f.room === kind || f.room === "vyasa-puja" : f.room === kind));
  return { films: xs.slice(0, limit), total: xs.length };
}
