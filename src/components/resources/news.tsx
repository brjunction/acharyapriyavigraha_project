/* News and updates: everything new, the announcements, and the programmes. Written in the Studio under Announcements:
   the kind chosen there decides the page (Event: Programmes; the others: Announcements). Everything is on the first page. */
import Link from "next/link";
import { ArrowRight, CalendarDays, Facebook, Instagram, MapPin, Megaphone, MessageCircle, Youtube, type LucideIcon } from "lucide-react";
import { sql, hasDb } from "@/lib/db";
import { SITE_UPDATES, SOCIAL } from "@/lib/resources";
import { VMask } from "@/components/motifs";
import { NewsList } from "./news-list";
import s from "./news.module.css";

export type NewsItem = { date: string; title: string; text: string; href?: string; cta?: string; kind?: string; urgent?: boolean; img?: string; pos?: string; phone?: boolean };
type Row = { title: string; body: string | null; kind: string; cta_label: string | null; cta_url: string | null; date: string; until: string | null; posted: string };
type Day = { date: string; until?: string | null; title: string; text?: string | null; place?: string | null; href?: string | null; cta?: string | null };

export const NEWS_PAGES = {
  updates: { tab: "All news", title: "News and updates", intro: "What is new in Taptajīvanam, and from the mission of Śrīla Gurudeva." },
  announcements: { tab: "Announcements", title: "Announcements", intro: "Notices for everyone." },
  programmes: { tab: "Programmes", title: "Programmes and schedules", intro: "Festivals, classes and events." },
  news: { tab: "", title: "News and updates", intro: "What is new in Taptajīvanam, and from the mission of Śrīla Gurudeva." },
} as const;
export type NewsSlug = keyof typeof NEWS_PAGES;
export const isNews = (x: string): x is NewsSlug => Object.hasOwn(NEWS_PAGES, x);

const W = "mx-auto max-w-[1180px] px-5 sm:px-6";
const KIND: Record<string, string> = { notice: "Announcement", urgent: "Important", event: "Programme", new: "New" };
const clean = (t: string | null) => String(t || "").replace(/<[^>]+>/g, " ").trim();
const FOLLOW: Record<string, LucideIcon> = { YouTube: Youtube, Instagram, Facebook, WhatsApp: MessageCircle };

export async function News({ slug }: { slug: NewsSlug }) {
  const rows = hasDb() ? ((await sql`select title, body, kind, cta_label, cta_url, to_char(coalesce(starts_at, created_at), 'YYYY-MM-DD') as date, to_char(ends_at, 'YYYY-MM-DD') as until, to_char(created_at, 'YYYY-MM-DD') as posted from announcements where active and (kind = 'event' or ((starts_at is null or starts_at <= now()) and (ends_at is null or ends_at::date >= current_date))) order by coalesce(starts_at, created_at) desc limit 500`.catch(() => [])) as Row[]) : [];
  const asNews = (r: Row): NewsItem => ({ date: r.kind === "event" ? r.posted : r.date, title: r.title, text: [r.kind === "event" && when(r.date, r.until), clean(r.body)].filter(Boolean).join("\n"), href: r.cta_url || undefined, cta: r.cta_label || undefined, kind: KIND[r.kind] || KIND.notice, urgent: r.kind === "urgent" });
  const at = slug === "news" ? "updates" : slug; const page = NEWS_PAGES[slug];
  return (
    <div className="bg-white">
      <section className={s.head}>
        <VMask name="mandala-gold" className={s.mandala} />
        <div className={`${W} pt-10 sm:pt-14`}>
          <h1 className="text-[31px] leading-[1.1] !text-white sm:text-[42px]">{page.title}</h1>
          <p className="mt-3 max-w-[36rem] text-[15.5px] leading-[1.7] text-[#d8e8da] sm:text-[16.5px]">{page.intro}</p>
          <nav aria-label="News and updates" className={`${s.tabs} mt-8 sm:mt-10`}>
            {(["updates", "announcements", "programmes"] as const).map((k) => <Link key={k} href={`/resources/${k}`} aria-current={at === k ? "page" : undefined} className={s.tab}>{NEWS_PAGES[k].tab}</Link>)}
            <Link href="/resources/vaishnava-calendar" className={s.tab}>Gurudeva calendar</Link>
          </nav>
        </div>
      </section>

      <div className={`${W} py-10 sm:py-14`}>
        {at === "programmes" ? <Programmes rows={rows} />
          : <Listed items={at === "updates" ? [...rows.map(asNews), ...SITE_UPDATES].sort((a, b) => b.date.localeCompare(a.date)) : rows.filter((r) => r.kind !== "event").map(asNews)} />}
      </div>

      <section className="border-t border-[#dce8da] bg-[#f3f8f1]">
        <div className={`${W} flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between`}>
          <div><h2 className="text-[19px] text-[#12331f] sm:text-[21px]">Śrīla Gurudeva’s words every day</h2><p className="mt-1 text-[14.5px] text-[#4c6153]">Receive the daily offering on your phone, or follow it where you like.</p></div>
          <ul className="flex flex-wrap gap-2.5">{SOCIAL.filter((x) => x.title.startsWith("Taptajīvanam")).reverse().map((x) => { const I = FOLLOW[x.tag!]; const first = x.tag === "WhatsApp"; return <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer" className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-medium transition ${first ? "bg-[#1d5a37] text-white hover:bg-[#12402a]" : "bg-white text-[#1f3a29] ring-1 ring-[#cfe0cd] hover:text-[#1d5a37] hover:ring-[#7fae8b]"}`}><I size={17} />{x.tag}</a></li>; })}</ul>
        </div>
      </section>
    </div>
  );
}

const Listed = ({ items }: { items: NewsItem[] }) => items.length ? <NewsList items={items} /> : <Quiet icon={Megaphone} title="No announcement at this moment" text="When there is a notice for the devotees, it will stand here." href="/resources/updates" link="See all news" />;

function Quiet({ icon: I, title, text, href, link }: { icon: LucideIcon; title: string; text: string; href: string; link: string }) {
  return <div className="rounded-[20px] bg-[#f3f8f1] px-6 py-16 text-center sm:py-20"><span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white text-[#2f6b41] shadow-[0_14px_26px_-18px_rgba(15,58,38,.7)]"><I size={24} strokeWidth={1.7} /></span><h2 className="mt-5 text-[20px] text-[#12331f] sm:text-[22px]">{title}</h2><p className="mx-auto mt-2 max-w-[28rem] text-[15px] leading-relaxed text-[#4c6153]">{text}</p><Link href={href} className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#1d5a37] px-6 text-[14px] font-medium text-white transition hover:bg-[#12402a]">{link}<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link></div>;
}

/** What is coming, nearest first, then what has been. Festivals of the Gurudeva calendar stand among the coming ones. */
async function Programmes({ rows }: { rows: Row[] }) {
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // the day in India
  const cal = hasDb() ? ((await sql`select distinct on (date, title) to_char(date, 'YYYY-MM-DD') as date, title, description as text, location as place, link as href from calendar_events where status = 'published' and date >= ${today}::date and date <= ${today}::date + 120 and kind in ('festival', 'appearance', 'disappearance') order by date, title limit 12`.catch(() => [])) as Day[]) : [];
  const events: Day[] = rows.filter((r) => r.kind === "event").map((r) => ({ date: r.date, until: r.until, title: r.title, text: clean(r.body), href: r.cta_url, cta: r.cta_label }));
  const coming = [...events.filter((e) => (e.until || e.date) >= today), ...cal].sort((a, b) => a.date.localeCompare(b.date)); const past = events.filter((e) => (e.until || e.date) < today);
  if (!coming.length && !past.length) return <Quiet icon={CalendarDays} title="The next programmes are being arranged" text="Festivals, classes and events will stand here with their day and place." href="/resources/vaishnava-calendar" link="Open the Gurudeva calendar" />;
  return <div className="space-y-14">{coming.length > 0 && <Days title="Coming up" days={coming} />}{past.length > 0 && <Days title="Past programmes" days={past.slice(0, 40)} quiet />}</div>;
}
const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
const when = (d: string, until?: string | null) => `${fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${until && until > d ? `, until ${fmt(until, { day: "numeric", month: "long" })}` : ""}`;
function Days({ title, days, quiet }: { title: string; days: Day[]; quiet?: boolean }) {
  return (
    <section><h2 className="text-[21px] text-ink sm:text-[25px]">{title}</h2>
      <ol className="mt-5 border-t border-line">{days.map((d, i) => { const out = d.href && /^https?:/.test(d.href); return (
        <li key={i} className="grid grid-cols-[68px_minmax(0,1fr)] items-start gap-5 border-b border-line py-5 sm:grid-cols-[84px_minmax(0,1fr)_auto] sm:items-center sm:gap-8">
          <time dateTime={d.date} className={`flex flex-col items-center rounded-2xl py-2.5 ${quiet ? "bg-band text-ink-2" : "bg-[#e6f1e4] text-[#1d5a37]"}`}><span className="text-[25px] font-semibold leading-7 tracking-[-0.03em] tabular-nums">{fmt(d.date, { day: "numeric" })}</span><span className="text-[12.5px] font-medium">{fmt(d.date, { month: "short" })}</span></time>
          <div className="min-w-0"><p className="text-[13px] text-ink-3">{when(d.date, d.until)}</p><h3 className="mt-0.5 text-[17px] leading-snug text-ink">{d.title}</h3>{d.text && <p className="mt-1 max-w-[42rem] whitespace-pre-line text-[14.5px] leading-[1.65] text-ink-2">{d.text}</p>}{d.place && <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] text-ink-2"><MapPin size={14} className="text-[#2f6b41]" />{d.place}</p>}</div>
          {d.href && <a href={d.href} {...(out ? { target: "_blank", rel: "noreferrer" } : {})} className="group col-start-2 inline-flex items-center gap-1 text-[14px] font-medium text-[#1d5a37] sm:col-start-auto">{d.cta || "Details"}<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></a>}
        </li>); })}</ol>
    </section>
  );
}
