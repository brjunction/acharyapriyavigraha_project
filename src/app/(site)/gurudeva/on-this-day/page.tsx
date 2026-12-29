import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { sql, hasDb } from "@/lib/db";
import { LectureRow } from "@/components/lecture";
import { toLecture } from "@/lib/cms/library";
import { wordsFor } from "@/lib/content/his-words";

export const revalidate = 3600;
export const metadata = { title: "On this day — Śrīla Gurudeva", description: "What Śrī Śrīmad Gour Govinda Swāmī Gurudeva did, said and wrote on this day of the year: moments of his life, lectures, films and diary pages.", alternates: { canonical: "/gurudeva/on-this-day" } };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** The days known to the date; every other one is added in the Studio (Life timeline) with its month and day. */
const KEY_DAYS: Record<string, { year: number; title: string; summary: string; href: string }[]> = {
  "09-02": [{ year: 1929, title: "Appearance of Śrīla Gurudeva", summary: "He was born in Jagannāthapura, Odisha, into a family devoted to Śrī Gopāl Jiu for generations.", href: "/gurudeva/iskcon-jagatsinghpur" }],
  "02-12": [{ year: 1976, title: "Śrīla Prabhupāda writes to him", summary: "“You have my full blessings and you try your best and you will be successful.”", href: "/gurudeva/srila-prabhupada" }],
  "04-20": [{ year: 1975, title: "Śrīla Gurudeva accepts sannyāsa", summary: "At the opening of the Śrī Śrī Kṛṣṇa-Balarāma temple in Vṛndāvana, from Śrīla Prabhupāda.", href: "/gurudeva/srila-prabhupada" }],
  "02-09": [{ year: 1996, title: "Disappearance of Śrīla Gurudeva", summary: "He left this world at Śrīdhāma Māyāpur. His samādhi is at ISKCON Bhubaneswar.", href: "/gurudeva/smriti-bhavan#samadhi" }],
};
const q = async (p: Promise<any[]>) => { try { return await p; } catch { return []; } };
const pad = (x: number) => String(x).padStart(2, "0");
const key = (m: number, d: number) => `${pad(m)}-${pad(d)}`;
const say = (k: string) => `${Number(k.slice(3))} ${MONTHS[Number(k.slice(0, 2)) - 1]}`;
const to = (k: string) => `/gurudeva/on-this-day?d=${k}`;
/** Recording titles end with their own date and place; both are shown beside the title here. */
const short = (t: string) => t.replace(/\s+-?\s*(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? \d{4}.*$/i, "").replace(/\s*-\s*$/, "").trim() || t;

/** On this day: his life, lectures, films and diary on one day of the year, in any year. */
export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const sp = await searchParams; const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const today = key(now.getMonth() + 1, now.getDate());
  const m0 = /^(\d{2})-(\d{2})$/.exec(sp.d || ""); let m = m0 ? Number(m0[1]) : now.getMonth() + 1; let d = m0 ? Number(m0[2]) : now.getDate();
  if (m < 1 || m > 12) m = 1; if (d < 1 || d > DAYS[m - 1]) d = 1;
  const here = key(m, d);
  const step = (k: number) => { const t = new Date(Date.UTC(2024, m - 1, d + k)); return key(t.getUTCMonth() + 1, t.getUTCDate()); };
  const month = (k: number) => key(((m - 1 + k + 12) % 12) + 1, 1);
  const [words, [events, lectures, films, diary, days]] = await Promise.all([wordsFor(m, d), hasDb() ? Promise.all([
    q(sql`select slug, year, title, summary, place, image from life_events where status = 'published' and month = ${m} and day = ${d} order by year`),
    q(sql`select slug, code, title, kind, type, to_char(date, 'YYYY-MM-DD') date, date_note, place, country, scripture, canto, chapter, verse, language, series, topics, duration_sec, audio_url, audio_direct, audio_direct2, transcript_status from audios where status = 'published' and date < '1996-02-10' and extract(month from date) = ${m} and extract(day from date) = ${d} order by date`),
    q(sql`select * from (select distinct on (youtube_id) slug, title, youtube_id, place, extract(year from date)::int as year from videos where status = 'published' and youtube_id is not null and date < '1996-02-10' and extract(month from date) = ${m} and extract(day from date) = ${d} order by youtube_id) v order by year, title limit 8`),
    q(sql`select slug, to_char(date, 'YYYY-MM-DD') date, place, left(coalesce(translation, ''), 420) excerpt from diary_entries where status = 'published' and extract(month from date) = ${m} and extract(day from date) = ${d} order by date`),
    // which days of the year hold anything, for the calendar
    q(sql`select k, count(*)::int n from (select to_char(make_date(2000, month, day), 'MM-DD') k from life_events where status = 'published' and month is not null and day is not null union all select to_char(date, 'MM-DD') from audios where status = 'published' and date < '1996-02-10' union all select to_char(date, 'MM-DD') from videos where status = 'published' and date < '1996-02-10' union all select to_char(date, 'MM-DD') from diary_entries where status = 'published' and date is not null) x group by k`),
  ]) : [[], [], [], [], []] as any[][]]);
  const has = new Map<string, number>((days as any[]).map((r) => [r.k, r.n])); for (const k of Object.keys(KEY_DAYS)) has.set(k, (has.get(k) || 0) + 1);
  const moments = [...(events as any[]).map((x) => ({ ...x, href: `/gurudeva/timeline#m-${x.slug}` })), ...(events.length ? [] : KEY_DAYS[here] || [])];
  const total = moments.length + lectures.length + films.length + diary.length;
  const near = (dir: 1 | -1) => { for (let i = 1; i < 366; i++) { const k = step(i * dir); if (has.get(k)) return k; } return null; };
  const [before, after] = total ? [null, null] : [near(-1), near(1)];
  const lead = new Date(Date.UTC(now.getFullYear(), m - 1, 1)).getUTCDay(); // the calendar stands as it does this year
  const nDays = m === 2 && new Date(Date.UTC(now.getFullYear(), 1, 29)).getUTCMonth() !== 1 && d !== 29 ? 28 : DAYS[m - 1];
  const weekday = new Date(Date.UTC(now.getFullYear(), m - 1, d)).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const w = words[0];
  const arrow = "flex size-10 items-center justify-center rounded-full border border-[#e2d3b6] bg-white text-ink-2 transition hover:border-saffron hover:text-saffron";
  const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-5 text-[19px] text-ink sm:text-[21px]">{children}</h2>;
  return (
    <div className="bg-white">
      <section className="border-b border-[#efe4cf] bg-[#fbf6ec]"><div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid items-center gap-9 md:grid-cols-[270px_minmax(0,1fr)] md:gap-14">
          <div className="mx-auto w-full max-w-[250px] md:max-w-none">
            <div className="relative overflow-hidden rounded-xl bg-white text-center shadow-[0_0_0_1px_rgba(133,53,0,.12),0_5px_0_-1px_#f3e8d3,0_6px_0_-1px_rgba(133,53,0,.14),0_10px_0_-2px_#efe1c7,0_30px_40px_-26px_rgba(80,35,5,.55)]">
              <p className="bg-[#853500] py-2.5 text-[15px] font-medium text-[#fff4df]">{MONTHS[m - 1]}</p>
              <p className="pb-1 pt-4 text-[104px] font-semibold leading-none tracking-[-.04em] text-ink tabular-nums">{d}</p>
              <p className="pb-5 text-[13.5px] text-ink-3">{here === today ? "Today" : weekday}</p>
            </div>
          </div>
          <div className="min-w-0 text-center md:text-left">
            <h1 className="text-[29px] leading-tight text-ink sm:text-[36px]">On this day</h1>
            <p className="mt-2 text-[15.5px] leading-relaxed text-ink-2">What Śrīla Gurudeva did, said and wrote on {say(here)}, in any year.</p>
            {w && <figure className="mt-6 border-t border-[#e6d6b8] pt-5"><blockquote className="mx-auto max-w-[38rem] font-serif text-[19px] leading-[1.55] text-ink sm:text-[21px] md:mx-0">{w.text}</blockquote>
              <figcaption className="mt-2.5 text-[13px] text-ink-3">{w.href ? <Link href={w.href} className="underline-offset-2 hover:text-saffron hover:underline">{w.source}{w.note ? `, ${w.note}` : ""}</Link> : <>{w.source}{w.note ? `, ${w.note}` : ""}</>}</figcaption></figure>}
            <div className="mt-7 flex items-center justify-center gap-2.5 md:justify-start"><Link href={to(step(-1))} aria-label={`Previous day, ${say(step(-1))}`} className={arrow}><ChevronLeft size={18} /></Link>{here !== today && <Link href={to(today)} className="flex h-10 items-center rounded-full border border-[#e2d3b6] bg-white px-5 text-[14px] font-medium text-ink transition hover:border-saffron hover:text-saffron">Today</Link>}<Link href={to(step(1))} aria-label={`Next day, ${say(step(1))}`} className={arrow}><ChevronRight size={18} /></Link></div>
          </div>
        </div>
      </div></section>

      <div className="mx-auto grid max-w-[1180px] gap-x-14 gap-y-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-14">
          {!total && <section className="rounded-2xl bg-[#fbf7ef] px-6 py-8 sm:px-8"><H>No recording is dated {say(here)} yet</H><p className="max-w-lg text-[15px] leading-relaxed text-ink-2">New recordings and diary pages are added as they are dated. The nearest days that have something are:</p>
            <div className="mt-5 flex flex-wrap gap-3">{[before, after].map((k) => k && <Link key={k} href={to(k)} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-ink ring-1 ring-[#e2d3b6] transition hover:text-saffron hover:ring-saffron">{say(k)}<ArrowRight size={15} /></Link>)}</div></section>}

          {moments.length > 0 && <section><H>In his life</H><ol className="space-y-4">{moments.map((x: any) => <li key={x.title + x.year}><Link href={x.href} className="group flex items-start gap-5 rounded-2xl bg-[#fbf7ef] p-5 transition hover:bg-[#f7efdf] sm:gap-7 sm:p-6">
            <span className="shrink-0 text-[24px] font-semibold leading-none text-saffron tabular-nums sm:text-[30px]">{x.year}</span>
            <span className="min-w-0 flex-1"><span className="block text-[17px] font-medium leading-snug text-ink group-hover:text-saffron">{x.title}</span>{x.summary && <span className="mt-1.5 block text-[14.5px] leading-relaxed text-ink-2">{x.summary}</span>}{x.place && <span className="mt-1.5 block text-[13px] text-ink-3">{x.place}</span>}</span>
            {x.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={x.image} alt="" className="size-20 shrink-0 rounded-lg object-cover" />}</Link></li>)}</ol></section>}

          {films.length > 0 && <section><H>His classes on {say(here)}</H><div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">{(films as any[]).map((f) => (
            <Link key={f.slug} href={`/teachings/videos/${f.slug}`} className="group block min-w-0"><span className="relative block aspect-video overflow-hidden rounded-xl bg-band">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`https://i.ytimg.com/vi/${f.youtube_id}/mqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /><span className="absolute bottom-3 left-3 flex size-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition group-hover:bg-[#853500]"><Play size={16} fill="currentColor" className="ml-0.5" /></span></span>
              <span className="mt-3 block text-[13px] text-saffron tabular-nums">{[f.year, f.place].filter(Boolean).join(" · ")}</span><span className="mt-0.5 line-clamp-2 block text-[15px] font-medium leading-snug text-ink group-hover:underline">{short(f.title)}</span></Link>))}</div></section>}

          {lectures.length > 0 && <section><H>Audio recordings</H><div className="divide-y divide-line border-y border-line">{(lectures as any[]).map((r) => <LectureRow key={r.slug} l={{ ...toLecture(r), ...(r.code ? { href: `/audios/${r.code}` } : {}) }} />)}</div></section>}

          {diary.length > 0 && <section><H>From his Devotional Diary</H><div className="space-y-4">{(diary as any[]).map((x) => <Link key={x.slug} href={`/gurudeva/diaries/${x.slug}`} className="group block rounded-2xl border border-[#eadcc0] bg-[#fffdf8] p-6 transition hover:border-saffron/50 sm:p-7"><span className="block text-[13px] text-saffron tabular-nums">{[`${say(here)} ${x.date.slice(0, 4)}`, x.place].filter(Boolean).join(" · ")}</span>{x.excerpt && <span className="mt-3 line-clamp-5 block font-serif text-[17px] leading-[1.7] text-ink">{x.excerpt}</span>}<span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-saffron group-hover:underline">Read this page<ArrowRight size={14} /></span></Link>)}</div></section>}

          {words.length > 1 && <section><H>His words for this day</H><div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">{words.slice(1).map((x) => <figure key={x.text} className="border-t border-line pt-5"><blockquote className="font-serif text-[17px] leading-[1.6] text-ink">{x.text}</blockquote><figcaption className="mt-2 text-[13px] text-ink-3">{x.href ? <Link href={x.href} className="underline-offset-2 hover:text-saffron hover:underline">{x.source}{x.note ? `, ${x.note}` : ""}</Link> : <>{x.source}{x.note ? `, ${x.note}` : ""}</>}</figcaption></figure>)}</div></section>}
        </div>

        <aside className="max-lg:order-first lg:sticky lg:top-24 lg:self-start"><nav aria-label="Choose a day" className="mx-auto max-w-[340px]">
          <div className="mb-3 flex items-center justify-between"><Link href={to(month(-1))} aria-label={`${MONTHS[(m + 10) % 12]}`} className="flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-band"><ChevronLeft size={18} /></Link><p className="text-[15px] font-medium text-ink">{MONTHS[m - 1]}</p><Link href={to(month(1))} aria-label={MONTHS[m % 12]} className="flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-band"><ChevronRight size={18} /></Link></div>
          <div className="grid grid-cols-7 text-center text-[12px] text-ink-3">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((x) => <span key={x} className="pb-2">{x}</span>)}</div>
          <div className="grid grid-cols-7 place-items-center gap-y-1">{Array.from({ length: nDays }, (_, i) => { const k = key(m, i + 1); const n = has.get(k) || 0; const on = k === here; return (
            <Link key={k} href={to(k)} scroll={false} aria-current={on ? "date" : undefined} aria-label={`${say(k)}${n ? `, ${n} in the archive` : ""}`} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined} className={`relative flex size-10 items-center justify-center rounded-full text-[14px] tabular-nums transition ${on ? "bg-[#853500] font-medium text-white" : k === today ? "font-medium text-saffron ring-1 ring-saffron/50 hover:bg-saffron/10" : n ? "text-ink hover:bg-saffron/10" : "text-ink-3 hover:bg-band"}`}>{i + 1}{n > 0 && <span className={`absolute bottom-[5px] size-1 rounded-full ${on ? "bg-white" : "bg-saffron"}`} />}</Link>); })}</div>
          <p className="mt-4 flex items-center gap-2 text-[12.5px] text-ink-3"><span className="size-1 rounded-full bg-saffron" />Has something in the archive</p>
        </nav></aside>
      </div>
    </div>
  );
}
