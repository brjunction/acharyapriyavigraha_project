"use client";
/* Devotional Diary, one page. The website's own menu and footer step aside.
   Views: Page (default: Śrī Gopāl Jiu on one side, the words written to Him on the other), Calendar (the calendar stays beside the page),
   Diary pages (pages you turn, two facing on wide screens), Scroll, Compact, and Book format (the book reader).
   The date at the top opens the calendar. Reading panel: page colours, fonts, size, spacing, width, the original beside or below.
   Everything chosen is remembered on this device. */
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, ChevronDown, ChevronLeft, ChevronRight, List, X, Search, LayoutTemplate, Check, Globe, Languages, SlidersHorizontal } from "lucide-react";

import { langName } from "@/lib/content/book-langs";
import { LanguagePicker } from "./language";
import { DatePicker } from "./calendar";
import { GOPAL, GOPAL_ALT, MON, plural, store, weekday, when } from "./dates";
import type { DiaryTr } from "@/lib/content/diary-translations";

export type JEntry = { slug: string; date: string | null; date_note: string | null; volume: string | null; page: string | null; place?: string | null };
export type JPage = JEntry & { title: string | null; place: string | null; translation: string | null; original: string | null; original_lang: string | null; scan_url: string | null; others?: DiaryTr[] };
const paras = (t: string | null) => String(t || "").split(/\n{2,}|(?<=[.!?”])[ \t]*\n(?=\S)/).map((p) => p.trim()).filter(Boolean);

type Theme = { label: string; page: string; ink: string; soft: string; desk: string; dark?: boolean };
const THEMES: Record<string, Theme> = {
  ivory: { label: "Ivory", page: "#fffdf9", ink: "#2a2018", soft: "#7d6850", desk: "#f1e9dc" },
  paper: { label: "Old paper", page: "linear-gradient(180deg,#f8edd3,#f1e1bd)", ink: "#35260f", soft: "#8b6a3e", desk: "#dccaa2" },
  saffron: { label: "Saffron", page: "linear-gradient(170deg,#fff5e3,#fde6c2)", ink: "#3a1f06", soft: "#9a5a1c", desk: "#ecd2a8" },
  white: { label: "White", page: "#ffffff", ink: "#1c1c1e", soft: "#7a7a80", desk: "#e9e9ec" },
  sepia: { label: "Sepia", page: "#f3ead6", ink: "#5a4535", soft: "#8f7a66", desk: "#dfd2b6" },
  rose: { label: "Dawn", page: "linear-gradient(170deg,#fff7f3,#fbe6e2)", ink: "#35202a", soft: "#9b6475", desk: "#ead6d6" },
  dusk: { label: "Dusk", page: "#2c1f19", ink: "#f0e2cc", soft: "#c4a585", desk: "#1b1310", dark: true },
  night: { label: "Night", page: "#141414", ink: "#d9d9d9", soft: "#8a8a8a", desk: "#050505", dark: true },
};
const FONTS: Record<string, [string, string]> = {
  inter: ["Inter", "var(--font-sans), system-ui, sans-serif"],
  noto: ["Noto Sans", "'Noto Sans', system-ui, sans-serif"],
  atkinson: ["Atkinson (clear)", "'Atkinson Hyperlegible', system-ui, sans-serif"],
  source: ["Source Serif", "'Source Serif 4', Georgia, serif"],
  literata: ["Literata", "Literata, Georgia, serif"],
  gentium: ["Gentium", "'Gentium Book Plus', Georgia, serif"],
  garamond: ["EB Garamond", "'EB Garamond', Garamond, serif"],
  crimson: ["Crimson Pro", "'Crimson Pro', Georgia, serif"],
  lora: ["Lora", "Lora, Georgia, serif"],
  merri: ["Merriweather", "Merriweather, Georgia, serif"],
};
const FONT_LINK = "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600&family=Atkinson+Hyperlegible:wght@400;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=Literata:opsz,wght@7..72,400;7..72,600&family=Gentium+Book+Plus:wght@400;700&family=EB+Garamond:wght@400;600&family=Crimson+Pro:wght@400;600&family=Lora:wght@400;600&family=Merriweather:wght@400;700&family=Noto+Serif+Devanagari:wght@400;600&family=Noto+Sans+Oriya:wght@400;600&family=Noto+Serif+Bengali:wght@400;600&display=swap";
type View = "page" | "calendar" | "pages" | "scroll" | "compact";
type S = { view: View; theme: string; font: string; size: number; lead: number; width: "narrow" | "normal" | "wide"; orig: "off" | "side" | "below" };
const DEF: S = { view: "page", theme: "ivory", font: "inter", size: 17, lead: 1.75, width: "normal", orig: "off" };
const SIZES = [13, 14, 15, 16, 17, 18, 20, 22, 24, 27, 30];

export function DiaryJournal({ e, list, startLang, image }: { e: JPage; list: JEntry[]; startLang?: string; image?: string }) {
  const router = useRouter(); const [s, setS] = useState<S>(DEF); const [panel, setPanel] = useState<"" | "toc" | "style" | "view" | "date">(""); const [q, setQ] = useState("");
  const [saved, setSaved] = useState(false);
  useLayoutEffect(() => { setS({ ...DEF, ...store.get<Partial<S>>("tj_diary_look") }); setSaved((store.get<string[]>("tj_diary_saved") || []).includes(e.slug)); }, [e.slug]);
  const save = () => { const xs = store.get<string[]>("tj_diary_saved") || []; store.set("tj_diary_saved", saved ? xs.filter((x) => x !== e.slug) : [...xs, e.slug]); setSaved(!saved); };
  const set = (p: Partial<S>) => setS((o) => { const n = { ...o, ...p }; store.set("tj_diary_look", n); return n; });
  // full screen: the website's own menu and footer step aside while reading
  useEffect(() => { document.documentElement.classList.add("tj-immersive"); return () => document.documentElement.classList.remove("tj-immersive"); }, []);
  const i = list.findIndex((x) => x.slug === e.slug); const prev = list[i - 1], next = list[i + 1];
  useEffect(() => { try { localStorage.setItem("tj_diary_last", JSON.stringify(e.slug)); } catch {} }, [e.slug]);
  const T = THEMES[s.theme] || THEMES.ivory; const F = FONTS[s.font]?.[1] || FONTS.inter[1];
  const size = (d: number) => { const k = SIZES.findIndex((x) => x >= s.size); set({ size: SIZES[Math.max(0, Math.min(SIZES.length - 1, (k < 0 ? SIZES.length - 1 : k) + d))] }); };
  // the translation being read: English, or another language of this page; the choice is remembered from page to page
  const english = paras(e.translation);
  // his own words can be chosen like any other language, unless a typed-out version in that language is kept as a translation
  const own = e.original_lang || "or"; const others: (DiaryTr & { own?: boolean })[] = [...(e.others || []), ...(paras(e.original).length && !(e.others || []).some((t) => t.lang === own) ? [{ lang: own, title: null, text: e.original!, translator: null, status: "published", own: true }] : [])];
  const langs = [...(english.length ? ["en"] : []), ...others.map((t) => t.lang)];
  const [want, setWant] = useState(startLang || "en"); const lang = langs.includes(want) ? want : langs[0] || "en"; const other = others.find((t) => t.lang === lang);
  useEffect(() => { if (startLang) return; try { const l = localStorage.getItem("tj_diary_lang"); if (l) setWant(l); } catch {} }, [startLang]);
  const read = (l: string) => { setWant(l); try { localStorage.setItem("tj_diary_lang", l); } catch {} };
  const orig = paras(e.original); const tr = other ? paras(other.text) : english; const showOrig = s.orig !== "off" && orig.length > 0;

  /* ----- Diary pages: the entry flows into fixed-height columns; each column is a page, turned one spread at a time ----- */
  const flow = useRef<HTMLDivElement>(null); const [spread, setSpread] = useState(0); const [spreads, setSpreads] = useState(1); const [two, setTwo] = useState(false);
  const measure = useCallback(() => { const el = flow.current; if (!el) return; const w = el.clientWidth; const gap = parseFloat(getComputedStyle(el).columnGap) || 0; setSpreads(Math.max(1, Math.round((el.scrollWidth + gap) / (w + gap)))); setTwo(window.innerWidth >= 1024); }, []);
  useLayoutEffect(() => { if (s.view !== "pages") return; setSpread(0); const t = setTimeout(measure, 60); window.addEventListener("resize", measure); (document as any).fonts?.ready?.then(measure); return () => { clearTimeout(t); window.removeEventListener("resize", measure); }; }, [s.view, s.size, s.lead, s.font, s.width, s.orig, lang, e.slug, measure]);
  useEffect(() => { const el = flow.current; if (!el || s.view !== "pages") return; const gap = parseFloat(getComputedStyle(el).columnGap) || 0; el.scrollTo({ left: spread * (el.clientWidth + gap), behavior: "smooth" }); }, [spread, s.view]);
  const turn = useCallback((d: number) => {
    if (s.view === "pages") { const n = spread + d; if (n >= 0 && n < spreads) { setSpread(n); return; } }
    const to = d > 0 ? next : prev; if (to) router.push(`/gurudeva/diaries/${to.slug}`);
  }, [s.view, spread, spreads, next, prev, router]);
  const turnDay = (d: number) => { const to = d > 0 ? next : prev; if (to) router.push(`/gurudeva/diaries/${to.slug}`); };
  useEffect(() => { const k = (ev: KeyboardEvent) => { if ((ev.target as HTMLElement).closest("input,textarea,select,dialog")) return; if (ev.key === "ArrowRight" || ev.key === "PageDown") { ev.preventDefault(); turn(1); } if (ev.key === "ArrowLeft" || ev.key === "PageUp") { ev.preventDefault(); turn(-1); } if (ev.key === "Escape") setPanel(""); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [turn]);
  useEffect(() => { [prev, next].forEach((x) => x && router.prefetch(`/gurudeva/diaries/${x.slug}`)); }, [prev, next, router]);
  const touch = useRef<number | null>(null);

  // contents: volume (or year) → month → day
  const tree = useMemo(() => { const vols = new Map<string, Map<string, JEntry[]>>(); list.forEach((x) => { const v = x.volume ? `Volume ${x.volume}` : x.date ? x.date.slice(0, 4) : "Undated"; const m = x.date ? x.date.slice(0, 7) : "undated"; if (!vols.has(v)) vols.set(v, new Map()); const mm = vols.get(v)!; mm.set(m, [...(mm.get(m) || []), x]); }); return [...vols.entries()]; }, [list]);
  const curVol = e.volume ? `Volume ${e.volume}` : e.date ? e.date.slice(0, 4) : "Undated";
  const found = q.trim().length > 1 ? list.filter((x) => when(x).toLowerCase().includes(q.toLowerCase()) || (x.date || "").includes(q)).slice(0, 60) : null;

  // Calendar view: a full calendar beside the page (days, months, years); and the same day in other years.
  const sameDay = e.date ? list.filter((x) => x.slug !== e.slug && x.date?.slice(5) === e.date!.slice(5)) : [];
  const beside = s.view === "page" || s.view === "calendar";
  const picker = (cls: string, compact = false) => <LanguagePicker value={want} ready={langs.map((l) => ({ lang: l, note: others.find((t) => t.lang === l)?.own ? "his own words" : undefined }))} heading="Read this page in your language" onPick={read} className={cls} compact={compact} />;
  // the date is written in the language being read
  const local = (o: Intl.DateTimeFormatOptions, plain: string) => { if (lang === "en" || !e.date || !Intl.DateTimeFormat.supportedLocalesOf(lang).length) return plain; try { return new Intl.DateTimeFormat(lang, { ...o, timeZone: "UTC" }).format(new Date(`${e.date}T12:00:00Z`)); } catch { return plain; } };
  const head = (
    <header className={beside ? "mb-[1.9em]" : "mb-[1.6em] text-center"} style={{ breakInside: "avoid" }}>
      <p suppressHydrationWarning className="text-[0.86em]" style={{ color: T.soft }}>{[local({ weekday: "long" }, weekday(e)), e.place].filter(Boolean).join(", ")}</p>
      <h1 suppressHydrationWarning lang={lang} className={`mt-[0.2em] font-semibold leading-[1.12] tracking-[-0.022em] ${beside ? "text-[1.75em] sm:text-[2.3em]" : "text-[1.6em]"}`}>{local({ day: "numeric", month: "long", year: "numeric" }, when(e))}</h1>
      {(other?.title || e.title) && <p className="mt-[0.4em] text-[1.05em]" style={{ color: T.soft }}>{other?.title || e.title}</p>}
      <div className="mt-[14px] sm:hidden">{picker(`-ml-3 inline-flex h-10 items-center gap-2 rounded-full px-3 font-sans text-[14px] ${T.dark ? "hover:bg-white/10" : "hover:bg-black/[0.05]"}`)}</div>
      {want !== lang && <p role="status" className={`mt-[14px] flex items-start gap-2.5 rounded-xl px-4 py-3 text-left font-sans text-[14px] leading-relaxed ${T.dark ? "bg-white/10" : "bg-[#853500]/[0.07]"}`}><Globe size={16} className="mt-[3px] shrink-0 opacity-70" /><span>This page is not translated into {langName(want)} yet. You are reading {lang === "en" ? "the English" : langName(lang)}.</span></p>}
    </header>);
  const ps = (xs: string[], lang?: string | null, dim = false) => <div lang={lang || undefined} style={{ opacity: dim ? .88 : 1 }}>{xs.map((p, k) => <p key={k} className="mb-[1.05em] whitespace-pre-line" style={{ orphans: 2, widows: 2 }}>{p}</p>)}</div>;
  const tail = <>{other?.translator && <p className="mt-[1.5em] border-t pt-[0.8em] text-[0.8em]" style={{ borderColor: `${T.soft}55`, color: T.soft }}>Translated into {langName(other.lang)} by {other.translator}</p>}
    {e.scan_url && /* eslint-disable-next-line @next/next/no-img-element */ <figure className="mt-[1.5em]" style={{ breakInside: "avoid" }}><img src={e.scan_url} alt={`The page in his own hand, ${when(e)}`} className="max-h-[60vh] w-full rounded object-contain" loading="lazy" /><figcaption className="mt-1 text-center text-[0.75em]" style={{ color: T.soft }}>The page in his own hand</figcaption></figure>}
    <p className="mt-[1.5em] text-center text-[0.72em] tabular-nums tracking-[0.06em]" style={{ color: T.soft }}>{[e.volume ? `Volume ${e.volume}` : null, e.page ? `page ${e.page}` : null].filter(Boolean).join(" · ")}</p></>;
  const textBlock = (<>
    {head}
    {showOrig && s.orig === "side" ? <div className="grid gap-8 md:grid-cols-2"><div>{ps(orig, e.original_lang, true)}</div><div>{tr.length ? ps(tr, lang) : <p style={{ color: T.soft }}>The translation of this page is being prepared.</p>}</div></div>
      : <>{tr.length ? ps(tr, lang) : <p className="text-center" style={{ color: T.soft }}>The translation of this page is being prepared.</p>}{showOrig && s.orig === "below" && <div className="mt-[1.2em] border-t pt-[1.2em]" style={{ borderColor: `${T.soft}44` }}>{ps(orig, e.original_lang, true)}</div>}</>}
    {tail}</>);
  const maxW = s.width === "narrow" ? 560 : s.width === "wide" ? 860 : 680;
  const bar = `flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition ${T.dark ? "text-white/80 hover:bg-white/10" : "text-black/70 hover:bg-black/[0.06]"}`;
  const seg = (on: boolean) => `rounded-md px-2 py-1.5 text-[12.5px] ${on ? "bg-white font-medium text-zinc-900 shadow-sm" : "text-zinc-500"}`;
  const VIEWS: [View | "book", string, string][] = [["page", "Page", "The day’s page, with Śrī Gopāl Jiu beside it"], ["calendar", "Calendar", "The calendar stays open beside the page"], ["pages", "Diary pages", "Turn the pages, like the diary itself"], ["scroll", "Scroll", "The whole page in one long column"], ["compact", "Compact", "Dense and plain, to read quickly"], ["book", "Book format", "In the book reader, with its own tools"]];

  return (
    <div className="fixed inset-0 z-[55] flex" style={{ background: s.view === "page" ? T.page : T.desk, color: T.ink }}>
      <link rel="stylesheet" href={FONT_LINK} precedence="default" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {s.view === "page" && <img src={image || GOPAL} alt={GOPAL_ALT} className={`hidden h-full w-[31%] max-w-[560px] shrink-0 object-cover lg:block ${image && image !== GOPAL ? "" : "object-[43%_50%]"}`} />}
      <div className="flex min-w-0 flex-1 flex-col">
      {/* the diary's own slim bar: back, the date, and the reading tools */}
      <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center px-2 py-2 sm:px-5" style={{ borderBottom: `1px solid ${T.dark ? "#ffffff14" : "#00000010"}` }}>
        <div className="flex min-w-0"><Link href="/gurudeva/diaries" className={`${bar} -ml-1`} aria-label="Devotional Diary, front page"><ArrowLeft size={17} /><span className="max-xl:hidden">Devotional Diary</span></Link></div>
        <div className="relative flex items-center">
          <button onClick={() => turnDay(-1)} disabled={!prev} title={prev ? when(prev) : undefined} aria-label="Previous day" className={`${bar} disabled:opacity-25 max-sm:hidden`}><ChevronLeft size={18} /></button>
          <button onClick={() => setPanel(panel === "date" ? "" : "date")} aria-expanded={panel === "date"} className={`flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14.5px] font-semibold tabular-nums transition ${T.dark ? "hover:bg-white/10" : "hover:bg-black/[0.05]"}`}>{when(e)}<ChevronDown size={15} className={`opacity-60 transition ${panel === "date" ? "rotate-180" : ""}`} /></button>
          <button onClick={() => turnDay(1)} disabled={!next} title={next ? when(next) : undefined} aria-label="Next day" className={`${bar} disabled:opacity-25 max-sm:hidden`}><ChevronRight size={18} /></button>
          {panel === "date" && <><button aria-label="Close the calendar" tabIndex={-1} onClick={() => setPanel("")} className="fixed inset-0 z-[70] cursor-default max-sm:bg-black/30" />
            <div role="dialog" aria-label="Choose a date" className="dh-in-soft z-[71] rounded-2xl bg-white p-4 text-[#1f1712] shadow-[0_24px_60px_-16px_rgba(40,20,0,.4),0_0_0_1px_rgba(40,20,0,.08)] max-sm:fixed max-sm:inset-x-2 max-sm:bottom-2 sm:absolute sm:left-1/2 sm:top-[calc(100%+8px)] sm:-ml-[164px] sm:w-[328px]">
              <DatePicker list={list} at={e.date} onOpen={() => setPanel("")} />
              <button onClick={() => setPanel("toc")} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#f6f1ea] text-[13px] font-medium hover:bg-[#efe7db]"><List size={15} />All pages in order</button>
            </div></>}
        </div>
        <div className="flex items-center justify-end sm:[&>button]:min-w-9 sm:[&>button]:px-2">
          <span className="mr-1 max-sm:hidden">{picker(`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] transition ${T.dark ? "border-white/20 hover:bg-white/10" : "border-black/15 hover:border-[#853500]"}`, true)}</span>
          <button onClick={save} aria-pressed={saved} title={saved ? "Saved" : "Save this page"} aria-label="Save this page" className={bar}><Bookmark size={17} fill={saved ? "currentColor" : "none"} /></button>
          {orig.length > 0 && <button onClick={() => set({ orig: s.orig === "off" ? "side" : "off" })} className={`${bar} max-sm:hidden`} title="The original" aria-label="The original"><Languages size={17} /></button>}
          <button onClick={() => size(-1)} className={`${bar} max-md:hidden`} title="Smaller text" aria-label="Smaller text"><span className="text-[13px] font-semibold">A−</span></button>
          <button onClick={() => size(1)} className={`${bar} max-md:hidden`} title="Larger text" aria-label="Larger text"><span className="text-[16px] font-semibold">A+</span></button>
          <button onClick={() => setPanel(panel === "view" ? "" : "view")} className={`${bar} max-sm:hidden`} title="View" aria-label="View"><LayoutTemplate size={17} /></button>
          <button onClick={() => setPanel(panel === "style" ? "" : "style")} className={bar} title="Reading style" aria-label="Reading style"><SlidersHorizontal size={17} /></button>
        </div>
      </div>

      {/* the page(s) */}
      <div className="relative min-h-0 flex-1">
        {s.view === "page" ? (
          <div className="absolute inset-0 overflow-y-auto">
            <article className="dh-in-soft mx-auto px-5 pb-16 pt-9 sm:px-10 sm:pt-14" style={{ maxWidth: showOrig && s.orig === "side" ? 1000 : maxW + 80, fontFamily: F, fontSize: s.size, lineHeight: s.lead }}>
              {textBlock}
              {sameDay.length > 0 && <div className="mt-10 flex flex-wrap items-center gap-2 text-[13.5px]"><span className="mr-2" style={{ color: T.soft }}>The same day in</span>{sameDay.map((x) => <Link key={x.slug} href={`/gurudeva/diaries/${x.slug}`} className="rounded-full px-3.5 py-1 tabular-nums" style={{ boxShadow: `inset 0 0 0 1px ${T.soft}66` }}>{x.date!.slice(0, 4)}</Link>)}</div>}
              <nav aria-label="Other days" className="mt-12 grid grid-cols-2 gap-6 border-t pt-6 font-sans max-sm:hidden" style={{ borderColor: `${T.soft}44` }}>
                {prev ? <Link href={`/gurudeva/diaries/${prev.slug}`} className="group flex items-center gap-3"><ChevronLeft size={18} className="transition group-hover:-translate-x-1" /><span><span className="block text-[12.5px]" style={{ color: T.soft }}>Previous</span><span className="block text-[15px] font-medium">{when(prev)}</span></span></Link> : <span />}
                {next && <Link href={`/gurudeva/diaries/${next.slug}`} className="group flex items-center justify-end gap-3 text-right"><span><span className="block text-[12.5px]" style={{ color: T.soft }}>Next</span><span className="block text-[15px] font-medium">{when(next)}</span></span><ChevronRight size={18} className="transition group-hover:translate-x-1" /></Link>}
              </nav>
            </article>
          </div>
        ) : s.view === "calendar" ? (
          <div className="absolute inset-0 overflow-y-auto">
            <div className="mx-auto grid max-w-[1180px] gap-6 px-3 py-4 sm:px-6 sm:py-8 lg:grid-cols-[312px_1fr] lg:gap-10">
              {e.date && <aside className="order-2 lg:order-1 lg:sticky lg:top-8 lg:self-start">
                <div className="rounded-2xl p-4" style={{ background: T.page, boxShadow: "0 0 0 1px rgba(0,0,0,.06)" }}><DatePicker list={list} at={e.date} /></div>
                {sameDay.length > 0 && <div className="mt-4 rounded-2xl px-4 py-3 max-lg:hidden" style={{ background: T.page, boxShadow: "0 0 0 1px rgba(0,0,0,.04)" }}>
                  <p className="mb-1.5 text-[13px] font-semibold" style={{ color: T.soft }}>The same day in other years</p>
                  {sameDay.map((x) => <Link key={x.slug} href={`/gurudeva/diaries/${x.slug}`} className="block py-1 text-[13px] hover:underline">{when(x)}</Link>)}
                </div>}
              </aside>}
              <article className="order-1 mx-auto w-full rounded-[10px] px-6 py-10 lg:order-2 sm:px-14 sm:py-14" style={{ maxWidth: maxW + 140, background: T.page, boxShadow: "0 0 0 1px rgba(0,0,0,.06)", fontFamily: F, fontSize: s.size, lineHeight: s.lead }}>
                {textBlock}
              </article>
            </div>
          </div>
        ) : s.view === "pages" ? (
          <div className="absolute inset-0 flex items-center justify-center px-2 py-3 sm:px-6 sm:py-6" onTouchStart={(ev) => { touch.current = ev.touches[0].clientX; }} onTouchEnd={(ev) => { if (touch.current === null) return; const dx = ev.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); }}>
            <div className="relative h-full w-full overflow-hidden rounded-[6px] shadow-[0_24px_60px_-28px_rgba(40,20,0,.55),0_0_0_1px_rgba(0,0,0,.04)]" style={{ maxWidth: two ? maxW * 2 + 120 : maxW + 60, background: T.page }}>
              {two && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-16 -translate-x-1/2" style={{ background: T.dark ? "linear-gradient(90deg,transparent,rgba(0,0,0,.35),transparent)" : "linear-gradient(90deg,transparent,rgba(90,50,10,.13) 48%,rgba(90,50,10,.2) 50%,rgba(90,50,10,.13) 52%,transparent)" }} />}
              <span aria-hidden className="pointer-events-none absolute inset-3 z-10 rounded-[3px] border sm:inset-4" style={{ borderColor: T.dark ? "#e8b87226" : "#b0843c40" }} />
              <div className="h-full px-7 py-9 sm:px-12 sm:py-12"><div ref={flow} className="h-full overflow-hidden" style={{ columnCount: two ? 2 : 1, columnGap: two ? 96 : 56, columnFill: "auto", fontFamily: F, fontSize: s.size, lineHeight: s.lead }}>
                {textBlock}
              </div></div>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 overflow-y-auto">
            <article className={s.view === "compact" ? "mx-auto px-4 py-6 sm:px-8" : "mx-auto my-6 rounded-[6px] px-6 py-10 shadow-[0_24px_60px_-28px_rgba(40,20,0,.5)] sm:my-10 sm:px-14 sm:py-14"} style={{ maxWidth: s.view === "compact" ? maxW + 80 : maxW + 140, background: s.view === "compact" ? "transparent" : T.page, fontFamily: F, fontSize: s.view === "compact" ? s.size - 1 : s.size, lineHeight: s.view === "compact" ? Math.max(1.45, s.lead - .2) : s.lead }}>
              {textBlock}
            </article>
          </div>)}
      </div>

      {/* turning: page within the entry, then on to the next entry */}
      <div className={`flex shrink-0 items-center gap-2 px-2 py-1.5 sm:px-4 ${s.view === "page" ? "sm:hidden" : ""}`} style={{ borderTop: `1px solid ${T.dark ? "#ffffff14" : "#00000010"}` }}>
        <button onClick={() => turn(-1)} disabled={s.view === "pages" ? spread === 0 && !prev : !prev} className={`${bar} disabled:opacity-30`}><ChevronLeft size={18} /><span>{s.view === "pages" && spread > 0 ? "Previous page" : prev ? when(prev) : ""}</span></button>
        <div className="flex-1 text-center text-[12px] tabular-nums" style={{ color: T.soft }}>
          {s.view === "pages" && spreads > 1 && <span className="mr-2">{two ? "Pages" : "Page"} {two ? `${spread * 2 + 1}–${Math.min(spreads * 2, spread * 2 + 2)}` : spread + 1} of {two ? spreads * 2 : spreads} ·</span>}
          <span className="max-sm:hidden">Day {i + 1} of {list.length}</span>
        </div>
        <button onClick={() => turn(1)} disabled={s.view === "pages" ? spread >= spreads - 1 && !next : !next} className={`${bar} disabled:opacity-30`}><span>{s.view === "pages" && spread < spreads - 1 ? "Next page" : next ? when(next) : ""}</span><ChevronRight size={18} /></button>
      </div>

      {/* panels */}
      {panel && panel !== "date" && <div className="fixed inset-0 z-[70] bg-black/25" onClick={() => setPanel("")}><aside className={`absolute top-0 h-full w-[88%] max-w-[340px] overflow-y-auto bg-white p-5 text-zinc-900 shadow-2xl ${panel === "toc" ? "left-0" : "right-0"}`} onClick={(ev) => ev.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between"><p className="text-[14px] font-semibold">{panel === "toc" ? `All pages (${list.length})` : panel === "view" ? "View" : "Reading style"}</p><button onClick={() => setPanel("")} aria-label="Close" className="text-zinc-400 hover:text-zinc-900"><X size={18} /></button></div>
        {panel === "toc" && <div className="space-y-1">
          <label className="relative mb-2 block"><Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Find a date — 1975, May 1975…" className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-8 pr-2 text-[13px] outline-none focus:border-[#853500]" /></label>
          {found ? found.map((x) => <Link key={x.slug} href={`/gurudeva/diaries/${x.slug}`} onClick={() => setPanel("")} className="block rounded px-2 py-1.5 text-[13px] hover:bg-black/5">{when(x)}</Link>) :
            tree.map(([v, months]) => (
              <details key={v} open={v === curVol}>
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-2 py-2 text-[13.5px] font-semibold hover:bg-black/5">{v}<span className="text-[11.5px] font-normal text-zinc-500">{[...months.values()].reduce((a, b) => a + b.length, 0)}</span></summary>
                <div className="ml-2 border-l border-zinc-200 pl-2">{[...months.entries()].map(([m, xs]) => (
                  <details key={m} open={e.date?.slice(0, 7) === m}>
                    <summary className="flex cursor-pointer list-none items-center justify-between rounded px-2 py-1.5 text-[13px] hover:bg-black/5">{m === "undated" ? "Undated" : `${MON[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`}<span className="text-[11px] text-zinc-500">{xs.length}</span></summary>
                    <div className="grid grid-cols-6 gap-1 py-1 pl-2">{xs.map((x) => <Link key={x.slug} href={`/gurudeva/diaries/${x.slug}`} onClick={() => setPanel("")} className={`rounded py-1 text-center text-[12px] tabular-nums ${x.slug === e.slug ? "bg-[#853500] text-white" : "hover:bg-black/5"}`}>{x.date ? Number(x.date.slice(8, 10)) : "·"}</Link>)}</div>
                  </details>))}</div>
              </details>))}
        </div>}
        {panel === "view" && <div className="space-y-1.5">{VIEWS.map(([k, l, d]) => {
          const on = k === s.view; const inner = <><span className="flex items-center justify-between text-[13.5px] font-medium">{l}{on && <Check size={15} className="text-[#853500]" />}</span><span className="block text-[12px] text-zinc-500">{d}</span></>;
          return k === "book" ? <Link key={k} href={`/gurudeva/diaries/${e.slug}?view=book`} className="block rounded-lg border border-zinc-200 bg-white px-3 py-2.5 hover:border-zinc-400">{inner}</Link>
            : <button key={k} onClick={() => { set({ view: k as View }); setPanel(""); }} className={`block w-full rounded-lg border px-3 py-2.5 text-left ${on ? "border-[#853500] bg-[#fdf4ec]" : "border-zinc-200 bg-white hover:border-zinc-400"}`}>{inner}</button>; })}</div>}
        {panel === "style" && <div className="space-y-4">
          <div><p className="mb-1.5 text-[13px] font-semibold text-zinc-700">Page</p><div className="grid grid-cols-4 gap-1.5">{Object.entries(THEMES).map(([k, t]) => <button key={k} onClick={() => set({ theme: k })} className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-[10.5px] ${s.theme === k ? "border-zinc-900" : "border-zinc-200"}`}><span className="h-8 w-full rounded border border-black/10" style={{ background: t.page }} />{t.label}</button>)}</div></div>
          <div><p className="mb-1.5 text-[13px] font-semibold text-zinc-700">Font</p><div className="grid grid-cols-2 gap-1">{Object.entries(FONTS).map(([k, [l, f]]) => <button key={k} onClick={() => set({ font: k })} className={`rounded-md border px-2 py-1.5 text-left text-[14px] ${s.font === k ? "border-zinc-900 bg-white" : "border-zinc-200 bg-white/60"}`} style={{ fontFamily: f }}>{l}</button>)}</div></div>
          <div><p className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-zinc-700">Size<span className="font-normal text-zinc-500">{s.size}</span></p><div className="flex items-center gap-2"><button onClick={() => size(-1)} className="flex h-10 w-12 items-center justify-center rounded-lg border border-zinc-200 bg-white text-[14px] font-semibold">A−</button><input type="range" min={13} max={30} value={s.size} onChange={(ev) => set({ size: Number(ev.target.value) })} className="flex-1 accent-[#853500]" /><button onClick={() => size(1)} className="flex h-10 w-12 items-center justify-center rounded-lg border border-zinc-200 bg-white text-[18px] font-semibold">A+</button></div></div>
          <div><p className="mb-1.5 text-[13px] font-semibold text-zinc-700">Line spacing</p><div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-0.5">{([[1.5, "Compact"], [1.75, "Normal"], [2.05, "Airy"]] as const).map(([v, l]) => <button key={l} onClick={() => set({ lead: v })} className={seg(s.lead === v)}>{l}</button>)}</div></div>
          <div><p className="mb-1.5 text-[13px] font-semibold text-zinc-700">Width</p><div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-0.5">{(["narrow", "normal", "wide"] as const).map((w) => <button key={w} onClick={() => set({ width: w })} className={seg(s.width === w)}>{w[0].toUpperCase() + w.slice(1)}</button>)}</div></div>
          {orig.length > 0 && <div><p className="mb-1.5 text-[13px] font-semibold text-zinc-700">The original</p><div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-100 p-0.5">{([["off", "Hide"], ["side", "Beside"], ["below", "Below"]] as const).map(([k, l]) => <button key={k} onClick={() => set({ orig: k })} className={seg(s.orig === k)}>{l}</button>)}</div></div>}
          <button onClick={() => set({ ...DEF, view: s.view })} className="w-full rounded-md py-1.5 text-[12px] text-zinc-500 hover:bg-zinc-100">Reset</button>
        </div>}
      </aside></div>}
    </div>
    </div>
  );
}
