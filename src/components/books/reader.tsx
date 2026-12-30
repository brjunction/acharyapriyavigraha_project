"use client";
/* The book reader for computers and tablets: one main part of the book on one long page, read by scrolling, with the
   contents always beside it. The line in the contents follows the reading; a click on another line of the same part
   glides there. On a phone, books open in Pāṭha instead (patha.tsx). The diary's book view uses this reader too. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Library, List, Search, Bookmark, BookmarkCheck, Maximize, Minimize, X, Check, ChevronRight, Loader2 } from "lucide-react";
import type { TocItem } from "@/lib/content/books-public";
import { pic } from "@/lib/pic";
import { keepLast, lastOf, onPhone } from "@/lib/reader-pref";
import { leaveReader } from "@/lib/reader-exit";
import { arrived } from "@/lib/opening";
import { ReadSettings } from "./read-settings";
import { easeGaps, cleanCopy } from "./justify";

/* ------------------------------------------------------------------ settings */
export type Theme = "ivory" | "light" | "paper" | "sepia" | "sage" | "rose" | "dusk" | "slate" | "dark";
export type FontK = "sans" | "notosans" | "atkinson" | "source" | "literata" | "gentium" | "garamond" | "crimson" | "lora" | "merri" | "noto";
type Settings = { theme: Theme; font: FontK; size: number; leading: number; width: number; justify: boolean; sidebar: boolean; v: number };
const DEF: Settings = { theme: "light", font: "sans", size: 17, leading: 1.75, width: 680, justify: true, sidebar: true, v: 3 };
const KEY = "tj_reader_v2";
/** Kept choices. Before version 3 there were many more; the type and colours stay, the rest goes to the simple reader. */
const load = (): Settings => { try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); const near = (v: number, xs: number[]) => xs.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  return { theme: o.theme in THEMES ? o.theme : DEF.theme, font: o.font in FONTS ? o.font : DEF.font, size: Math.min(30, Math.max(14, Number(o.size) || DEF.size)), leading: near(Number(o.leading) || DEF.leading, [1.5, 1.75, 2.05]), width: near(Number(o.width) || DEF.width, [580, 680, 820]), justify: o.v === 3 ? o.justify !== false : true, sidebar: o.v === 3 ? o.sidebar !== false : true, v: 3 }; } catch { return DEF; } };

const DEV = '"Noto Serif Devanagari", "Noto Sans Devanagari"';
export const FONTS: Record<FontK, [string, string]> = {
  sans: ["Inter", `var(--font-sans), "Noto Sans Devanagari", system-ui, sans-serif`],
  notosans: ["Noto Sans", `"Noto Sans", "Noto Sans Devanagari", system-ui, sans-serif`],
  atkinson: ["Atkinson (clear)", `"Atkinson Hyperlegible", "Noto Sans Devanagari", system-ui, sans-serif`],
  source: ["Source Serif", `"Source Serif 4", ${DEV}, Georgia, serif`],
  literata: ["Literata", `"Literata", ${DEV}, Georgia, serif`],
  gentium: ["Gentium", `"Gentium Book Plus", ${DEV}, Georgia, serif`],
  garamond: ["EB Garamond", `"EB Garamond", ${DEV}, Garamond, serif`],
  crimson: ["Crimson Pro", `"Crimson Pro", ${DEV}, Georgia, serif`],
  lora: ["Lora", `"Lora", ${DEV}, Georgia, serif`],
  merri: ["Merriweather", `"Merriweather", ${DEV}, Georgia, serif`],
  noto: ["Noto Serif", `"Noto Serif", ${DEV}, Georgia, serif`],
};
/* every reading font, loaded once with the reader */
export const FONT_CSS = "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;600&family=Atkinson+Hyperlegible:wght@400;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=Literata:opsz,wght@7..72,400;7..72,600&family=Gentium+Book+Plus:wght@400;700&family=EB+Garamond:wght@400;600&family=Crimson+Pro:wght@400;600&family=Lora:wght@400;600&family=Merriweather:wght@400;700&family=Noto+Serif:wght@400;600&family=Noto+Serif+Devanagari:wght@400;600&family=Noto+Sans+Devanagari:wght@400;600&display=swap";
export const THEMES: Record<Theme, { label: string; bg: string; ink: string; muted: string; line: string; panel: string; swatch: string }> = {
  ivory: { label: "Ivory", bg: "#fffbf3", ink: "#2a2018", muted: "#8c7559", line: "rgba(90,60,20,0.11)", panel: "rgba(255,251,243,0.84)", swatch: "#fbf1dc" },
  light: { label: "White", bg: "#ffffff", ink: "#1c1c1c", muted: "#7a7a7a", line: "rgba(0,0,0,0.08)", panel: "rgba(255,255,255,0.78)", swatch: "#ffffff" },
  paper: { label: "Paper", bg: "#fbf8f1", ink: "#26221c", muted: "#8a8173", line: "rgba(60,45,20,0.1)", panel: "rgba(251,248,241,0.82)", swatch: "#f6f0e2" },
  sepia: { label: "Sepia", bg: "#f4ead5", ink: "#3a2e20", muted: "#8c7a62", line: "rgba(58,46,32,0.13)", panel: "rgba(244,234,213,0.82)", swatch: "#eadbb8" },
  sage: { label: "Sage", bg: "#eef3ec", ink: "#22302a", muted: "#6f8077", line: "rgba(30,60,40,0.11)", panel: "rgba(238,243,236,0.82)", swatch: "#dbe7d6" },
  rose: { label: "Rose", bg: "#fbf1ef", ink: "#3a2524", muted: "#9a7b78", line: "rgba(90,40,40,0.1)", panel: "rgba(251,241,239,0.82)", swatch: "#f3dcd7" },
  dusk: { label: "Dusk", bg: "#2a2826", ink: "#e6dfd3", muted: "#a49c90", line: "rgba(255,255,255,0.1)", panel: "rgba(42,40,38,0.8)", swatch: "#3a3734" },
  slate: { label: "Slate", bg: "#1d232b", ink: "#d7dde5", muted: "#8b96a3", line: "rgba(255,255,255,0.09)", panel: "rgba(29,35,43,0.8)", swatch: "#27303b" },
  dark: { label: "Night", bg: "#0e0e0e", ink: "#cfcbc4", muted: "#8a8680", line: "rgba(255,255,255,0.09)", panel: "rgba(14,14,14,0.8)", swatch: "#0e0e0e" },
};
const KEYS: [string, string][] = [["Space", "Scroll on"], ["← →", "Part before, part after"], ["C", "Contents"], ["/", "Search in this book"], ["B", "Bookmark"], ["A", "Settings"], ["+ −", "Larger, smaller text"], ["F", "Full screen"], ["Esc", "Close the book"]];

type Nav = { href: string; title: string } | null;
type Tr = { slug: string; title: string; language: string; native: string; href: string; current: boolean };
type Mark = { href: string; title: string; book: string; at: number; node?: string };

/* ------------------------------------------------------------------ reader */
export function Reader({ book, chapter, toc, prev, next, translations, parallel, children, searchApi, extra, home = { href: "/teachings/books", label: "All books" }, library = true }: {
  book: { slug: string; title: string; href: string; language: string; cover?: string | null };
  /** from, share: where this part stands in the whole book (0 to 1), and how much of it it is. */
  chapter: { id: string; title: string; num: string; label: string; href: string; index: number; total: number; from?: number; share?: number };
  toc: TocItem[]; prev: Nav; next: Nav; translations: Tr[];
  parallel?: { title: string; language: string; native: string; slug: string; node: React.ReactNode } | null;
  children: React.ReactNode; searchApi?: string; extra?: React.ReactNode;
  /** Where the reader closes to when it was not opened from a page of this site; and whether it is a book of the library. */
  home?: { href: string; label: string }; library?: boolean;
}) {
  const router = useRouter();
  const [s, setS] = useState<Settings>(DEF); const [ready, setReady] = useState(false); const [phone, setPhone] = useState(false);
  const [panel, setPanel] = useState<null | "contents" | "marks" | "search" | "books">(null);
  const [pop, setPop] = useState(false); const [keys, setKeys] = useState(false); const [full, setFull] = useState(false); const [canFull, setCanFull] = useState(false);
  const [pct, setPct] = useState(0); const [here, setHere] = useState(chapter.id); const [marks, setMarks] = useState<Mark[]>([]);
  const scroller = useRef<HTMLDivElement>(null); const text = useRef<HTMLDivElement>(null);
  const T = THEMES[s.theme] || THEMES.light; const dark = s.theme === "dusk" || s.theme === "dark" || s.theme === "slate";
  // the same place in the side-by-side view of a book lies under /with/<language>; the diary keeps it in the address (?with=)
  const beside = useCallback((href: string, slug?: string) => { if (!slug) return href; const [p, h] = href.split("#"); return (library ? p.replace(/^\/books\/([^/]+)\//, `/books/$1/with/${slug}/`) : `${p}?with=${slug}`) + (h ? `#${h}` : ""); }, [library]);
  const contents = useMemo(() => (parallel ? toc.map((t) => ({ ...t, href: beside(t.href, parallel.slug) })) : toc), [toc, parallel, beside]);

  useLayoutEffect(() => {
    if (library && onPhone()) { router.replace(`/books/${book.slug}/read?c=${chapter.id}${location.hash}`); return; }
    setS(load()); setPhone(onPhone()); setCanFull(!!document.fullscreenEnabled); setReady(true);
  }, []); // eslint-disable-line
  const set = useCallback((p: Partial<Settings>) => setS((o) => { const x = { ...o, ...p }; try { localStorage.setItem(KEY, JSON.stringify(x)); } catch {} return x; }), []);
  useEffect(() => { if (ready) arrived(); }, [ready]);
  useEffect(() => { try { setMarks(JSON.parse(localStorage.getItem("tj_marks") || "[]")); } catch {} }, []);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);

  /* --- where the reader is: the section at the top of the screen, kept so the book opens there again --- */
  const posKey = `tj_at_${chapter.href}`;
  const sections = () => Array.from(text.current?.querySelectorAll<HTMLElement>("[data-node]") || []);
  const place = useCallback(() => { const el = scroller.current; if (!el) return null; const top = el.getBoundingClientRect().top + 90; let cur: HTMLElement | null = null; for (const x of sections()) { if (x.getBoundingClientRect().top <= top) cur = x; else break; } const r = cur?.getBoundingClientRect(); return { id: cur?.dataset.node || chapter.id, r: r ? (top - r.top) / Math.max(1, r.height) : 0 }; }, [chapter.id]);
  const glide = useCallback((to: HTMLElement, smooth = true) => { const el = scroller.current; if (!el) return; const y = el.scrollTop + to.getBoundingClientRect().top - el.getBoundingClientRect().top - 72; el.scrollTo({ top: y, behavior: smooth && Math.abs(y - el.scrollTop) < 6000 ? "smooth" : "instant" as ScrollBehavior }); }, []);
  const findSpot = useCallback((id: string) => { const [node, head] = id.split("#"); const sec = text.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(node)}"]`); return head ? sec?.querySelector<HTMLElement>(`#${CSS.escape(head)}`) || sec : sec; }, []);
  useLayoutEffect(() => {
    if (!ready) return; const el = scroller.current; if (!el) return;
    const h = decodeURIComponent(location.hash.slice(1)); const at = h ? document.getElementById(h) : null; let words = ""; try { words = sessionStorage.getItem("tj_words") || ""; sessionStorage.removeItem("tj_words"); } catch {}
    if (words && text.current) { const p = markWords(at || text.current, words); if (p) { glide(p, false); return; } } if (at) { glide(at, false); return; }
    try { const p = JSON.parse(localStorage.getItem(posKey) || "null"); const sec = p && findSpot(p.id); if (sec) { const go = () => { el.scrollTop += sec.getBoundingClientRect().top - el.getBoundingClientRect().top - 90 + p.r * sec.getBoundingClientRect().height; }; el.scrollTop = 0; if (p.id !== chapter.id || p.r > 0.002) go(); } } catch {}
  }, [ready, posKey]); // eslint-disable-line
  useEffect(() => {
    const el = scroller.current; if (!el || !ready) return; let raf = 0, t: any;
    const look = () => { raf = 0; const p = place(); if (!p) return; const r = Math.min(1, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)); setPct(r); setHere(p.id);
      clearTimeout(t); t = setTimeout(() => { try { localStorage.setItem(posKey, JSON.stringify(p)); } catch {}
        const title = toc.find((x) => x.id === p.id)?.title || chapter.title; const whole = chapter.share ? (chapter.from || 0) + r * chapter.share : (chapter.index + r) / Math.max(1, chapter.total);
        keepLast({ href: chapter.href, title, node: p.id, pct: Math.round(whole * 100), book: book.title, slug: book.slug, cover: book.cover || null, at: Date.now(), index: chapter.index, total: chapter.total }); }, 300); };
    const f = () => { if (!raf) raf = requestAnimationFrame(look); }; look(); el.addEventListener("scroll", f, { passive: true });
    return () => { el.removeEventListener("scroll", f); cancelAnimationFrame(raf); clearTimeout(t); };
  }, [ready, posKey]); // eslint-disable-line
  // text settings change the length of the page: stay at the same words
  const change = (p: Partial<Settings>) => { const at = place(); set(p); requestAnimationFrame(() => { const el = scroller.current, sec = at && findSpot(at.id); if (el && sec && el.scrollTop > 40) { const r = sec.getBoundingClientRect(); el.scrollTop += r.top - el.getBoundingClientRect().top - 90 + at!.r * r.height; } }); };
  useEffect(() => { if (!ready || !text.current) return; return easeGaps(text.current, s.justify); }, [ready, s, chapter.id, parallel]);

  /* --- actions --- */
  const go = (t: TocItem) => { const [p] = t.href.split("#"); if (p !== chapter.href && p !== beside(chapter.href, parallel?.slug)) return false; const el = t.id === chapter.id ? null : findSpot(t.id); if (t.id === chapter.id) scroller.current?.scrollTo({ top: 0, behavior: "smooth" }); else if (el) glide(el); else return false; history.replaceState(history.state, "", t.href); setPanel(null); return true; };
  const turn = useCallback((d: number) => { const h = d > 0 ? next?.href : prev?.href; if (h) router.push(beside(h, parallel?.slug)); }, [next, prev, router, parallel, beside]);
  const close = () => leaveReader(router, library ? book.href : home.href);
  const title = toc.find((t) => t.id === here)?.title || chapter.title;
  const markId = here === chapter.id ? chapter.href : `${chapter.href}#${here}`; const marked = marks.some((m) => m.href === markId || (m.node === here && m.href.startsWith(chapter.href)));
  const keepMarks = (x: Mark[]) => { setMarks(x); try { localStorage.setItem("tj_marks", JSON.stringify(x)); } catch {} };
  const toggleMark = () => { const own = toc.find((t) => t.id === here)?.href || chapter.href; keepMarks(marked ? marks.filter((m) => !(m.href === markId || (m.node === here && m.href.startsWith(chapter.href)))) : [{ href: own, node: here, title, book: book.title, at: Date.now() }, ...marks]); };
  const toggleFull = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  const toggleContents = () => { if (window.innerWidth >= 1024) set({ sidebar: !s.sidebar }); else setPanel(panel === "contents" ? null : "contents"); };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (t.closest("input, textarea, select, [contenteditable=true]")) { if (e.key === "Escape") { (t as HTMLInputElement).blur(); setPanel(null); } return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return; const el = scroller.current;
      const act: Record<string, () => void> = {
        ArrowRight: () => turn(1), ArrowLeft: () => turn(-1), " ": () => el?.scrollBy({ top: (e.shiftKey ? -1 : 1) * (el.clientHeight - 90), behavior: "smooth" }), PageDown: () => el?.scrollBy({ top: el.clientHeight - 90, behavior: "smooth" }), PageUp: () => el?.scrollBy({ top: 90 - el.clientHeight, behavior: "smooth" }),
        ArrowDown: () => el?.scrollBy({ top: 70 }), ArrowUp: () => el?.scrollBy({ top: -70 }), Home: () => el?.scrollTo({ top: 0 }), End: () => el?.scrollTo({ top: el.scrollHeight }),
        c: toggleContents, "/": () => setPanel("search"), a: () => setPop((x) => !x), b: toggleMark, f: toggleFull, "?": () => setKeys((x) => !x),
        "+": () => change({ size: Math.min(30, s.size + 1) }), "=": () => change({ size: Math.min(30, s.size + 1) }), "-": () => change({ size: Math.max(14, s.size - 1) }),
        Escape: () => { if (keys) setKeys(false); else if (pop) setPop(false); else if (panel) setPanel(null); else close(); },
      };
      const fn = act[e.key] || act[e.key.toLowerCase()]; if (fn) { e.preventDefault(); fn(); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  });

  const type: React.CSSProperties = { fontFamily: FONTS[s.font][1], fontSize: parallel ? Math.max(14, s.size - 2) : s.size, lineHeight: s.leading, ["--rd-align" as string]: s.justify ? "justify" : "left" };
  const icon = "flex size-9 shrink-0 items-center justify-center rounded-full transition hover:bg-black/[0.06] [.rd-dark_&]:hover:bg-white/10";
  const heading = (t: string, lang?: string) => (
    <header className="mb-9" style={{ fontFamily: FONTS[s.font][1] }}>
      {(chapter.num || lang) && <p className="font-sans text-[12.5px]" style={{ color: T.muted }}>{[chapter.num && (/^\d+$/.test(chapter.num) ? `${chapter.label} ${chapter.num}`.trim() : chapter.num), lang].filter(Boolean).join(" · ")}</p>}
      <h1 className="mt-1.5 text-[1.72em] font-semibold leading-[1.2] tracking-[-0.018em] [text-wrap:balance]">{t}</h1>
    </header>);
  const end = (
    <nav className="mt-16 font-sans" aria-label="On from here">
      {next ? <Link href={beside(next.href, parallel?.slug)} className="group flex items-center gap-4 rounded-xl px-5 py-4 transition hover:bg-black/[0.03] [.rd-dark_&]:hover:bg-white/[0.05]" style={{ boxShadow: `inset 0 0 0 1px ${T.line}` }}><span className="min-w-0 flex-1"><span className="block text-[12.5px]" style={{ color: T.muted }}>Next</span><span className="mt-0.5 block text-[16px] font-medium leading-snug">{next.title}</span></span><ArrowRight size={19} className="shrink-0 transition group-hover:translate-x-1" style={{ color: "#a4501a" }} /></Link>
        : <p className="text-center text-[13px]" style={{ color: T.muted }}>{library ? "This is the end of the book." : ""}</p>}
      {prev && <Link href={beside(prev.href, parallel?.slug)} className="mt-4 inline-flex max-w-full items-center gap-2 px-1 text-[13px] underline-offset-4 hover:underline" style={{ color: T.muted }}><ArrowLeft size={14} className="shrink-0" /><span className="truncate">{prev.title}</span></Link>}
    </nav>);
  const whole = chapter.share ? (chapter.from || 0) + pct * chapter.share : (chapter.index + pct) / Math.max(1, chapter.total);
  const side = (onGo?: () => void) => <><Contents toc={contents} current={here} T={T} pick={go} onGo={onGo} />{library && <button onClick={() => setPanel("books")} className="mx-3 mb-6 mt-2 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition hover:bg-black/[0.05] [.rd-dark_&]:hover:bg-white/[0.07]" style={{ color: T.muted }}><Library size={15} />Open another book</button>}</>;

  return (
    <div className={`rd rdr fixed inset-0 z-[70] flex ${dark ? "rd-dark" : ""}`} onCopy={cleanCopy} style={{ background: T.bg, color: T.ink, ["--rd-ink" as string]: T.ink, ["--rd-muted" as string]: T.muted, ["--rd-line" as string]: T.line, ["--rd-bg" as string]: T.bg, visibility: ready ? "visible" : "hidden" }}>
      <link rel="stylesheet" href={FONT_CSS} precedence="default" />
      {/* the contents, always beside the text */}
      {s.sidebar && <aside className="hidden w-[304px] shrink-0 flex-col border-r font-sans lg:flex" style={{ borderColor: T.line }}>
        <Link href={book.href} title="About this book" className="flex items-center gap-3.5 px-5 pb-4 pt-5">{book.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic(book.cover, 160)} alt="" className="h-[62px] w-auto max-w-[52px] shrink-0 rounded-[2px_4px_4px_2px] object-cover shadow-[0_6px_16px_-6px_rgba(40,20,0,.45)]" />}
          <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[14px] font-semibold leading-snug">{book.title}</span><span className="mt-2 flex items-center gap-2.5"><span className="block h-[3px] flex-1 overflow-hidden rounded-full" style={{ background: T.line }}><span className="block h-full rounded-full" style={{ width: `${whole * 100}%`, background: "#a4501a" }} /></span><span className="text-[11.5px] tabular-nums" style={{ color: T.muted }}>{Math.round(whole * 100)}%</span></span></span></Link>
        <div className="min-h-0 flex-1 overflow-y-auto border-t pt-2 [scrollbar-width:thin]" style={{ borderColor: T.line }}>{side()}</div>
      </aside>}

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="absolute inset-x-0 top-0 z-20 flex h-[52px] items-center gap-0.5 px-2 backdrop-blur-xl backdrop-saturate-150 sm:px-3" style={{ background: T.panel }}>
          <button onClick={close} className={`${icon} !w-auto gap-2 pl-2.5 pr-3.5 font-sans`} title="Close (Esc)"><ArrowLeft size={18} /><span className="text-[13px] font-medium max-sm:sr-only">Close</span></button>
          <button onClick={toggleContents} className={icon} title="Contents (C)" aria-label="Contents"><List size={18} /></button>
          <p className="pointer-events-none min-w-0 flex-1 truncate px-2 font-sans text-[13px] sm:absolute sm:inset-x-[190px] sm:text-center" style={{ color: T.muted, opacity: pct > 0.004 || here !== chapter.id ? 1 : 0, transition: "opacity .25s" }}>{title}</p>
          <span className="hidden flex-1 sm:block" />
          <button onClick={() => setPanel(panel === "search" ? null : "search")} className={icon} title="Search (/)" aria-label="Search in this book"><Search size={18} /></button>
          <button onClick={toggleMark} className={icon} title="Bookmark (B)" aria-label="Bookmark" aria-pressed={marked}>{marked ? <BookmarkCheck size={18} style={{ color: "#a4501a" }} /> : <Bookmark size={18} />}</button>
          <div className="relative"><button onClick={() => setPop(!pop)} className={icon} title="Settings (A)" aria-label="Settings" aria-expanded={pop}><span aria-hidden className="text-[16px] font-medium leading-none">Aa</span></button>
            {pop && <Pop T={T} onClose={() => setPop(false)}><ReadSettings s={s} set={change} T={T} themes={THEMES} main={["light", "paper", "sepia", "dusk", "dark"]} fonts={(Object.keys(FONTS) as FontK[]).map((k) => [k, FONTS[k][0], FONTS[k][1]])} phone={phone}
              reset={() => change({ size: DEF.size, leading: DEF.leading, width: DEF.width, font: DEF.font, justify: true, theme: DEF.theme })} onKeys={phone ? undefined : () => { setPop(false); setKeys(true); }}>
              {translations.length > 1 && <div><p className="mb-1 text-[12px]" style={{ color: T.muted }}>Language</p>{translations.map((t) => <div key={t.slug} className="flex items-center gap-2 text-[13.5px]"><Link href={t.href} onClick={() => setPop(false)} className="flex min-w-0 flex-1 items-center gap-2 py-1.5">{t.native}{t.current && <Check size={14} style={{ color: "#a4501a" }} />}</Link>{!t.current && <Link href={parallel?.slug === t.slug ? chapter.href : beside(chapter.href, t.slug)} replace onClick={() => setPop(false)} className="rounded-full px-2.5 py-1 text-[12px]" style={{ boxShadow: `inset 0 0 0 1px ${T.line}`, color: T.muted }}>{parallel?.slug === t.slug ? "Close side by side" : "Side by side"}</Link>}</div>)}</div>}
            </ReadSettings></Pop>}</div>
          {canFull && <button onClick={toggleFull} className={icon} title="Full screen (F)" aria-label="Full screen">{full ? <Minimize size={17} /> : <Maximize size={17} />}</button>}
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-px" style={{ background: T.line }}><span className="absolute left-0 top-[-1px] h-[2px]" style={{ width: `${pct * 100}%`, background: "#a4501a" }} /></span>
        </div>
        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]" tabIndex={-1}>
          <div ref={text}>
            {parallel ? <div className="mx-auto grid max-w-[1320px] gap-x-14 px-5 pb-24 pt-24 sm:px-10 md:grid-cols-2">
              <article className="rd-text min-w-0" style={type}>{heading(chapter.title, translations.find((t) => t.current)?.native)}{children}</article>
              <article className="rd-text min-w-0 border-t pt-10 md:border-l md:border-t-0 md:pl-14 md:pt-0" style={{ ...type, borderColor: T.line }}>{heading(parallel.title, parallel.native)}{parallel.node}</article>
              <div className="mx-auto w-full max-w-[680px] md:col-span-2">{end}</div></div>
              : <article className="rd-text mx-auto px-5 pb-28 pt-24 sm:px-8" style={{ ...type, maxWidth: s.width + 64 }}>{heading(chapter.title)}{children}{extra}{end}</article>}
          </div>
        </div>
      </div>

      {/* contents on smaller screens, bookmarks, search, other books */}
      {panel && <div className="absolute inset-0 z-30 bg-black/20" onClick={() => setPanel(null)}>
        <aside className="pr-sheet flex h-full w-[92%] max-w-[380px] flex-col font-sans shadow-2xl" style={{ background: T.bg }} onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center gap-1 border-b px-3 pt-2.5" style={{ borderColor: T.line }}>
            {([["contents", "Contents"], ["search", "Search"], ["marks", "Bookmarks"], ...(library ? [["books", "Books"]] : [])] as [NonNullable<typeof panel>, string][]).map(([k, l]) => <button key={k} onClick={() => setPanel(k)} className="relative px-2 pb-3 pt-1 text-[13px] font-medium" style={{ color: panel === k ? T.ink : T.muted }}>{l}{panel === k && <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full" style={{ background: "#a4501a" }} />}</button>)}
            <button onClick={() => setPanel(null)} className={`${icon} mb-1.5 ml-auto`} aria-label="Close"><X size={17} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
            {panel === "contents" && <div className="pt-2">{side(() => setPanel(null))}</div>}
            {panel === "marks" && <div className="p-3">{marks.length ? marks.map((m) => <div key={m.href + m.at} className="flex items-start gap-1 rounded-md px-2 py-2 hover:bg-black/5 [.rd-dark_&]:hover:bg-white/10"><Link href={m.href.includes("#") && !m.href.includes("#s-") ? m.href.split("#")[0] : m.href} onClick={(e) => { const t = toc.find((x) => x.id === m.node); if (t && go(t)) e.preventDefault(); setPanel(null); }} className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium">{m.title}</span><span className="block truncate text-[12px]" style={{ color: T.muted }}>{m.book}</span></Link><button onClick={() => keepMarks(marks.filter((y) => y !== m))} aria-label="Remove bookmark" className="p-1 opacity-50 hover:opacity-100"><X size={14} /></button></div>) : <p className="px-4 py-8 text-center text-[13px]" style={{ color: T.muted }}>No bookmarks yet. The bookmark at the top keeps the place you are reading.</p>}</div>}
            {panel === "books" && <AllBooks T={T} current={book.slug} onGo={() => setPanel(null)} />}
            {panel === "search" && <BookSearch api={searchApi || `/api/books/search?book=${book.slug}&q=`} T={T} onGo={(href, words) => { setPanel(null); const id = decodeURIComponent(href.split("#")[1] || ""); const same = href.split("#")[0] === chapter.href; const spot = same ? (id ? document.getElementById(id) : text.current?.querySelector<HTMLElement>("article")) : null; if (!same) { try { sessionStorage.setItem("tj_words", words); } catch {} return false; } if (spot) show(spot, words); return true; }} />}
          </div>
        </aside>
      </div>}

      {keys && <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/30 p-4" onClick={() => setKeys(false)}>
        <div className="w-full max-w-[380px] rounded-xl p-5 font-sans shadow-2xl" style={{ background: T.bg }} onClick={(e) => e.stopPropagation()}>
          <div className="mb-3 flex items-center justify-between"><p className="text-[15px] font-semibold">Keyboard keys</p><button onClick={() => setKeys(false)} className={icon} aria-label="Close"><X size={16} /></button></div>
          <dl className="grid gap-y-2">{KEYS.map(([k, d]) => <div key={k} className="flex items-center justify-between gap-4 text-[13px]"><dt style={{ color: T.muted }}>{d}</dt><dd className="rounded border px-1.5 py-0.5 text-[12px]" style={{ borderColor: T.line }}>{k}</dd></div>)}</dl>
        </div>
      </div>}
    </div>);

  /** Glide to the first paragraph under `from` that holds the words, and mark them for a moment. */
  function show(from: HTMLElement, words: string) { const el = markWords(from, words); glide(el || from); }
}

/** Marks words inside an element for a few seconds; gives the paragraph of the first ones. */
export function markWords(from: HTMLElement, words: string): HTMLElement | null {
  const fold = (t: string) => t.replace(/\u00AD/g, "").normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase(); const w = fold(words.trim()); if (w.length < 2) return null;
  const ps = Array.from(from.querySelectorAll<HTMLElement>("p,li,blockquote,h2,h3,h4,td,figcaption")).filter((p) => fold(p.textContent || "").includes(w)); if (!ps.length) return null;
  try { const H = (window as any).Highlight, reg = (CSS as any).highlights; if (H && reg) { const rs: Range[] = [];
    for (const p of ps) { const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n: Node | null; while ((n = walk.nextNode())) { const raw = n.nodeValue || ""; let f = ""; const at: number[] = []; for (let i = 0; i < raw.length; i++) for (const c of fold(raw[i])) { f += c; at.push(i); } let k = f.indexOf(w); while (k >= 0) { const r = document.createRange(); r.setStart(n, at[k]); let e = at[k + w.length - 1] + 1; while (e < raw.length && /\p{M}/u.test(raw[e])) e++; r.setEnd(n, e); rs.push(r); k = f.indexOf(w, k + w.length); } } }
    reg.set("pr-find", new H(...rs)); setTimeout(() => reg.delete("pr-find"), 6000); } } catch {}
  return ps[0];
}

/* ------------------------------------------------------------------ parts */
function Pop({ children, onClose, T }: { children: React.ReactNode; onClose: () => void; T: (typeof THEMES)[Theme] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const h = (e: MouseEvent) => { if (!ref.current?.parentElement?.contains(e.target as Node)) onClose(); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, [onClose]);
  return <div ref={ref} className="absolute right-0 top-11 z-40 max-h-[calc(100dvh-72px)] w-[316px] overflow-y-auto overscroll-contain rounded-2xl shadow-[0_24px_60px_-18px_rgba(0,0,0,0.35),0_0_0_1px_rgba(127,110,90,.16)] [scrollbar-width:thin]" style={{ background: T.bg }}>{children}</div>;
}

/** The contents of a book. The line being read is marked, its part is open, and the list follows the reading. */
export function Contents({ toc, current, T, onGo, pick }: { toc: TocItem[]; current: string; T: { muted: string; line: string }; onGo?: () => void; pick?: (t: TocItem) => boolean | void }) {
  const kids = useMemo(() => { const m: Record<string, TocItem[]> = {}; toc.forEach((t) => (m[t.parent || ""] ||= []).push(t)); return m; }, [toc]);
  const chain = useMemo(() => { const by = Object.fromEntries(toc.map((t) => [t.id, t])); const out: string[] = []; let c: TocItem | undefined = by[current]; while (c) { out.push(c.id); c = c.parent ? by[c.parent] : undefined; } return out; }, [toc, current]);
  const [set, setOpen] = useState<Record<string, boolean>>({}); const few = toc.length <= 40; const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current?.querySelector<HTMLElement>("[data-current]"); let box = el?.parentElement; while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement; if (!el || !box) return; const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top < b.top + 20 || a.bottom > b.bottom - 40) box.scrollTo({ top: box.scrollTop + a.top - b.top - b.height / 3, behavior: "smooth" }); }, [current]);
  const row = (t: TocItem, d: number): React.ReactNode => { const ch = kids[t.id] || []; const o = set[t.id] ?? (few || chain.includes(t.id)); const cur = t.id === current; const inside = !cur && chain.includes(t.id);
    return (
      <li key={t.id}>
        <div data-current={cur ? "" : undefined} className={`group/r relative flex items-start rounded-lg transition-colors ${cur ? "bg-[#a4501a]/[0.09] [.rd-dark_&]:bg-white/10" : "hover:bg-black/[0.04] [.rd-dark_&]:hover:bg-white/[0.06]"}`}>
          <Link href={t.href} prefetch={d === 0 ? undefined : false} onClick={(e) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey) && pick?.(t)) e.preventDefault(); onGo?.(); }} aria-current={cur ? "location" : undefined} className={`flex min-w-0 flex-1 gap-2.5 py-[7px] pl-2 leading-snug ${d ? "text-[13px]" : "text-[13.5px] font-medium"} ${cur ? "font-medium" : ""}`} style={cur ? { color: "var(--rd-cur, #8a3c08)" } : inside || !d ? undefined : { opacity: 0.8 }}>
            {t.num && <span className="shrink-0 text-[11.5px] tabular-nums" style={{ color: T.muted, minWidth: d ? 24 : 16, paddingTop: 1.5 }}>{t.num}</span>}<span className="min-w-0">{t.title}</span></Link>
          {ch.length > 0 && <button onClick={() => setOpen((x) => ({ ...x, [t.id]: !o }))} aria-expanded={o} aria-label={o ? `Fold ${t.title}` : `Unfold ${t.title}`} className="flex size-8 shrink-0 items-center justify-center" style={{ color: T.muted }}><ChevronRight size={14} className={`transition ${o ? "rotate-90" : ""}`} /></button>}
        </div>
        {o && ch.length > 0 && <ol className="mb-1 ml-3.5">{ch.map((x) => row(x, d + 1))}</ol>}
      </li>); };
  return <div ref={ref} className="px-3 pb-2"><ol className="grid gap-px">{(kids[""] || []).map((t) => row(t, 0))}</ol></div>;
}

function BookSearch({ api, T, onGo }: { api: string; T: (typeof THEMES)[Theme]; onGo: (href: string, words: string) => boolean }) {
  const [q, setQ] = useState(""); const [res, setRes] = useState<{ title: string; href: string; snippet: string; hits: number }[] | null>(null); const [busy, setBusy] = useState(false);
  useEffect(() => { if (q.trim().length < 2) { setRes(null); return; } setBusy(true); const h = setTimeout(() => fetch(`${api}${encodeURIComponent(q.trim())}`).then((r) => r.json()).then(setRes).catch(() => setRes([])).finally(() => setBusy(false)), 250); return () => clearTimeout(h); }, [q, api]);
  const mark = (t: string) => { const w = q.trim(); if (!w) return t; const i = t.toLowerCase().indexOf(w.toLowerCase()); return i < 0 ? t : <>{t.slice(0, i)}<mark className="rounded-sm bg-yellow-300/70 px-0.5 text-inherit">{t.slice(i, i + w.length)}</mark>{t.slice(i + w.length)}</>; };
  return (
    <div className="p-3">
      <label className="relative block"><Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: T.muted }} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find words" className="h-9 w-full rounded-md border bg-transparent pl-8 pr-8 text-[13.5px] outline-none" style={{ borderColor: T.line }} />{busy && <Loader2 size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin" />}</label>
      {res && <p className="mt-3 px-1 text-[12px]" style={{ color: T.muted }}>{res.length ? `Found in ${res.length} ${res.length === 1 ? "chapter" : "chapters"}` : "Not found in this book."}</p>}
      <div className="mt-1">{res?.map((r) => <Link key={r.href} href={r.href} onClick={(e) => { if (onGo(r.href, q)) e.preventDefault(); }} className="block rounded-md px-2 py-2 hover:bg-black/5 [.rd-dark_&]:hover:bg-white/10"><span className="flex justify-between gap-2 text-[13px] font-medium"><span className="truncate">{r.title}</span><span className="shrink-0 text-[11.5px] font-normal" style={{ color: T.muted }}>{r.hits}×</span></span><span className="mt-0.5 line-clamp-3 block text-[12.5px] leading-relaxed" style={{ color: T.muted }}>{mark(r.snippet)}</span></Link>)}</div>
    </div>
  );
}

/** Every book of the library, by shelf, with a search: to go straight from one book to another. */
export function AllBooks({ T, current, onGo }: { T: { muted: string; line: string }; current: string; onGo: () => void }) {
  const [all, setAll] = useState<{ slug: string; title: string; cover: string | null; first: string | null; shelf: string; language: string; library: string }[] | null>(null); const [q, setQ] = useState("");
  useEffect(() => { fetch("/api/books/list").then((r) => r.json()).then(setAll).catch(() => setAll([])); }, []);
  const fold = (x: string) => x.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); const f = fold(q.trim());
  const shown = (all || []).filter((b) => !f || fold(`${b.title} ${b.shelf}`).includes(f)); const shelves = [...new Set(shown.map((b) => b.shelf))];
  return (
    <div className="p-3">
      <label className="relative block"><Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: T.muted }} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a book" className="h-9 w-full rounded-md border bg-transparent pl-8 pr-3 text-[13.5px] outline-none" style={{ borderColor: T.line }} /></label>
      {!all ? <p className="flex items-center gap-2 px-2 py-6 text-[13px]" style={{ color: T.muted }}><Loader2 size={14} className="animate-spin" />Loading…</p> : !shown.length ? <p className="px-2 py-6 text-[13px]" style={{ color: T.muted }}>No book has that in its title.</p> :
        shelves.map((sh) => <div key={sh} className="mt-3"><p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em]" style={{ color: T.muted }}>{sh}</p>
          {shown.filter((b) => b.shelf === sh).map((b) => <Link key={b.slug} href={onPhone() && b.first ? `/books/${b.slug}/read` : lastOf(b.slug)?.href || (b.first ? `/books/${b.slug}/${b.first}` : `/books/${b.slug}`)} onClick={onGo} className={`flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-black/5 [.rd-dark_&]:hover:bg-white/10 ${b.slug === current ? "bg-black/[0.06] [.rd-dark_&]:bg-white/10" : ""}`}>
            <span className="flex h-11 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[2px_4px_4px_2px] bg-gradient-to-br from-[#5a3418] to-[#2d1a0c] text-[10px] text-white/80">{b.cover ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic(b.cover, 160)} alt="" className="h-full w-full object-cover" loading="lazy" /> : b.title.charAt(0)}</span>
            <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[13.5px] leading-snug">{b.title}</span><span className="text-[11px] uppercase" style={{ color: T.muted }}>{b.language}{b.slug === current ? " · reading now" : ""}</span></span></Link>)}</div>)}
    </div>);
}
