/* Three home page sections that open the archive itself: the subject index, the shelves, and the WebFolio as an open book.
   Everything listed here comes from the archive, so names and numbers stay true as it grows. */
import Link from "next/link";
import { ArrowRight, Headphones, Music2, Video, BookOpen, FileText, Newspaper, Quote, Network, Columns2, Search, WifiOff, Download, MonitorDown, type LucideIcon } from "lucide-react";
import type { FSec } from "@/lib/webfolio/data";
import { VMask, Padma } from "@/components/motifs";

const W = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const SERIF = { fontFamily: "var(--font-reading-serif)" };
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2621d]";

const Kicker = ({ children, light }: { children: React.ReactNode; light?: boolean }) => (
  <p className={`flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.22em] sm:text-[11px] ${light ? "text-[#f3c77a]" : "text-[#853500]"}`}><Padma className="size-4" layers={2} />{children}</p>
);
const H2 = ({ children, light }: { children: React.ReactNode; light?: boolean }) => (
  <h2 className={`mt-3 text-balance text-[24px] font-semibold leading-[1.15] tracking-[-0.025em] sm:mt-4 sm:text-[30px] lg:text-[36px] ${light ? "text-[#fff1da]" : "text-[#1a1a1a]"}`}>{children}</h2>
);

/** How much a WebFolio chapter holds: books and subjects are counted themselves, the rest by what is inside them. */
export function chapterCount(s: FSec) {
  if (s.key === "books") return s.groups.length;
  if (s.key === "tattva") return s.groups.filter((g) => g.key !== "verses").length;
  return s.groups.reduce((a, g) => a + (g.count || 0), 0);
}

/* ------------------------------------------------------------------ Tattva: the index at the back of a book */
type Subject = { name: string; slug: string; parent: string | null };
const sortName = (n: string) => n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/^the /i, "").toUpperCase();

export function SubjectIndex({ topics }: { topics: Subject[] }) {
  // The whole list while it fits on the page; later only the main subjects, with the rest behind “Topics A–Z”.
  const shown = topics.length > 90 ? topics.filter((t) => !t.parent) : topics;
  const letters = new Map<string, Subject[]>();
  [...shown].sort((a, b) => sortName(a.name).localeCompare(sortName(b.name))).forEach((t) => { const l = sortName(t.name)[0] || "#"; letters.set(l, [...(letters.get(l) || []), t]); });
  const ways: [string, LucideIcon, string][] = [["/tattva", Network, "Topics A–Z"], ["/teachings/quotes", Quote, "Quotes"], ["/teachings/instructions", FileText, "Instructions & desires"], ["/search", Search, "Search everything"]];
  return (
    <section className="relative isolate bg-[#fffaf2] py-16 sm:py-24">
      <div className={`${W} grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-20`}>
        <div className="reveal lg:sticky lg:top-28 lg:self-start">
          <Kicker>Tattva</Kicker>
          <H2>Follow one subject through everything he said</H2>
          <p className="mt-4 text-[14px] leading-relaxed text-[#525252] sm:text-[15px]">Open a topic — Guru-tattva, the Holy Name, separation — and find his quotes, lectures, videos and articles on it together, each with its exact source.</p>
          <ul className="mt-7 grid grid-cols-2 gap-x-6 border-t border-[#ead9bd] lg:grid-cols-1">
            {ways.map(([h, I, t]) => <li key={h} className="border-b border-[#ead9bd]"><Link href={h} className={`group flex h-full min-h-12 items-center gap-3 py-2.5 text-[13.5px] font-medium leading-snug text-[#1a1a1a] transition hover:text-[#853500] sm:text-[14.5px] ${FOCUS}`}><I size={16} className="shrink-0 text-[#853500]" />{t}<ArrowRight size={15} className="ml-auto shrink-0 text-[#c2621d] transition group-hover:translate-x-1" /></Link></li>)}
          </ul>
        </div>
        <nav aria-label="Topics" className="reveal columns-2 gap-x-5 [column-rule:1px_solid_#f0e3cc] sm:columns-3 sm:gap-x-8">
          {shown.length ? [...letters].map(([l, list]) => (
            <div key={l} className="mb-2.5 grid break-inside-avoid grid-cols-[20px_minmax(0,1fr)] sm:mb-4 sm:grid-cols-[30px_minmax(0,1fr)]">
              <p aria-hidden className="text-[19px] leading-[1.45] text-[#c2621d] sm:text-[24px] sm:leading-[1.25]" style={SERIF}>{l}</p>
              <ul>{list.map((t) => <li key={t.slug}><Link href={`/tattva/${t.slug}`} className={`block py-[5px] text-[13px] leading-snug text-[#3f2a1c] decoration-[#c2621d]/50 underline-offset-4 transition hover:text-[#853500] hover:underline sm:text-[14.5px] ${FOCUS}`}>{t.name}</Link></li>)}</ul>
            </div>)) : <p className="text-[13.5px] text-[#6b5a4c]">The subjects are being prepared.</p>}
        </nav>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ Everything, in one place: three shelves */
type Row = [href: string, icon: LucideIcon, title: string, desc: string, chapter?: string];
const SHELVES: { title: string; photo: string; thumb?: string; pos: string; rows: Row[] }[] = [
  { title: "Listen & watch", photo: "/photos/gurudeva-garland.webp", thumb: "/photos/menu-garland.webp", pos: "50% 14%", rows: [
    ["/teachings/audio", Headphones, "Audio lectures", "By year, place, scripture and type, with transcriptions.", "lectures"],
    ["/teachings/kirtans", Music2, "Kīrtanas & bhajanas", "Songs he sang, by song, author and place.", "kirtans"],
    ["/teachings/videos", Video, "Videos", "Every video from the channels, sorted for you.", "videos"]] },
  { title: "Read", photo: "/photos/gurudeva-writing.webp", pos: "0% 0%", rows: [
    ["/teachings/books", BookOpen, "Books", "Four readers, translations, search inside.", "books"],
    ["/teachings/articles", FileText, "Articles", "Essays and compilations by many authors.", "articles"],
    ["/teachings/magazines", Newspaper, "Magazines", "Issues of the magazines, to read online.", "magazines"]] },
  { title: "Study", photo: "/photos/gurudeva-library.webp", thumb: "/photos/menu-library.webp", pos: "50% 58%", rows: [
    ["/teachings/quotes", Quote, "Compilations", "Quotes, instructions, desires, verses and stories.", "compilations"],
    ["/tattva", Network, "Tattva", "Every subject, with everything said on it."],
    ["/webfolio", Columns2, "WebFolio", "The whole archive as one document — offline too."]] },
];

export function Shelves({ folio, subjects }: { folio: FSec[]; subjects: number }) {
  const n = (href: string, chapter?: string) => { if (href === "/tattva") return subjects; const s = folio.find((x) => x.key === chapter); return s ? chapterCount(s) : 0; };
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#f8d7a4_0%,#f3b363_100%)] py-16 sm:py-24">
      <div className={W}>
        <div className="reveal"><Kicker>On this website</Kicker><H2>Everything, in one place</H2></div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 md:grid-cols-3 lg:gap-6">
          {SHELVES.map((s) => (
            <div key={s.title} className="reveal flex flex-col overflow-hidden rounded-[20px] bg-[#fffaf2] shadow-[0_24px_44px_-30px_rgba(90,30,0,.6)]">
              <div className="flex items-center gap-4 px-5 pb-1 pt-5 md:block md:p-0">
                {/* A close square portrait on phones, the wide photograph from tablets up. */}
                <picture className="block shrink-0">{s.thumb && <source media="(max-width: 767px)" srcSet={s.thumb} />}<img src={s.photo} alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva" loading="lazy" className="size-[76px] shrink-0 rounded-2xl object-cover md:aspect-[4/3] md:h-auto md:w-full md:rounded-none" style={{ objectPosition: s.pos }} /></picture>
                <h3 className="text-[21px] font-semibold tracking-[-0.015em] text-[#853500] md:px-5 md:pt-5 lg:px-6">{s.title}</h3>
              </div>
              <ul className="px-5 pb-3 pt-1 lg:px-6">
                {s.rows.map(([h, I, t, d, c]) => { const k = n(h, c); return (
                  <li key={h} className="border-t border-[#efe0c6] first:border-t-0">
                    <Link href={h} className={`group flex gap-3.5 py-3.5 ${FOCUS}`}>
                      <I size={19} strokeWidth={1.7} className="mt-0.5 shrink-0 text-[#c2621d]" />
                      <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-3"><span className="text-[15px] font-semibold text-[#1a1a1a] transition group-hover:text-[#853500]">{t}</span>{k > 0 && <span className="text-[13px] tabular-nums text-[#8a5a2b]">{k.toLocaleString("en-IN")}</span>}</span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-[#5f4c3a]">{d}</span></span>
                    </Link>
                  </li>); })}
              </ul>
            </div>))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ WebFolio: the archive as an open book */
const FEATURES: [LucideIcon, string, string][] = [
  [Search, "Search everything", "Any word, typed without diacritics"],
  [WifiOff, "Completely offline", "Every page, book and transcription, with no internet"],
  [Download, "Download audio", "Lectures and kīrtanas, kept on your device"],
  [MonitorDown, "Install as an app", "One tap, and it opens like any app"],
];

/** One line of a printed contents page: name, dotted leader, number. */
const Line = ({ href, name, n, strong }: { href: string; name: string; n?: number; strong?: boolean }) => (
  <li><Link href={href} className={`group flex items-baseline gap-2 py-[5px] leading-snug transition hover:text-[#853500] sm:py-1 lg:py-[5px] ${strong ? "text-[17px] text-[#2a0d03] sm:text-[15.5px] lg:text-[17px]" : "text-[15px] text-[#3f2a1c] sm:text-[14px] lg:text-[15px]"} ${FOCUS}`}>
    <span className="min-w-0">{name}</span><span aria-hidden className="mb-[3px] min-w-4 flex-1 self-end border-b border-dotted border-[#b98a55]" />{!!n && <span className="tabular-nums text-[#8a5a2b]">{n.toLocaleString("en-IN")}</span>}
  </Link></li>
);

export function WebFolioBook({ folio }: { folio: FSec[] }) {
  const chapters = folio.filter((s) => s.key !== "website" && s.key !== "pages" && (s.key === "gurudeva" || chapterCount(s) > 0));
  const first = folio.find((s) => s.key === "gurudeva");
  const pages = (first?.groups || []).filter((g) => g.count !== 0).slice(0, 7);
  return (
    <section className="relative isolate overflow-hidden bg-[radial-gradient(70%_90%_at_78%_35%,#7d1c16_0%,#560f0f_50%,#3d090b_100%)] py-16 text-[#fff1da] sm:py-24">
      <VMask name="mandala-gold" className="pointer-events-none absolute -right-40 top-1/2 -z-10 size-[860px] -translate-y-1/2 text-[#f3c77a] opacity-[0.06]" />
      <div className={W}>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div className="reveal">
            <Kicker light>WebFolio</Kicker>
            <H2 light>The whole archive, as one book you can carry</H2>
            <p className="mt-4 text-[14px] leading-relaxed text-[#ffe9cc]/85 sm:text-[15.5px]">Every lecture, transcription, book, compilation and page — arranged like documentation, searchable in an instant, and yours to keep offline.</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Link href="/webfolio" className={`group inline-flex h-11 items-center gap-2 rounded-full bg-[#f3c77a] px-5 text-[14px] font-semibold text-[#3d090b] transition hover:bg-[#ffd994] sm:h-12 sm:px-6 ${FOCUS}`}>Open WebFolio<ArrowRight size={16} className="transition group-hover:translate-x-0.5" /></Link>
              <Link href="/webfolio/download" className={`inline-flex h-11 items-center rounded-full border border-[#f3c77a]/45 px-5 text-[14px] font-semibold transition hover:border-[#f3c77a] hover:bg-white/5 sm:h-12 sm:px-6 ${FOCUS}`}>Download for offline</Link>
            </div>
            <p className="mt-6 text-[13px] leading-relaxed text-[#ffe9cc]/75">On every device: Android, iPhone & iPad, Windows, Mac, Linux, or any browser.</p>
          </div>

          {/* The open book. On a phone it is a single page: the contents. */}
          <div className="reveal relative rounded-[10px] bg-[linear-gradient(120deg,#8f2a1a,#5a1410)] p-2 shadow-[0_50px_80px_-34px_rgba(0,0,0,.85)] ring-1 ring-[#f3c77a]/40 sm:p-2.5">
            <div className="relative grid overflow-hidden rounded-[5px] bg-[#fffaf0] shadow-[inset_0_0_0_1px_#ecdcbd] sm:grid-cols-2" style={SERIF}>
              <div className="px-6 py-7 sm:py-8 sm:pl-6 sm:pr-7 lg:pl-8 lg:pr-9">
                <p className="text-center text-[21px] text-[#853500]">Contents</p>
                <span aria-hidden className="mx-auto mb-4 mt-2 block h-px w-12 bg-[#c2621d]/60" />
                <ul>{chapters.map((s) => <Line key={s.key} href={`/webfolio/${s.key}`} name={s.title} n={chapterCount(s)} strong />)}</ul>
              </div>
              <div className="hidden px-6 py-8 sm:block sm:pl-7 sm:pr-6 lg:pl-9 lg:pr-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/photos/menu-seated-1.webp" alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva" loading="lazy" className="mx-auto size-28 rounded-[3px] object-cover ring-1 ring-[#d9bd8c] ring-offset-4 ring-offset-[#fffaf0] lg:size-32" />
                <p className="mb-3 mt-5 text-center text-[21px] text-[#853500]">{first?.title || "Śrīla Gurudeva"}</p>
                <ul>{pages.map((g) => <Line key={g.key} href={`/webfolio/gurudeva/${g.key}`} name={g.title} n={g.count} />)}</ul>
              </div>
              <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-20 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(110,60,15,.13)_42%,rgba(80,35,5,.34)_50%,rgba(110,60,15,.13)_58%,transparent)] sm:block" />
            </div>
            <span aria-hidden className="absolute -bottom-7 right-10 h-10 w-4 bg-[#e8913c] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)] sm:right-14" />
          </div>
        </div>

        <ul className="reveal mt-16 grid grid-cols-2 gap-x-5 gap-y-7 border-t border-[#f3c77a]/25 pt-8 sm:mt-20 lg:grid-cols-4 lg:gap-x-8">
          {FEATURES.map(([I, t, d]) => <li key={t}><I size={20} strokeWidth={1.7} className="text-[#f3c77a]" /><p className="mt-3 text-[14px] font-semibold sm:text-[15px]">{t}</p><p className="mt-1 text-[13px] leading-snug text-[#ffe9cc]/75">{d}</p></li>)}
        </ul>
      </div>
    </section>
  );
}
