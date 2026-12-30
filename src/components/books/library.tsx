"use client";
import { ReadTabs } from "@/components/articles/header";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, BookOpen, LayoutGrid, List as ListIcon, Check, SlidersHorizontal } from "lucide-react";
import { BookFace } from "./book-face";
import { OpenBook } from "./open-link";
import { pic } from "@/lib/pic";
import { pctOf } from "@/lib/reader-pref";
import { langName, langNative } from "@/lib/content/book-langs";

export type LibBook = { slug: string; title: string; subtitle: string | null; author: string | null; category: string | null; cover_url: string | null; language: string; description: string | null; chapters: number; work?: string | null; size?: string | null; publisher?: string | null; words?: number; first?: string | null; inside?: { id: string; title: string; way?: string[] }[] | null };
const start = (b: LibBook) => (b.first ? `/books/${b.slug}/${b.first}` : `/books/${b.slug}`);
const wayTo = (b: LibBook, w?: string[]) => (w?.length ? `/books/${b.slug}/${w[0]}${w.length > 1 ? `#s-${w[w.length - 1]}` : ""}` : start(b));
const time = (w: number) => { const m = Math.max(1, Math.round(w / 220)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 >= 5 ? ` ${Math.round((m % 60) / 5) * 5} min` : ""}`; };
const facts = (b: LibBook) => [b.chapters ? `${b.chapters} ${b.chapters === 1 ? "chapter" : "chapters"}` : null, b.words ? time(b.words) : null].filter(Boolean).join(" · ");
const pubOf = (b: LibBook) => (b.publisher || "").trim();
const LENGTHS: [string, string, (w: number) => boolean][] = [["short", "Under an hour", (w) => w < 12000], ["medium", "Medium", (w) => w >= 12000 && w < 45000], ["long", "Long", (w) => w >= 45000]];
export type Shelf = { name: string; color: string | null; description: string | null; size?: string | null };
const GRIDS: Record<string, string> = { small: "grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-10 lg:gap-y-12", medium: "grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12 lg:gap-y-12", large: "grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-14" };
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const shelfOf = (b: LibBook) => b.category || "Books";

/** The library: reading language, shelves, search, and every book once (with its other languages beside it). */
export function BookLibrary({ books, shelves: meta, title = "Books", intro = "Choose a book and it opens like a book, over the whole screen.", shelfWord = "All books", today }: { today?: string; books: LibBook[]; shelves: Shelf[]; title?: string; intro?: string; shelfWord?: string }) {
  const sp = useSearchParams(); const router = useRouter();
  const [q, setQ] = useState(""); const shelf = sp.get("shelf") || ""; const [lang, setLang] = useState(""); const [view, setView] = useState<"grid" | "list">("grid"); const [pub, setPub] = useState(""); const [len, setLen] = useState("");
  const [recent, setRecent] = useState<{ slug: string; href: string; title: string; book: string; cover: string | null; index: number; total: number; pct?: number }[]>([]);
  useEffect(() => { try { setLang(localStorage.getItem("tj_book_lang") || ""); setView((localStorage.getItem("tj_book_view") as any) || "grid"); setRecent(JSON.parse(localStorage.getItem("tj_last_books") || "[]").slice(0, 4)); } catch {} }, []);
  const pickLang = (l: string) => { setLang(l); try { localStorage.setItem("tj_book_lang", l); } catch {} };
  const pickView = (v: "grid" | "list") => { setView(v); try { localStorage.setItem("tj_book_view", v); } catch {} };
  const setShelf = (s: string) => router.replace(s ? `?shelf=${encodeURIComponent(s)}` : "?", { scroll: false });
  const color = (n: string) => meta.find((m) => m.name === n)?.color || null;

  const langs = useMemo(() => { const m: Record<string, number> = {}; books.forEach((b) => (m[b.language] = (m[b.language] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1]); }, [books]);
  // one card per work: the reader's language if there is one, otherwise the first
  const works = useMemo(() => {
    const g: Record<string, LibBook[]> = {}; books.forEach((b) => (g[b.work || b.slug] ||= []).push(b));
    return Object.values(g).map((xs) => ({ main: xs.find((x) => x.language === lang) || xs.find((x) => x.language === "en") || xs[0], all: xs }));
  }, [books, lang]);
  const pubs = useMemo(() => { const m: Record<string, number> = {}; books.forEach((b) => { const p = pubOf(b); if (p) m[p] = (m[p] || 0) + 1; }); return Object.entries(m).sort((a, b) => a[0].localeCompare(b[0])); }, [books]);
  const last = recent[0] || null; const feature = books.find((b) => b.slug === last?.slug) || books.find((b) => b.slug === today && b.words) || books.find((b) => b.words);
  const lenOk = (b: LibBook) => { const L = LENGTHS.find((x) => x[0] === len); return !L || L[2](b.words || 0); };
  const list = works.filter(({ main, all }) => (!pub || all.some((x) => pubOf(x) === pub)) && (!len || lenOk(main)) && (!lang || all.some((x) => x.language === lang)) && (!shelf || shelfOf(main) === shelf) && (!q || all.some((b) => fold(`${b.title} ${b.subtitle || ""} ${b.author || ""} ${b.description || ""}`).includes(fold(q)))));
  const order = [...meta.map((m) => m.name), ...Array.from(new Set(books.map(shelfOf))).filter((s) => !meta.some((m) => m.name === s))].filter((s) => books.some((b) => shelfOf(b) === s));
  const groups: [string, typeof list][] = shelf || q || pub || len ? [[shelf || pub || (len ? LENGTHS.find((x) => x[0] === len)![1] : "") || "Results", list]] : order.map((s) => [s, list.filter((w) => shelfOf(w.main) === s)] as [string, typeof list]).filter(([, xs]) => xs.length);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1240px] px-4 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          {title === "Books" ? <ReadTabs at="/teachings/books" /> : <h1 className="text-[21px] leading-tight text-ink sm:text-[26px]">{title}</h1>}
          <div className="flex items-center gap-1 max-sm:w-full">
            <label className="group/s relative block max-sm:flex-1"><span className="sr-only">Find a book</span><Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3 transition-colors group-focus-within/s:text-saffron" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a book" className="h-10 w-full rounded-full bg-[#f6f4f0] pl-10 pr-9 text-[13.5px] text-ink outline-none transition-[width,background-color,box-shadow] duration-300 placeholder:text-ink-3 hover:bg-[#f2efe9] focus:bg-white focus:shadow-[0_0_0_1px_rgba(133,53,0,.35),0_8px_24px_-14px_rgba(80,40,0,.4)] sm:w-[220px] sm:focus:w-[300px]" />{q && <button onClick={() => setQ("")} aria-label="Clear the search" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3 hover:text-ink"><X size={15} /></button>}</label>
            <Filters n={[lang, pub, len].filter(Boolean).length} view={view} onView={pickView} onClear={() => { pickLang(""); setPub(""); setLen(""); }} groups={[
              { label: "Language", value: lang, on: pickLang, options: langs.map(([l, n]) => ({ v: l, l: langNative(l), n })) },
              { label: "Length", value: len, on: setLen, options: LENGTHS.map(([k, l]) => ({ v: k, l, n: works.filter((w) => LENGTHS.find((y) => y[0] === k)![2](w.main.words || 0)).length })).filter((o) => o.n) },
              { label: "Publication", value: pub, on: setPub, options: pubs.map(([p, n]) => ({ v: p, l: p, n })) },
            ]} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-4 pb-24 sm:px-6">
        {!q && !shelf && !lang && !pub && !len && feature && <Feature b={feature} last={last} />}
        <div className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-[15px]">
          {order.length > 1 ? ["", ...order].map((s) => <button key={s || "all"} onClick={() => setShelf(s)} aria-pressed={shelf === s} className={shelf === s ? "font-semibold text-ink" : "text-ink-3 transition-colors hover:text-saffron"}>{s || shelfWord}</button>) : <h2 className="font-semibold text-ink">{q || lang || pub || len ? "Found" : shelfWord}</h2>}
          <span className="text-[13px] tabular-nums text-ink-3">{list.length}</span>
          {[[lang, langNative(lang), () => pickLang("")], [pub, pub, () => setPub("")], [len, LENGTHS.find((x) => x[0] === len)?.[1], () => setLen("")]].map(([on, l, off]: any) => on && <button key={l} onClick={off} aria-label={`Remove ${l}`} className="inline-flex items-center gap-1.5 text-[13px] text-saffron underline-offset-4 hover:underline">{l}<X size={13} /></button>)}
        </div>

        {!list.length ? <p className="py-20 text-center text-[13.5px] text-ink-3">No book matches these choices. <button onClick={() => { setQ(""); pickLang(""); setPub(""); setLen(""); setShelf(""); }} className="mr-2 font-medium text-saffron underline">Show all books</button>{lang && <button onClick={() => pickLang("")} className="underline">Show all languages</button>}</p> : groups.map(([g, xs]) => (
          <section key={g} className={groups.length > 1 ? "mt-9" : "mt-6"}>
            {groups.length > 1 && <div className="mb-7 flex items-baseline gap-2.5 border-b border-line pb-2"><span className="size-2.5 translate-y-[-1px] rounded-full" style={{ background: color(g) || "#c8c8c8" }} /><h2 className="text-[15px] font-semibold text-ink">{g}</h2><span className="text-[12px] text-ink-3">{xs.length}</span>{meta.find((m) => m.name === g)?.description && <span className="hidden truncate text-[12.5px] text-ink-3 sm:inline">— {meta.find((m) => m.name === g)?.description}</span>}</div>}
            {view === "grid" ? <div className={`grid ${GRIDS[meta.find((m) => m.name === g)?.size || "small"] || GRIDS.small}`}>{xs.map(({ main: b, all }) => (
              <div key={b.slug} className="group flex flex-col">
                {b.words ? <OpenBook slug={b.slug} href={start(b)} cover={b.cover_url} label={`Read ${b.title}`} className="relative block">
                    <BookFace src={b.cover_url} title={b.title} sizes="(min-width:1024px) 210px, 44vw" lift />
                    <span className="pointer-events-none absolute bottom-3 left-1/2 flex h-9 -translate-x-1/2 translate-y-1 items-center gap-1.5 rounded-full bg-white/95 px-4 text-[13px] font-medium text-ink opacity-0 shadow-[0_6px_20px_-6px_rgba(40,24,8,.5)] backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden"><BookOpen size={14} />Read</span>
                  </OpenBook> : <Link href={`/books/${b.slug}`} className="block"><BookFace src={b.cover_url} title={b.title} sizes="210px" /></Link>}
                <Link href={`/books/${b.slug}`} title="About this book, and its contents" className="mt-4 block text-[14px] font-medium leading-snug text-ink underline-offset-2 hover:underline">{b.title.trim()}</Link>
                {b.author && <p className="mt-1 line-clamp-1 text-[12.5px] text-ink-2">{b.author}</p>}
                <p className="mt-0.5 text-[12px] text-ink-3">{facts(b) || "Coming in print"}{all.length === 1 && b.language !== "en" ? ` · ${langNative(b.language)}` : ""}</p>
                {all.length > 1 && <div className="mt-2 flex flex-wrap gap-1">{all.map((x) => <Link key={x.slug} href={`/books/${x.slug}`} title={langName(x.language)} className={`rounded-full px-2.5 py-0.5 text-[11.5px] ${x.slug === b.slug ? "bg-ink text-white" : "bg-band text-ink-2 hover:bg-line"}`}>{langNative(x.language)}</Link>)}</div>}
              </div>))}</div>
            : <div className="divide-y divide-line border-y border-line">{xs.map(({ main: b, all }) => (
              <div key={b.slug} className="group flex items-center gap-5 px-1 py-4">
                <Link href={`/books/${b.slug}`} className="block w-[60px] shrink-0"><BookFace src={b.cover_url} title={b.title} sizes="60px" /></Link>
                <div className="min-w-0 flex-1"><Link href={`/books/${b.slug}`} className="text-[14px] font-medium text-ink hover:underline">{b.title}</Link>{b.description && <p className="mt-0.5 line-clamp-1 text-[12.5px] text-ink-3">{b.description}</p>}<p className="mt-1 text-[11.5px] text-ink-3">{[b.author, facts(b)].filter(Boolean).join(" · ")}</p></div>
                {!!b.words && <OpenBook slug={b.slug} href={start(b)} cover={b.cover_url} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-4 text-[13px] font-medium text-ink transition hover:bg-band"><BookOpen size={14} />Read</OpenBook>}
                <div className="order-first hidden shrink-0 gap-1 sm:order-none sm:flex">{all.length > 1 && all.map((x) => <Link key={x.slug} href={`/books/${x.slug}`} className={`rounded px-2 py-0.5 text-[11.5px] ${x.slug === b.slug ? "bg-ink text-white" : "bg-band text-ink-2"}`}>{langNative(x.language)}</Link>)}</div>
              </div>))}</div>}
          </section>))}
      </div>
    </div>
  );
}

/** The book on the table: the one being read, or a different one each day, with a way into any of its chapters. */
function Feature({ b, last }: { b: LibBook; last: { slug: string; title: string; index: number; total: number; pct?: number } | null }) {
  const going = last?.slug === b.slug ? last : null; const pc = going ? pctOf(going) : 0; const inside = (b.inside || []).slice(0, 7); const more = b.chapters - inside.length;
  return (
    <section aria-label={going ? "Continue reading" : "From the shelf today"} className="relative mb-2 mt-6 overflow-hidden rounded-2xl bg-[#faf6ef]">
      {b.cover_url && /* eslint-disable-next-line @next/next/no-img-element */ <img aria-hidden src={pic(b.cover_url, 160)} alt="" className="pointer-events-none absolute -left-[6%] top-1/2 h-[190%] w-[56%] -translate-y-1/2 object-cover opacity-[0.2] blur-[60px]" />}
      <div className="relative grid items-center gap-x-12 gap-y-8 px-6 py-8 sm:px-10 md:grid-cols-[210px_minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)_minmax(0,340px)] lg:px-14 lg:py-11">
        <OpenBook slug={b.slug} href={start(b)} cover={b.cover_url} label={`Read ${b.title}`} className="group mx-auto block w-[170px] md:w-full"><BookFace src={b.cover_url} title={b.title} sizes="230px" lift eager /></OpenBook>
        <div className="min-w-0 max-md:text-center">
          <p className="text-[12.5px] font-medium text-saffron">{going ? "Continue reading" : "From the shelf today"}</p>
          <h2 className="mt-2 text-[24px] font-semibold leading-[1.18] tracking-[-0.015em] text-ink [text-wrap:balance] sm:text-[28px]">{b.title.trim()}</h2>
          {b.author && <p className="mt-2 text-[14px] text-ink-2">{b.author}</p>}
          <p className="mt-1 text-[12.5px] text-ink-3">{facts(b)}</p>
          {going && <div className="mt-5 max-w-[320px] max-md:mx-auto"><p className="truncate text-[13px] text-ink">{going.title}</p><span className="mt-2 flex items-center gap-3"><span className="block h-[3px] flex-1 overflow-hidden rounded-full bg-[#e9dfcf]"><span className="block h-full rounded-full bg-saffron" style={{ width: `${pc}%` }} /></span><span className="text-[12px] tabular-nums text-ink-3">{pc}%</span></span></div>}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 max-md:justify-center">
            <OpenBook slug={b.slug} href={start(b)} cover={b.cover_url} className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-medium text-white transition hover:bg-saffron-deep"><BookOpen size={16} />{going ? "Continue" : "Open the book"}</OpenBook>
            <Link href={`/books/${b.slug}`} className="text-[13.5px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline">About this book</Link>
          </div>
        </div>
        {inside.length > 1 && <div className="hidden min-w-0 border-l border-[#e7dccb] pl-9 lg:block">
          <p className="text-[12.5px] font-medium text-ink-3">In this book</p>
          <ol className="mt-2">{inside.map((c, i) => <li key={c.id}><OpenBook slug={b.slug} chapter={c.id} href={wayTo(b, c.way)} cover={b.cover_url} className="group/c flex items-baseline gap-3 py-[7px] text-[13.5px] leading-snug text-ink-2 hover:text-ink"><span className="w-4 shrink-0 text-right text-[12px] tabular-nums text-ink-3">{i + 1}</span><span className="line-clamp-1 underline-offset-2 group-hover/c:underline">{c.title}</span></OpenBook></li>)}</ol>
          {more > 0 && <Link href={`/books/${b.slug}`} className="ml-7 mt-1.5 inline-block text-[12.5px] text-ink-3 underline-offset-2 hover:text-ink hover:underline">and {more} more</Link>}
        </div>}
      </div>
    </section>);
}

type Group = { label: string; value: string; on: (v: string) => void; options: { v: string; l: string; n?: number }[] };
/** Everything for narrowing the shelf, and how it is shown, behind one quiet button. */
function Filters({ groups, n, view, onView, onClear }: { groups: Group[]; n: number; view: "grid" | "list"; onView: (v: "grid" | "list") => void; onClear: () => void }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); document.addEventListener("mousedown", h); document.addEventListener("keydown", k); return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); }; }, [open]);
  const row = (g: Group, v: string, l: string, c?: number) => { const on = g.value === v; return <button key={v || "all"} role="radio" aria-checked={on} onClick={() => g.on(v)} className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-[7px] text-left text-[13.5px] transition-colors hover:bg-[#f8f5f0] ${on ? "font-medium text-ink" : "text-ink-2"}`}><span className="min-w-0 flex-1 truncate">{l}</span>{on ? <Check size={15} className="shrink-0 text-saffron" /> : c !== undefined && <span className="text-[12px] tabular-nums text-ink-3">{c}</span>}</button>; };
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={n ? `Filter, ${n} chosen` : "Filter"} title="Filter" className={`relative flex size-10 items-center justify-center rounded-full transition-colors ${open ? "bg-[#f6f4f0] text-ink" : "text-ink-2 hover:bg-[#f6f4f0] hover:text-ink"}`}><SlidersHorizontal size={17} strokeWidth={1.8} />{n > 0 && <span className="absolute right-2 top-2 size-[7px] rounded-full bg-saffron ring-2 ring-white" />}</button>
      {open && <div className="fade-up absolute right-0 top-12 z-40 max-h-[calc(100vh-170px)] w-[352px] overflow-y-auto rounded-2xl border border-line bg-white p-3 shadow-[0_24px_60px_-20px_rgba(60,30,0,0.32)] max-sm:fixed max-sm:inset-x-3 max-sm:bottom-3 max-sm:top-auto max-sm:max-h-[78vh] max-sm:w-auto">
        {groups.filter((g) => g.options.length > 1).map((g) => <div key={g.label} role="radiogroup" aria-label={g.label} className="mb-2 border-b border-line pb-2"><p className="px-2.5 pb-1 pt-1 text-[12px] text-ink-3">{g.label}</p>{g.options.every((o) => o.l.length < 26) && g.label !== "Publication" ? <div className="flex flex-wrap gap-1.5 px-2 pb-1.5 pt-1">{[{ v: "", l: "All" }, ...g.options].map((o) => { const on = g.value === o.v; return <button key={o.v || "all"} role="radio" aria-checked={on} onClick={() => g.on(o.v)} className={`h-8 rounded-full px-3 text-[13px] transition-colors ${on ? "bg-saffron font-medium text-white" : "bg-[#f6f4f0] text-ink-2 hover:bg-[#eee9e1] hover:text-ink"}`}>{o.l}</button>; })}</div> : <>{row(g, "", "All")}{g.options.map((o) => row(g, o.v, o.l, o.n))}</>}</div>)}
        <div className="flex items-center justify-between px-2.5 py-0.5"><span className="flex gap-1">{([["grid", LayoutGrid, "Covers"], ["list", ListIcon, "List"]] as const).map(([v, I, l]) => <button key={v} onClick={() => onView(v)} aria-pressed={view === v} aria-label={l} title={l} className={`flex size-9 items-center justify-center rounded-full ${view === v ? "bg-[#f6f4f0] text-ink" : "text-ink-3 hover:text-ink"}`}><I size={16} /></button>)}</span>
          <button onClick={n ? onClear : () => setOpen(false)} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-saffron hover:bg-[#f8f5f0]">{n ? "Clear all" : "Done"}</button></div>
      </div>}
    </div>);
}
