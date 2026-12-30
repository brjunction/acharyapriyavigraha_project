"use client";
import { arrived } from "@/lib/opening";
import { OptionList } from "@/components/ui/option-list";
/* The issue reader. An issue opens at once from pictures of its pages: on a computer as an open magazine whose leaves turn
   over the spine, on a phone one page at a time. The PDF itself follows quietly behind, for sharp zoom, search and
   selecting text, fetched in ranges. Also: scroll through, one page, fit, zoom (buttons, Ctrl+wheel, pinch), contents,
   small pages, other issues, search with highlights, light, sepia and night, full screen, download; remembers the page.
   Keys: ← → PageUp/Down, + −, Home/End, / F Esc. */
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { Bell, Library, List, ArrowRight, RotateCcw, ArrowLeft, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Search, Maximize, Minimize, Download, X, Moon, Sun, Columns2, Square, Rows3, Loader2 } from "lucide-react";
import { pdfjs } from "@/lib/fetcher";
import { leaveReader } from "@/lib/reader-exit";
import { pic } from "@/lib/pic";
import { calm, turnLeaf } from "@/components/books/leaf";
import { srcSetOf, type IssuePages } from "@/lib/content/issue-pages";
import type { Shelf } from "@/lib/content/articles-public";

type Mode = "scroll" | "page" | "spread";
type Fit = "width" | "page" | "custom";
type Tone = "light" | "sepia" | "night";
type Size = { w: number; h: number };
const PREF = "tj_issue_pref"; // how it is shown; the page reached is kept under tj_pdf_<issue>
const PT = 595; // a page is laid out as if this many points wide

export function PdfReader({ src, title, sub, back, download, storeKey, poster, toc, shelf, here, pics }: { pics?: IssuePages | null; src: string; title: string; sub?: string; back: { href: string; label: string }; download?: string | null; storeKey: string; poster?: string | null; toc?: { title: string; page: number }[] | null; shelf?: Shelf; here?: { mag: string; issue: string } }) {
  const [doc, setDoc] = useState<any>(null); const [err, setErr] = useState(""); const [loadPct, setLoadPct] = useState(0);
  const [sizes, setSizes] = useState<Size[]>(() => (pics ? pics.pages.map(() => ({ w: PT, h: (PT * pics.h) / pics.w })) : [])); const [n, setN] = useState(pics?.pages.length || 0);
  const [want, setWant] = useState(!pics); const ready = !!doc || !!pics; const router = useRouter(); const [fin, setFin] = useState(false); const [dir, setDir] = useState(0);
  const first = useRef(true); const book = useRef<HTMLDivElement>(null); const sheet = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1); const [mode, setMode] = useState<Mode>("spread"); const [fit, setFit] = useState<Fit>("page"); const [zoom, setZoom] = useState(1);
  const [tone, setTone] = useState<Tone>("light"); const [side, setSide] = useState<null | "pages" | "contents" | "search" | "library">(null); const [full, setFull] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 }); const [outline, setOutline] = useState<{ title: string; page: number; depth: number }[]>(() => (toc || []).map((t) => ({ ...t, depth: 0 }))); const [tocState, setTocState] = useState<"" | "reading" | "done">(toc?.length ? "done" : "");
  const [shelfMag, setShelfMag] = useState(here?.mag || shelf?.[0]?.slug || "");
  const [q, setQ] = useState(""); const [hits, setHits] = useState<{ page: number; text: string }[] | null>(null); const [searching, setSearching] = useState(false);
  const area = useRef<HTMLDivElement>(null); const texts = useRef<Map<number, string>>(new Map()); const [hl, setHl] = useState("");

  // How this reader last looked, and the page it was left at.
  useEffect(() => {
    let m: Mode = window.innerWidth >= 900 && window.innerWidth > window.innerHeight ? "spread" : "page"; let f: Fit | null = null;
    try { const p = JSON.parse(localStorage.getItem(PREF) || "{}"); if (p.mode && !(p.mode === "spread" && window.innerWidth < 900)) m = p.mode; if (p.tone) setTone(p.tone); if (p.fit === "page" || p.fit === "width") f = p.fit; } catch {}
    setMode(m); setFit(f || (m === "scroll" ? "width" : "page"));
    if (pics) { let start = Number(new URLSearchParams(location.search).get("p")) || 0; if (!start) try { start = Number(localStorage.getItem(`tj_pdf_${storeKey}`)) || 1; } catch {} if (start > 1 && start <= pics.pages.length) { setPage(start); if (m === "scroll") setTimeout(() => document.getElementById(`pdfp-${start}`)?.scrollIntoView(), 60); }
      const t = (navigator as any).connection?.saveData ? 0 : setTimeout(() => setWant(true), 2500); return () => clearTimeout(t); }
  }, []); // eslint-disable-line
  // Open the document (ranges: only the parts needed are fetched).
  useEffect(() => {
    if (!want) return; let dead = false; let task: any;
    (async () => {
      try {
        const lib = await pdfjs(); task = lib.getDocument({ url: src, rangeChunkSize: 262144, disableAutoFetch: true, disableStream: true, isEvalSupported: false });
        task.onProgress = (p: { loaded: number; total: number }) => p.total && setLoadPct(Math.round((p.loaded / p.total) * 100));
        const d = await task.promise; if (dead) return; setDoc(d); if (!pics) setN(d.numPages);
        if (!pics) {
        const first = await d.getPage(1); const v = first.getViewport({ scale: 1 }); setSizes(Array.from({ length: d.numPages }, () => ({ w: v.width, h: v.height })));
        // Real sizes of every page, gently in the background.
        (async () => { const s: Size[] = []; for (let i = 1; i <= d.numPages; i++) { if (dead) return; const pg = await d.getPage(i); const vv = pg.getViewport({ scale: 1 }); s.push({ w: vv.width, h: vv.height }); if (i % 20 === 0 || i === d.numPages) setSizes((o) => s.concat(o.slice(s.length))); } })(); }
        if (!toc?.length) try { const o = await d.getOutline(); const flat: { title: string; page: number; depth: number }[] = []; const walk = async (items: any[], depth: number) => { for (const it of items || []) { let pg = 0; try { const dest = typeof it.dest === "string" ? await d.getDestination(it.dest) : it.dest; if (dest) pg = (await d.getPageIndex(dest[0])) + 1; } catch {} flat.push({ title: it.title, page: pg, depth }); await walk(it.items, depth + 1); } }; await walk(o || [], 0); if (!dead && flat.length) { setOutline(flat); setTocState("done"); } } catch {}
        if (!pics) { let start = 1; try { start = Number(localStorage.getItem(`tj_pdf_${storeKey}`)) || 1; } catch {} if (start > 1 && start <= d.numPages) setTimeout(() => goTo(start, false), 60); }
      } catch (e: any) { if (!dead && !pics) setErr(e?.message || "This PDF could not be opened."); }
    })();
    return () => { dead = true; try { task?.destroy(); } catch {} };
  }, [src, want]); // eslint-disable-line
  // No contents given and no bookmarks: read the headings of the pages, once, when the contents are first wanted.
  useEffect(() => { if (side === "search" || (side === "contents" && !outline.length)) setWant(true); }, [side, outline.length]);
  useEffect(() => { if (side !== "contents" || !doc || outline.length || tocState) return; setTocState("reading");
    (async () => { try { const { pdfContents } = await import("@/lib/content/pdf-contents"); const t = await pdfContents(doc); setOutline(t.map((x) => ({ ...x, depth: 0 }))); } catch {} setTocState("done"); })(); }, [side, doc]); // eslint-disable-line
  // The issues before and after this one (newest first in the shelf).
  const shelfIssues = shelf?.find((m) => m.slug === here?.mag)?.issues || []; const at = shelfIssues.findIndex((i) => i.slug === here?.issue);
  const nextIssue = at > 0 ? shelfIssues[at - 1] : null, prevIssue = at >= 0 && at + 1 < shelfIssues.length ? shelfIssues[at + 1] : null;
  const savePref = (p: object) => { try { localStorage.setItem(PREF, JSON.stringify({ mode, tone, fit, ...p })); } catch {} };
  useEffect(() => { try { localStorage.setItem(`tj_pdf_${storeKey}`, String(page)); } catch {} }, [page, storeKey]);

  useEffect(() => { const el = area.current; if (!el) return; const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight })); ro.observe(el); return () => ro.disconnect(); }, [ready]);
  const two = mode === "spread";
  // The scale of a page: fit to width, fit whole page, or a chosen zoom.
  const base = sizes[0] || { w: 600, h: 800 };
  const wideRoom = box.w >= 900; const edge = two ? 144 : wideRoom && mode === "page" ? 144 : box.w < 600 ? 16 : 40;
  const fitW = (box.w - edge) / (two ? 2 * base.w : base.w); const fitP = Math.min(fitW, (box.h - (wideRoom ? 40 : 20)) / base.h, 1120 / base.h);
  const scale = Math.max(0.25, Math.min(6, fit === "width" ? Math.min(fitW, 1.55) : fit === "page" ? fitP : zoom));
  // The pages before and after the open ones are fetched ahead, so a leaf never turns to an empty page.
  useEffect(() => { if (!pics) return; if (!box.w) return;
    const t = setTimeout(() => { for (const k of [page + 1, page + 2, page + 3, page - 1, page - 2, page + 4, page - 3]) if (pics.pages[k - 1]) { const i = new Image(); i.fetchPriority = "low"; const x = picOf(pics, k)!; i.sizes = `${Math.floor(base.w * scale)}px`; if (x.srcSet) i.srcset = x.srcSet; i.src = x.src; } }, first.current ? 900 : 0); first.current = false; return () => clearTimeout(t); }, [page, pics, !!box.w]); // eslint-disable-line
  // The cover that rose at the click gives way as soon as there is a page to see.
  useEffect(() => { if (ready && box.w) return arrivedWith(area.current); }, [ready, !!box.w]); // eslint-disable-line
  const zoomBy = (f: number) => { setZoom(Math.max(0.25, Math.min(6, scale * f))); setFit("custom"); };
  useEffect(() => { if (pics && box.w && base.w * scale * Math.min(2, window.devicePixelRatio || 1) > pics.w * 1.1) setWant(true); }, [pics, scale, box.w, base.w]);
  const setView = (k: Mode) => { const f: Fit = k === "scroll" ? "width" : "page"; setMode(k); setFit(f); setFin(false); savePref({ mode: k, fit: f }); if (k === "scroll") setTimeout(() => document.getElementById(`pdfp-${page}`)?.scrollIntoView(), 30); };

  // Pages to show: all (scroll), one, or the two facing pages (the cover lies alone on the right, as in print).
  const spreadOf = (p: number): [number | null, number | null] => { const l = p <= 1 ? 0 : p % 2 === 0 ? p : p - 1; return [l || null, l + 1 <= n ? l + 1 : null]; };
  const [left, right] = spreadOf(page); const last = mode === "spread" ? (right || left || 1) : page;
  const all = useMemo(() => Array.from({ length: n }, (_, i) => i + 1), [n]);
  const copyBook = () => { const o = sheet.current!; const c = o.cloneNode(true) as HTMLElement; const a = o.querySelectorAll("canvas"), b = c.querySelectorAll("canvas"); a.forEach((x, i) => { if (x.width) b[i].getContext("2d")?.drawImage(x, 0, 0); }); c.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id")); return c; };
  const goTo = useCallback((p: number, smooth = true) => {
    const k = Math.max(1, Math.min(n || 1, p)); setFin(false);
    if (mode === "scroll") { setPage(k); document.getElementById(`pdfp-${k}`)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" }); return; }
    const from = spreadOf(page)[0] || 0, to = spreadOf(k)[0] || 0;
    if (mode === "spread" && from !== to && smooth && !calm() && book.current && sheet.current) turnLeaf(book.current, sheet.current, copyBook, to > from ? 1 : -1, () => flushSync(() => setPage(k)));
    else { setDir(k > page ? 1 : k < page ? -1 : 0); setPage(k); }
    area.current?.scrollTo({ top: 0 });
  }, [n, mode, page]); // eslint-disable-line
  const step = (d: number) => {
    if (fin) { if (d < 0) setFin(false); return; }
    if (d > 0 && last >= n) { if (mode !== "scroll" && (prevIssue || nextIssue)) setFin(true); return; }
    if (mode === "spread") goTo(d > 0 ? last + 1 : (left || 1) - 1); else goTo(page + d); };
  const close = () => leaveReader(router, back.href);

  // In scroll mode, the page in view.
  useEffect(() => {
    if (mode !== "scroll" || !area.current) return;
    const io = new IntersectionObserver((xs) => { let best: { p: number; r: number } | null = null; xs.forEach((x) => { if (x.isIntersecting && (!best || x.intersectionRatio > best.r)) best = { p: Number((x.target as HTMLElement).dataset.p), r: x.intersectionRatio }; }); if (best) setPage((best as any).p); }, { root: area.current, threshold: [0.25, 0.5, 0.75] });
    area.current.querySelectorAll("[data-p]").forEach((e) => io.observe(e)); return () => io.disconnect();
  }, [mode, n, scale, ready]);

  // Keys, Ctrl+wheel zoom, swipe in page modes, pinch.
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.closest("input,textarea")) { if (e.key === "Escape") setSide(null); return; }
      if (["ArrowRight", "PageDown"].includes(e.key) || (e.key === " " && mode !== "scroll")) { e.preventDefault(); step(1); } else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
      else if (e.key === "+" || e.key === "=") zoomBy(1.15); else if (e.key === "-") zoomBy(1 / 1.15); else if (e.key === "Home") goTo(1); else if (e.key === "End") goTo(n);
      else if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); e.stopImmediatePropagation(); setSide("search"); } else if (e.key === "f") fs(); else if (e.key === "Escape") { if (side) setSide(null); else if (fin) setFin(false); else close(); } };
    const a = area.current; const w = (e: WheelEvent) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.08 : 1 / 1.08); return; }
      if (mode === "scroll" || !a || a.scrollHeight > a.clientHeight + 4) return; const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; if (Math.abs(d) < 12) return; const now = Date.now(); if (now - wheel.current < 560) return; wheel.current = now; step(d > 0 ? 1 : -1); };
    window.addEventListener("keydown", k, true); a?.addEventListener("wheel", w, { passive: false });
    return () => { window.removeEventListener("keydown", k, true); a?.removeEventListener("wheel", w); };
  });
  const wheel = useRef(0); const touch = useRef<{ x: number; y: number; d: number; s: number } | null>(null); const [pinch, setPinch] = useState(1);
  const onTS = (e: React.TouchEvent) => { if (e.touches.length === 2) { const [a, b] = [e.touches[0], e.touches[1]]; touch.current = { x: 0, y: 0, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: scale }; } else touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, d: 0, s: scale }; };
  const onTM = (e: React.TouchEvent) => { const t = touch.current; if (t?.d && e.touches.length === 2) { const [a, b] = [e.touches[0], e.touches[1]]; setPinch(Math.max(0.4, Math.min(4, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / t.d))); } };
  const onTE = (e: React.TouchEvent) => { const t = touch.current; touch.current = null; if (!t) return; if (t.d) { if (Math.abs(pinch - 1) > 0.04) { setZoom(Math.max(0.25, Math.min(6, t.s * pinch))); setFit("custom"); } setPinch(1); return; }
    if (mode === "scroll") return; const c = e.changedTouches[0]; const dx = c.clientX - t.x, dy = c.clientY - t.y; const el = area.current; const zoomedIn = el && el.scrollWidth > el.clientWidth + 4;
    if (!zoomedIn && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1); };

  const fs = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch {} };
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);

  // Search: the text of each page is read once, then kept.
  const textOf = useCallback(async (p: number) => { if (texts.current.has(p)) return texts.current.get(p)!; const pg = await doc.getPage(p); const tc = await pg.getTextContent(); const t = tc.items.map((x: any) => x.str + (x.hasEOL ? "\n" : "")).join(""); texts.current.set(p, t); return t; }, [doc]);
  const fold = (t: string) => t.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase();
  useEffect(() => {
    const w = fold(q.trim()); if (!doc || w.length < 2) { setHits(null); return; } let dead = false; setSearching(true);
    const h = setTimeout(async () => { const out: { page: number; text: string }[] = []; for (let p = 1; p <= n && !dead; p++) { const t = await textOf(p); const f = fold(t); let k = f.indexOf(w); let c = 0; while (k >= 0 && c < 3 && out.length < 300) { out.push({ page: p, text: t.slice(Math.max(0, k - 45), k + w.length + 60).replace(/\s+/g, " ") }); k = f.indexOf(w, k + w.length); c++; } if (p % 8 === 0 && !dead) setHits([...out]); } if (!dead) { setHits(out); setSearching(false); } }, 250);
    return () => { dead = true; clearTimeout(h); };
  }, [q, doc, n, textOf]);

  const C = tone === "night" ? { bg: "#161412", bar: "#1d1b19", ink: "#e8e3db", muted: "#9a948a", line: "#2c2c2c", filter: "invert(0.9) hue-rotate(180deg) contrast(0.9)" } : tone === "sepia" ? { bg: "#e9e0cf", bar: "#f3ecdf", ink: "#3a2d1e", muted: "#8b7a60", line: "#d6c7aa", filter: "sepia(0.35) contrast(0.96)" } : { bg: "#e9e6e1", bar: "#ffffff", ink: "#1d1a16", muted: "#7a746c", line: "#dedbd6", filter: "none" };
  const ib = "flex size-9 items-center justify-center rounded-full transition hover:bg-black/[0.07] disabled:opacity-30";

  if (err) return <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-4 bg-[#ecebe8] p-6 text-center"><p className="text-[15px] text-ink">This issue’s PDF could not be opened.</p><p className="max-w-md text-[13px] text-ink-3">{err}</p><div className="flex gap-2">{download && <a href={download} className="rounded-md bg-ink px-4 py-2 text-[13px] text-white">Open the file directly</a>}<Link href={back.href} className="rounded-md border border-line px-4 py-2 text-[13px]">{back.label}</Link></div></div>;
  return (
    <div className="fixed inset-0 z-[90] flex flex-col" style={{ background: C.bg, color: C.ink }}>
      {/* bar */}
      <div className="relative z-20 flex h-[52px] shrink-0 items-center gap-0.5 border-b px-2 sm:px-4" style={{ background: C.bar, borderColor: C.line }}>
        <button onClick={close} className="flex h-9 items-center gap-2 rounded-full pl-2.5 pr-3.5 transition hover:bg-black/[0.07]" title={`Close (Esc) — ${back.label}`}><ArrowLeft size={18} /><span className="text-[13px] font-medium max-sm:hidden">Close</span></button>
        <button className={ib} onClick={() => setSide(side && side !== "library" ? null : "contents")} aria-label="Contents and pages" title="Contents and pages"><List size={18} /></button>
        {shelf?.length ? <button className={ib} onClick={() => setSide(side === "library" ? null : "library")} aria-label="Other issues" title="Other issues and magazines"><Library size={17} /></button> : null}
        <div className="min-w-0 flex-1 px-2 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:mx-auto lg:max-w-[36%] lg:text-center"><p className="truncate text-[13px] font-medium">{title}</p>{sub && <p className="truncate text-[11.5px]" style={{ color: C.muted }}>{sub}</p>}</div>
        <span className="hidden flex-1 lg:block" />
        <div className="flex items-center gap-0.5 max-md:hidden">
          <button className={ib} onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out" title="Smaller (−)"><ZoomOut size={17} /></button>
          <button className={ib} onClick={() => zoomBy(1.2)} aria-label="Zoom in" title="Larger (+)"><ZoomIn size={17} /></button>
          {(fit === "custom" || (fit === "width" && mode !== "scroll")) && <button className="h-8 rounded-full px-2.5 text-[12px] font-medium transition hover:bg-black/[0.07]" onClick={() => { const f: Fit = mode === "scroll" ? "width" : "page"; setFit(f); savePref({ fit: f }); }}>{Math.round((scale / fitP) * 100)}% · Fit</button>}
          <span className="mx-1.5 h-5 w-px" style={{ background: C.line }} />
          {([["spread", Columns2, "Open magazine"], ["page", Square, "One page"], ["scroll", Rows3, "Scroll"]] as const).map(([k, I, l]) => <button key={k} className={ib} onClick={() => setView(k)} aria-pressed={mode === k} title={l} aria-label={l} style={mode === k ? { background: "rgba(127,110,90,.16)" } : undefined}><I size={16} /></button>)}
          <span className="mx-1.5 h-5 w-px" style={{ background: C.line }} />
        </div>
        <button className={ib} onClick={() => { const t: Tone = tone === "light" ? "sepia" : tone === "sepia" ? "night" : "light"; setTone(t); savePref({ tone: t }); }} aria-label="Colours" title={`Colours: ${tone}`}>{tone === "night" ? <Moon size={17} /> : <Sun size={17} />}</button>
        <button className={ib} onClick={() => setSide(side === "search" ? null : "search")} aria-label="Search" title="Search (/)"><Search size={17} /></button>
        {download && <a href={download} download className={`${ib} max-sm:hidden`} aria-label="Download" title="Download the PDF"><Download size={17} /></a>}
        <button className={`${ib} max-sm:hidden`} onClick={fs} aria-label="Full screen" title="Full screen (F)">{full ? <Minimize size={17} /> : <Maximize size={17} />}</button>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* side panel */}
        {side && <aside className="absolute inset-y-0 left-0 z-30 flex w-[280px] max-w-[85vw] flex-col border-r shadow-xl md:static md:shadow-none" style={{ background: C.bar, borderColor: C.line }}>
          <div className="flex items-center gap-1 border-b px-2 pt-2" style={{ borderColor: C.line }}>
            {([["contents", "Contents"], ["pages", "Pages"], ["search", "Search"], ...(shelf?.length ? [["library", "Library"]] : [])] as [string, string][]).map(([k, l]) => <button key={k} onClick={() => setSide(k as any)} className="relative px-2.5 pb-2 pt-1 text-[12.5px] font-medium" style={{ color: side === k ? C.ink : C.muted }}>{l}{side === k && <span className="absolute inset-x-2 bottom-0 h-[2px] rounded bg-[#a4501a]" />}</button>)}
            <button onClick={() => setSide(null)} className="ml-auto mb-1.5 rounded-full p-1" style={{ color: C.muted }} aria-label="Close"><X size={15} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {side === "pages" && ready && <Thumbs doc={doc} thumbs={pics?.thumbs} n={n} page={page} go={(p) => { goTo(p); if (window.innerWidth < 768) setSide(null); }} C={C} />}
            {side === "contents" && (outline.length ? <ul>{outline.map((o, i) => { const on = o.page > 0 && o.page <= page && !(outline[i + 1] && outline[i + 1].page <= page && outline[i + 1].page > o.page); return <li key={i}><button disabled={!o.page} onClick={() => { goTo(o.page); if (window.innerWidth < 768) setSide(null); }} className="flex w-full items-baseline gap-2 rounded-md py-2 pr-2 text-left text-[13.5px] leading-snug transition hover:bg-black/[0.05]" style={{ paddingLeft: 10 + o.depth * 14, ...(on ? { background: "rgba(181,101,29,.12)", fontWeight: 600 } : {}) }}><span className="min-w-0 flex-1">{o.title}</span><span className="text-[11px] tabular-nums" style={{ color: C.muted }}>{o.page || ""}</span></button></li>; })}</ul>
              : <p className="px-2 py-6 text-center text-[12.5px]" style={{ color: C.muted }}>{tocState === "done" ? "No headings were found in this issue." : <span className="inline-flex items-center gap-2"><Loader2 size={13} className="animate-spin" />Reading the contents…</span>}</p>)}
            {side === "library" && shelf && <div>
              {shelf.length > 1 && <OptionList label="Magazine" value={shelfMag} onChange={setShelfMag} options={shelf.map((m) => ({ value: m.slug, label: m.title, note: m.issues.length }))} className="mb-2 h-9 w-full rounded-lg px-3 text-[13px]" style={{ background: C.bg, color: C.ink }} paint={{ ...C, bg: C.bar }} />}
              {(() => { const m = shelf.find((x) => x.slug === shelfMag) || shelf[0]; const href = m.subscribe || (m.email ? `mailto:${m.email}?subject=${encodeURIComponent(`Subscribe to ${m.title}`)}` : ""); return href ? <a href={href} target={m.subscribe ? "_blank" : undefined} rel="noreferrer" className="mb-2 flex items-center justify-center gap-2 rounded-lg py-2 text-[13px] font-medium" style={{ background: "#a4501a", color: "#fff" }}><Bell size={14} />Subscribe free to {m.title}</a> : null; })()}
              <ul className="grid gap-1">{(shelf.find((m) => m.slug === shelfMag) || shelf[0]).issues.map((i) => { const on = here && here.mag === shelfMag && here.issue === i.slug; return <li key={i.slug}><Link href={`/teachings/magazines/${shelfMag}/${i.slug}`} className="flex items-center gap-3 rounded-lg p-1.5 transition hover:bg-black/[0.05]" style={on ? { background: "rgba(181,101,29,.12)" } : undefined} aria-current={on ? "page" : undefined}>
                <span className="h-[52px] w-[39px] shrink-0 overflow-hidden rounded-[2px] bg-black/[0.06] shadow-sm">{i.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic(i.cover, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
                <span className="min-w-0"><span className="line-clamp-2 block text-[13px] font-medium leading-snug">{i.label}</span>{i.date && <span className="block text-[11.5px]" style={{ color: C.muted }}>{new Date(i.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>}</span></Link></li>; })}</ul>
            </div>}
            {side === "search" && <div>
              {!doc && <p className="flex items-center gap-2 px-1 pb-2 text-[12px]" style={{ color: C.muted }}><Loader2 size={13} className="animate-spin" />Getting the text ready…</p>}
              <label className="flex h-9 items-center gap-2 rounded-lg px-2.5" style={{ background: C.bg }}><Search size={14} style={{ color: C.muted }} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this issue" className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none" /></label>
              {hits && <p className="px-1 py-2 text-[11.5px]" style={{ color: C.muted }}>{searching ? "Searching… " : ""}{hits.length} {hits.length === 1 ? "place" : "places"}</p>}
              <ul>{(hits || []).map((h, i) => <li key={i}><button onClick={() => { goTo(h.page); setHl(q.trim()); }} className="w-full rounded-md px-2 py-1.5 text-left text-[12.5px] leading-snug hover:bg-black/[0.05]"><span className="block text-[11px]" style={{ color: C.muted }}>Page {h.page}</span>{h.text}</button></li>)}</ul>
            </div>}
          </div>
        </aside>}

        {/* pages */}
        <div ref={area} onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE} className="relative min-w-0 flex-1 overflow-auto overscroll-contain" style={{ touchAction: "pan-x pan-y" }}>
          {!ready && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-[12.5px]" style={{ color: C.muted }}>
            {poster ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={poster} alt="" className="max-h-[72vh] max-w-full rounded-[2px] bg-white shadow-[0_1px_3px_rgba(0,0,0,.18),0_14px_34px_-14px_rgba(0,0,0,.35)]" style={{ filter: C.filter }} /> : <Loader2 className="animate-spin" size={20} />}
            <span className="flex items-center gap-2">{poster && <Loader2 className="animate-spin" size={13} />}Opening the issue…{loadPct ? ` ${loadPct}%` : ""}</span></div>}
          {ready && box.w > 0 && <div className={`flex min-w-fit flex-col items-center ${mode === "scroll" ? "gap-3 py-3" : "min-h-full justify-center py-2.5"}`} style={{ transform: pinch !== 1 ? `scale(${pinch})` : undefined, transformOrigin: "center top" }}>
            {mode === "spread" ? <div ref={book} className="relative shrink-0" style={{ width: 2 * Math.floor(base.w * scale), height: Math.floor(base.h * scale), transform: left && right ? "none" : left ? "translateX(25%)" : "translateX(-25%)", transition: "transform .64s cubic-bezier(.42,.02,.24,1)" }}>
                <div ref={sheet} className="absolute inset-0">
                  {left && <div className="absolute left-0 top-0"><PageView key={left} doc={doc} p={left} pic={picOf(pics, left)} size={sizes[left - 1] || base} scale={scale} filter={C.filter} hl={hl} eager /></div>}
                  {right && <div className="absolute right-0 top-0"><PageView key={right} doc={doc} p={right} pic={picOf(pics, right)} size={sizes[right - 1] || base} scale={scale} filter={C.filter} hl={hl} eager poster={right === 1 ? poster : null} /></div>}
                  {left && <span aria-hidden className="pointer-events-none absolute inset-y-0 right-1/2 w-[9%]" style={{ background: "linear-gradient(270deg,rgba(40,24,8,.34),rgba(40,24,8,.1) 22%,transparent)" }} />}
                  {right && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-[9%]" style={{ background: left ? "linear-gradient(90deg,rgba(40,24,8,.3),rgba(40,24,8,.08) 22%,transparent)" : "linear-gradient(90deg,rgba(0,0,0,.24),rgba(255,255,255,.14) 14%,transparent 34%)" }} />}
                </div></div>
              : mode === "page" ? <div key={page} className={dir > 0 ? "pg-next" : dir < 0 ? "pg-prev" : ""}><PageView doc={doc} p={page} pic={picOf(pics, page)} size={sizes[page - 1] || base} scale={scale} filter={C.filter} hl={hl} eager poster={page === 1 ? poster : null} /></div>
              : all.map((p) => <PageView key={p} doc={doc} p={p} pic={picOf(pics, p)} size={sizes[p - 1] || base} scale={scale} filter={C.filter} hl={hl} eager={p === 1} poster={p === 1 ? poster : null} />)}
            {mode === "scroll" && (prevIssue || nextIssue) && <div className="mt-6 mb-10 grid w-full max-w-[640px] gap-3 px-3 sm:grid-cols-2">{[[prevIssue, "Older issue"], [nextIssue, "Newer issue"]].map(([x, l]: any) => x ? <Link key={l} href={`/teachings/magazines/${here!.mag}/${x.slug}`} className="flex items-center gap-3 rounded-xl border p-3 transition hover:shadow-md" style={{ background: C.bar, borderColor: C.line }}>
              <span className="h-[64px] w-[48px] shrink-0 overflow-hidden rounded-[2px] bg-black/[0.06] shadow-sm">{x.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic(x.cover, 160)} alt="" className="h-full w-full object-cover" />}</span>
              <span className="min-w-0"><span className="block text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: C.muted }}>{l}</span><span className="line-clamp-2 block text-[13.5px] font-medium leading-snug">{x.label}</span></span></Link> : <span key={l} className="max-sm:hidden" />)}</div>}
          </div>}
        </div>
        {ready && mode !== "scroll" && <>
          <button onClick={() => step(-1)} disabled={page <= 1 && !fin} aria-label="Previous page" className={`${ib} absolute top-1/2 z-10 !size-11 -translate-y-1/2 max-md:hidden`} style={{ left: side ? 292 : 12 }}><ChevronLeft size={24} strokeWidth={1.6} /></button>
          <button onClick={() => step(1)} disabled={fin || (last >= n && !prevIssue && !nextIssue)} aria-label="Next page" className={`${ib} absolute right-3 top-1/2 z-10 !size-11 -translate-y-1/2 max-md:hidden`}><ChevronRight size={24} strokeWidth={1.6} /></button>
        </>}
        {/* after the last page: the next issue to read */}
        {fin && <div className="pg-fade absolute inset-0 z-20 flex items-center justify-center p-5" style={{ background: `color-mix(in srgb, ${C.bg} 82%, transparent)`, backdropFilter: "blur(10px)" }} onClick={(e) => e.target === e.currentTarget && setFin(false)}>
          <div className="w-full max-w-[560px] rounded-2xl border p-6 shadow-[0_30px_80px_-30px_rgba(40,24,8,.45)] sm:p-8" style={{ background: C.bar, borderColor: C.line }}>
            <p className="text-[12px]" style={{ color: C.muted }}>You have reached the end of</p><p className="mt-0.5 text-[16px] font-semibold leading-snug">{title}</p>
            <div className={`mt-5 grid gap-5 ${prevIssue && nextIssue ? "sm:grid-cols-2" : ""}`}>{([[prevIssue, "The issue before"], [nextIssue, "The issue after"]] as const).map(([x, l]) => x && <Link key={l} replace href={`/teachings/magazines/${here!.mag}/${x.slug}`} className="group flex items-center gap-4">
              <span className="block aspect-[3/4] w-[96px] shrink-0 overflow-hidden rounded-[2px_4px_4px_2px] bg-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,.1),0_12px_24px_-14px_rgba(0,0,0,.5)] transition group-hover:-translate-y-0.5">{x.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={pic(x.cover, 320)} alt="" className="h-full w-full object-cover" />}</span>
              <span className="block min-w-0"><span className="flex items-center gap-1 text-[12px]" style={{ color: C.muted }}>{l}<ArrowRight size={12} className="transition group-hover:translate-x-0.5" /></span><span className="mt-0.5 block text-[13.5px] font-medium leading-snug group-hover:underline">{x.label}</span></span></Link>)}</div>
            <div className="mt-6 flex flex-wrap gap-2 border-t pt-5" style={{ borderColor: C.line }}><button onClick={() => { setFin(false); goTo(1, false); }} className="inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-[13px] font-medium" style={{ boxShadow: `inset 0 0 0 1px ${C.line}` }}><RotateCcw size={14} />Read again</button><button onClick={close} className="inline-flex h-9 items-center rounded-md px-3.5 text-[13px] font-medium" style={{ boxShadow: `inset 0 0 0 1px ${C.line}` }}>Close</button></div>
          </div></div>}
      </div>

      {/* foot: the page, and all pages small */}
      {ready && <div className="z-20 flex h-11 shrink-0 items-center gap-2 border-t px-3 text-[12.5px] md:h-[62px] md:px-5" style={{ background: C.bar, borderColor: C.line }}>
        <button className={`${ib} md:!hidden`} onClick={() => step(-1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={17} /></button>
        <span className="flex w-auto shrink-0 items-center gap-1.5 whitespace-nowrap tabular-nums md:w-[150px]" style={{ color: C.muted }}><span className="max-md:hidden">Page</span><input key={page} defaultValue={mode === "spread" && left && right ? `${left}–${right}` : page} onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === "Enter") goTo(parseInt((e.target as HTMLInputElement).value) || 1); }} className="h-7 w-[52px] rounded-md text-center outline-none" style={{ background: C.bg, color: C.ink }} aria-label="Go to page" /> of {n}</span>
        <button className={`${ib} md:!hidden`} onClick={() => step(1)} disabled={last >= n && !prevIssue && !nextIssue} aria-label="Next page"><ChevronRight size={17} /></button>
        {pics ? <Strip thumbs={pics.thumbs} now={mode === "spread" ? [left, right] : [page]} pairs={mode === "spread"} go={(p) => goTo(p)} filter={C.filter} />
          : <div className="mx-2 hidden h-1 flex-1 cursor-pointer rounded-full md:block" style={{ background: C.line }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); goTo(Math.round(((e.clientX - r.left) / r.width) * (n - 1)) + 1); }}><span className="block h-1 rounded-full bg-[#a4501a]" style={{ width: `${(page / Math.max(1, n)) * 100}%` }} /></div>}
        <span className="hidden w-[150px] shrink-0 truncate text-right text-[12px] md:block" style={{ color: C.muted }}>{[...outline].reverse().find((o) => o.page > 0 && o.page <= last)?.title || ""}</span>
        <span className="ml-auto flex items-center gap-0.5 md:hidden">
          <button className={ib} onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out"><ZoomOut size={16} /></button><button className={ib} onClick={() => zoomBy(1.2)} aria-label="Zoom in"><ZoomIn size={16} /></button>
          <button className={ib} onClick={() => setView(mode === "scroll" ? "page" : "scroll")} aria-label={mode === "scroll" ? "Turn page by page" : "Scroll"}>{mode === "scroll" ? <Square size={16} /> : <Rows3 size={16} />}</button>
        </span>
      </div>}
    </div>);
}

/** All the pages in a small row, the open ones raised: one look shows how far the issue goes, one click goes there. */
function Strip({ thumbs, now, pairs, go, filter }: { thumbs: string[]; now: (number | null)[]; pairs: boolean; go: (p: number) => void; filter: string }) {
  const box = useRef<HTMLDivElement>(null); const at = now.find(Boolean) || 1;
  useEffect(() => { const b = box.current, e = b?.querySelector<HTMLElement>(`[data-t="${at}"]`); if (b && e) b.scrollTo({ left: e.offsetLeft - b.clientWidth / 2 + e.clientWidth / 2, behavior: "smooth" }); }, [at]);
  return <div ref={box} className="relative hidden h-full min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] md:flex"><div className="mx-auto flex items-center px-2">{thumbs.map((t, i) => { const p = i + 1, on = now.includes(p); const joined = pairs && p > 1 && p % 2 === 1; return (
    <button key={t} data-t={p} onClick={() => go(p)} title={`Page ${p}`} aria-label={`Page ${p}`} aria-current={on || undefined} className={`h-[38px] shrink-0 overflow-hidden rounded-[1.5px] transition duration-200 ${joined ? "" : "ml-2"} ${on ? "-translate-y-px opacity-100 shadow-[0_0_0_1.5px_#a4501a]" : "opacity-60 shadow-[0_0_0_1px_rgba(0,0,0,.1)] hover:opacity-100"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}<img src={t} alt="" loading="lazy" className="h-full w-auto" style={{ filter }} /></button>); })}</div></div>;
}

type Pic = { src: string; srcSet?: string; small: string };
/** The pictures of one page: a tiny one that is there at once, and a middle and a large one for the screen to choose from. */
const picOf = (x: IssuePages | null | undefined, p: number): Pic | undefined => (x?.pages[p - 1] ? { src: x.pages[p - 1], srcSet: x.mids ? srcSetOf(x, p - 1) : undefined, small: x.thumbs[p - 1] } : undefined);
/** Waits for the first page picture, but never longer than a moment: its small picture is already there. */
function arrivedWith(area: HTMLElement | null) {
  const i = area?.querySelector<HTMLImageElement>("img[data-page]"); if (!i || i.complete) { arrived(); return; }
  const go = () => { clearTimeout(t); arrived(); }; const t = setTimeout(go, 900); i.addEventListener("load", go, { once: true }); return () => clearTimeout(t);
}

/** One page: drawn only when near the screen (scroll mode), sharp on high-density screens, with a text layer for
    selecting and for showing search matches. */
function PageView({ doc, p, size, scale, filter, eager, hl: mark, poster, pic: img }: { pic?: Pic; doc: any; p: number; size: Size; scale: number; filter: string; eager?: boolean; hl: string; poster?: string | null }) {
  const host = useRef<HTMLDivElement>(null); const canvas = useRef<HTMLCanvasElement>(null); const tl = useRef<HTMLDivElement>(null);
  const markRef = useRef(mark); markRef.current = mark; const [near, setNear] = useState(!!eager); const [drawn, setDrawn] = useState(false);
  const w = Math.floor(size.w * scale), h = Math.floor(size.h * scale);
  useEffect(() => { if (eager) { setNear(true); return; } const el = host.current; if (!el) return; const io = new IntersectionObserver(([x]) => setNear(x.isIntersecting), { rootMargin: "120% 0px" }); io.observe(el); return () => io.disconnect(); }, [eager]);
  // the picture of the page is enough unless it is shown larger than it was made
  const sharp = !img || (typeof window !== "undefined" && w * Math.min(2, window.devicePixelRatio || 1) > 1320);
  useEffect(() => { if (img && !sharp) setDrawn(false); }, [img, sharp]);
  useEffect(() => {
    if (!near || !doc) return; let dead = false; let task: any; let tlTask: any;
    (async () => {
      const pg = await doc.getPage(p); if (dead) return; const vs = w / pg.getViewport({ scale: 1 }).width; const v = pg.getViewport({ scale: vs }); const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (sharp) { const c = canvas.current!; c.width = Math.floor(v.width * dpr); c.height = Math.floor(v.height * dpr); c.style.width = `${Math.floor(v.width)}px`; c.style.height = `${Math.floor(v.height)}px`;
      task = pg.render({ canvasContext: c.getContext("2d", { alpha: false }), viewport: v, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined });
      try { await task.promise; } catch { return; } if (dead) return; setDrawn(true); }
      try { const lib = await pdfjs(); const box = tl.current!; box.replaceChildren(); box.style.setProperty("--scale-factor", String(vs)); tlTask = new lib.TextLayer({ textContentSource: pg.streamTextContent(), container: box, viewport: v }); await tlTask.render(); if (markRef.current) markIn(box, markRef.current); } catch {}
    })();
    return () => { dead = true; try { task?.cancel(); } catch {} try { tlTask?.cancel(); } catch {} };
  }, [near, doc, p, scale, sharp]); // eslint-disable-line
  useEffect(() => { if (tl.current) markIn(tl.current, mark); }, [mark]);
  return (
    <div ref={host} id={`pdfp-${p}`} data-p={p} className="relative shrink-0 bg-white shadow-[0_1px_3px_rgba(0,0,0,.18),0_8px_24px_-12px_rgba(0,0,0,.25)]" style={{ width: w, height: h, filter }}>
      {img && near && /* eslint-disable-next-line @next/next/no-img-element */ <img src={img.src} srcSet={img.srcSet} sizes={`${w}px`} alt={`Page ${p}`} data-page decoding="sync" fetchPriority={eager ? "high" : "auto"} draggable={false} className="absolute inset-0 h-full w-full bg-cover" style={{ backgroundImage: `url("${img.small}")` }} />}
      <canvas ref={canvas} className={`relative block ${img && !sharp ? "hidden" : ""} transition-opacity duration-200 ${drawn ? "opacity-100" : "opacity-0"}`} aria-label={`Page ${p}`} />
      <div ref={tl} className="textLayer absolute inset-0" />
      {!drawn && !img && poster && /* eslint-disable-next-line @next/next/no-img-element */ <img src={poster} alt="" className="absolute inset-0 h-full w-full object-fill" />}
      {!drawn && !img && !poster && near && <span className="absolute inset-0 flex items-center justify-center text-[12px] text-zinc-400">{p}</span>}
    </div>);
}
function markIn(box: HTMLElement, q: string) {
  const f = (t: string) => t.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase(); const w = f(q || "");
  box.querySelectorAll("span").forEach((s) => s.classList.toggle("pdf-hit", w.length >= 2 && f(s.textContent || "").includes(w)));
}

/** Small pictures of the pages, drawn as they come into view. */
function Thumbs({ thumbs, doc, n, page, go, C }: { thumbs?: string[]; doc: any; n: number; page: number; go: (p: number) => void; C: { muted: string; line: string } }) {
  const cur = useRef<HTMLButtonElement>(null); useEffect(() => { cur.current?.scrollIntoView({ block: "nearest" }); }, [page]);
  return <div className="grid grid-cols-2 gap-2">{Array.from({ length: n }, (_, i) => i + 1).map((p) => <button key={p} ref={p === page ? cur : undefined} onClick={() => go(p)} className="flex flex-col items-center gap-1 rounded-md p-1 transition hover:bg-black/[0.05]" style={p === page ? { boxShadow: "inset 0 0 0 2px #a4501a" } : undefined}>{thumbs ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={thumbs[p - 1]} alt="" loading="lazy" className="w-[110px] bg-white shadow-sm" /> : <Thumb doc={doc} p={p} />}<span className="text-[11px] tabular-nums" style={{ color: C.muted }}>{p}</span></button>)}</div>;
}
function Thumb({ doc, p }: { doc: any; p: number }) {
  const c = useRef<HTMLCanvasElement>(null); const [on, setOn] = useState(false);
  useEffect(() => { const el = c.current; if (!el) return; const io = new IntersectionObserver(([x]) => x.isIntersecting && setOn(true), { rootMargin: "200px" }); io.observe(el); return () => io.disconnect(); }, []);
  useEffect(() => { if (!on) return; let dead = false; (async () => { const pg = await doc.getPage(p); const v0 = pg.getViewport({ scale: 1 }); const v = pg.getViewport({ scale: 110 / v0.width }); const el = c.current; if (!el || dead) return; el.width = v.width * 1.5; el.height = v.height * 1.5; await pg.render({ canvasContext: el.getContext("2d"), viewport: v, transform: [1.5, 0, 0, 1.5, 0, 0] }).promise.catch(() => {}); })(); return () => { dead = true; }; }, [on, doc, p]);
  return <canvas ref={c} className="w-[110px] bg-white shadow-sm" style={{ aspectRatio: "3 / 4" }} />;
}
