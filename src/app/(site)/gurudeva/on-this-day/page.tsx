import Link from "next/link";
import { ArrowRight, CalendarHeart, ChevronLeft, ChevronRight } from "lucide-react";
import { sql, hasDb } from "@/lib/db";
import { PageHero } from "@/components/ui";
import { LectureRow } from "@/components/lecture";
import { toLecture } from "@/lib/cms/library";
import { wordsFor } from "@/lib/content/his-words";

export const revalidate = 3600;
export const metadata = { title: "On this day — Śrīla Gurudeva", description: "What Śrī Śrīmad Gour Govinda Swāmī Gurudeva did, said and wrote on this day of the year: moments of his life, lectures, diary pages and quotations.", alternates: { canonical: "/gurudeva/on-this-day" } };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const q = async (p: Promise<any[]>) => { try { return await p; } catch { return []; } };
const key = (mm: number, dd: number) => `${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
const name = (k: string) => `${Number(k.slice(3))} ${MONTHS[Number(k.slice(0, 2)) - 1]}`;
const dayNo = (k: string) => Math.floor((Date.UTC(2024, Number(k.slice(0, 2)) - 1, Number(k.slice(3))) - Date.UTC(2024, 0, 1)) / 864e5);
const url = (k: string) => `/gurudeva/on-this-day?d=${k}`;

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="mb-4 text-[25px] font-semibold leading-tight text-ink sm:text-[28px]">{children}</h2>;

/** On this day: his words, his life, his lectures and his diary on one day of the year, any year. */
export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const sp = await searchParams; const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const m0 = /^(\d{2})-(\d{2})$/.exec(sp.d || ""); let m = m0 ? Number(m0[1]) : now.getMonth() + 1; let d = m0 ? Number(m0[2]) : now.getDate();
  if (m < 1 || m > 12) m = 1; if (d < 1 || d > DAYS[m - 1]) d = 1;
  const shift = (k: number) => { const t = new Date(Date.UTC(2024, m - 1, d + k)); return key(t.getUTCMonth() + 1, t.getUTCDate()); };
  const [words, [moments, lectures, diary, days]] = await Promise.all([wordsFor(m, d), hasDb() ? Promise.all([
    q(sql`select slug, year, title, summary, place, image from life_events where status = 'published' and month = ${m} and day = ${d} order by year`),
    q(sql`select slug, code, title, kind, type, to_char(date, 'YYYY-MM-DD') date, date_note, place, country, scripture, canto, chapter, verse, language, series, topics, duration_sec, audio_url, audio_direct, audio_direct2, transcript_status from audios where status = 'published' and extract(month from date) = ${m} and extract(day from date) = ${d} order by date`),
    q(sql`select slug, to_char(date, 'YYYY-MM-DD') date, place, left(coalesce(translation, ''), 420) excerpt from diary_entries where status = 'published' and extract(month from date) = ${m} and extract(day from date) = ${d} order by date`),
    // which days of the year hold anything, for the month strip
    q(sql`select k, count(*)::int n from (select to_char(make_date(2000, month, day), 'MM-DD') k from life_events where status = 'published' and month is not null and day is not null union all select to_char(date, 'MM-DD') from audios where status = 'published' and date is not null union all select to_char(date, 'MM-DD') from diary_entries where status = 'published' and date is not null) x group by k`),
  ]) : [[], [], [], []] as any[][]]);
  const has = new Map((days as any[]).map((r) => [r.k as string, r.n as number]));
  const total = moments.length + lectures.length + diary.length;
  const title = `${d} ${MONTHS[m - 1]}`; const here = dayNo(key(m, d));
  const near = [...has.keys()].filter((k) => k !== key(m, d)).map((k) => ({ k, far: Math.min((dayNo(k) - here + 366) % 366, (here - dayNo(k) + 366) % 366) })).sort((a, b) => a.far - b.far).slice(0, 4).sort((a, b) => dayNo(a.k) - dayNo(b.k));
  const pill = "inline-flex h-11 items-center gap-1 rounded-full border border-line-strong px-4 text-[17px] text-ink-2 transition hover:border-ink hover:text-ink";
  return (
    <>
      <PageHero crumbs={[{ href: "/gurudeva", label: "Śrīla Gurudeva" }, { label: "On this day" }]} icon={CalendarHeart} title={`On this day · ${title}`} intro="What Śrīla Gurudeva did, said and wrote on this day of the year, in any year, with a few of his words for today." />
      <div className="mx-auto max-w-[1000px] px-5 pb-20 pt-8 sm:px-8">
        <nav aria-label="Choose a day" className="flex flex-wrap items-center justify-between gap-3">
          <Link href={url(shift(-1))} className={pill}><ChevronLeft size={16} /><span className="max-sm:hidden">Previous day</span><span className="sm:hidden">{name(shift(-1))}</span></Link>
          <form action="/gurudeva/on-this-day" className="flex items-center gap-2 max-sm:order-3 max-sm:w-full"><select name="d" key={key(m, d)} defaultValue={key(m, d)} aria-label="Day of the year" className="h-11 rounded-full border border-line-strong bg-white px-4 text-[17px] max-sm:flex-1">{MONTHS.map((mn, i) => Array.from({ length: DAYS[i] }, (_, j) => key(i + 1, j + 1))).flat().map((k) => <option key={k} value={k}>{name(k)}{has.get(k) ? " •" : ""}</option>)}</select><button className="h-11 rounded-full bg-saffron px-5 text-[17px] font-medium text-white transition hover:brightness-110">Go</button></form>
          <Link href={url(shift(1))} className={pill}><span className="max-sm:hidden">Next day</span><span className="sm:hidden">{name(shift(1))}</span><ChevronRight size={16} /></Link>
        </nav>
        <div className="mt-5 grid grid-cols-7 gap-1 sm:grid-cols-[repeat(16,minmax(0,1fr))]" aria-label={`Days of ${MONTHS[m - 1]}`}>{Array.from({ length: DAYS[m - 1] }, (_, i) => { const k = key(m, i + 1); const n = has.get(k) || 0; const on = i + 1 === d; return <Link key={k} href={url(k)} aria-current={on ? "date" : undefined} title={n ? `${n} in the archive` : undefined} className={`flex h-11 flex-col items-center justify-center rounded-lg text-[17px] tabular-nums transition ${on ? "bg-ink font-semibold text-white" : n ? "bg-saffron/10 font-medium text-ink hover:bg-saffron/20" : "text-ink-3 hover:bg-band"}`}>{i + 1}{n > 0 && !on && <span className="-mt-0.5 size-1 rounded-full bg-saffron" />}</Link>; })}</div>

        <section className="mt-12" aria-label="From his words">
          <H2>From his words</H2>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-[#ecdcbd] ring-1 ring-[#ecdcbd] md:grid-cols-2">
            {words.map((w, i) => (
              <figure key={w.text} className={`flex flex-col bg-[#fdf8ee] ${i === 0 ? "px-6 py-9 sm:px-12 sm:py-12 md:col-span-2 md:text-center" : "px-6 py-7 sm:px-9"}`}>
                <blockquote className={`text-balance text-ink ${i === 0 ? "text-[25px] leading-[1.45] sm:text-[30px]" : "text-[20px] leading-[1.6]"}`}>“{w.text.replace(/^[“"]|[”"]$/g, "")}”</blockquote>
                <figcaption className={`mt-auto pt-5 text-[17px] text-ink-2`}>
                  {w.href ? <Link href={w.href} className="font-medium text-saffron underline decoration-saffron/35 underline-offset-4 hover:decoration-saffron">{w.source}</Link> : <span className="font-medium text-saffron">{w.source}</span>}
                  {w.note && <span className="block text-ink-3">{w.note}</span>}
                </figcaption>
              </figure>))}
          </div>
          <p className="mt-3 text-[17px] text-ink-3">Every day of the year brings other words. Each one opens where it can be read in full.</p>
        </section>

        {moments.length > 0 && <section className="mt-14"><H2>In his life</H2><ol className="divide-y divide-line rounded-2xl border border-line">{(moments as any[]).map((x) => <li key={x.slug}><Link href={`/gurudeva/timeline#m-${x.slug}`} className="flex gap-4 px-5 py-4 hover:bg-band/50">{x.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={x.image} alt="" className="size-20 shrink-0 rounded-lg object-cover" />}<span className="min-w-0"><span className="block text-[17px] tabular-nums text-saffron">{title} {x.year}{x.place ? ` · ${x.place}` : ""}</span><span className="block text-[21px] font-medium text-ink">{x.title}</span>{x.summary && <span className="mt-0.5 block text-[18px] leading-relaxed text-ink-2">{x.summary}</span>}</span></Link></li>)}</ol></section>}
        {lectures.length > 0 && <section className="mt-14"><H2>His lectures on {title}</H2><div className="divide-y divide-line rounded-2xl border border-line px-3">{(lectures as any[]).map((r) => <LectureRow key={r.slug} l={{ ...toLecture(r), ...(r.code ? { href: `/audios/${r.code}` } : {}) }} />)}</div></section>}
        {diary.length > 0 && <section className="mt-14"><H2>From his Devotional Diary</H2><div className={`grid gap-4 ${diary.length > 1 ? "sm:grid-cols-2" : ""}`}>{(diary as any[]).map((x) => <Link key={x.slug} href={`/gurudeva/diaries/${x.slug}`} className="group rounded-2xl border border-[#eadcc0] bg-[#fbf7ef] p-6 transition hover:border-saffron"><span className="block text-[17px] tabular-nums text-saffron">{title} {x.date.slice(0, 4)}{x.place ? ` · ${x.place}` : ""}</span>{x.excerpt && <span className="mt-2 line-clamp-6 text-[19px] leading-relaxed text-ink">{x.excerpt}{x.excerpt.length >= 420 ? "…" : ""}</span>}<span className="mt-3 inline-flex items-center gap-1.5 text-[17px] font-medium text-saffron">Read the page<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></span></Link>)}</div></section>}

        {near.length > 0 && <section className={total ? "mt-14 border-t border-line pt-8" : "mt-14"}>
          <h2 className="text-[21px] font-semibold text-ink">{total ? "Other days nearby" : `Nothing in the archive is dated ${title} yet`}</h2>
          {!total && <p className="mt-1 text-[18px] text-ink-2">These are the nearest days that hold a moment of his life, a lecture or a diary page.</p>}
          <div className="mt-4 flex flex-wrap gap-2.5">{near.map(({ k }) => <Link key={k} href={url(k)} className={pill}>{name(k)}<span className="text-ink-3">· {has.get(k)}</span></Link>)}</div>
        </section>}
      </div>
    </>
  );
}
