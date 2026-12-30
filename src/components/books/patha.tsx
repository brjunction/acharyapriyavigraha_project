"use client";
/* Pāṭha: the book reader for phones. One main part of the book at a time, with everything under it, read by scrolling
   (or by turning pages, if the reader likes that better). The menus step aside while reading and come back with a tap.
   Contents, search, bookmarks and a small settings sheet. The place, settings and bookmarks stay on this device.
   Computers and tablets have the scrolling reader with the contents beside the text (reader.tsx). */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, List, Search, Bookmark, BookmarkCheck, X, Trash2, Library } from "lucide-react";
import { keepLast, onPhone } from "@/lib/reader-pref";
import { leaveReader } from "@/lib/reader-exit";
import { arrived } from "@/lib/opening";
import { ReadSettings } from "./read-settings";
import { easeGaps, cleanCopy } from "./justify";
import { AllBooks, Contents, markWords } from "./reader";

export type Part = { id: string; title: string; num: string; href: string; size: number };
export type TocRow = { id: string; title: string; num: string; parent: string | null; depth: number; ch: number };
type Book = { slug: string; title: string; cover?: string | null; language?: string | null };
type S = { theme: string; font: string; size: number; leading: number; width: number; justify: boolean; flow: "scroll" | "pages"; v: number };
const DEF: S = { theme: "paper", font: "literata", size: 17, leading: 1.75, width: 680, justify: true, flow: "scroll", v: 3 };
/** Settings from the earlier, much larger panel: colours, font and size stay. */
const load = (): S => { try { const o = JSON.parse(localStorage.getItem("tj_patha") || "{}"); return { ...DEF, theme: o.theme in THEMES ? o.theme : DEF.theme, font: FONTS.some((f) => f.k === o.font) ? o.font : DEF.font, size: Math.min(30, Math.max(14, Number(o.size) || DEF.size)), ...(o.v === 3 ? { leading: o.leading, justify: o.justify, flow: o.flow } : {}) }; } catch { return DEF; } };

const THEMES: Record<string, { label: string; bg: string; ink: string; muted: string; line: string; ui: string }> = {
  day: { label: "Day", bg: "#ffffff", ink: "#1d1a16", muted: "#8a8178", line: "#e6e1da", ui: "#f6f4f1" },
  paper: { label: "Paper", bg: "#f7f1e6", ink: "#2e261d", muted: "#8d7f6c", line: "#e4d9c6", ui: "#efe6d5" },
  sepia: { label: "Sepia", bg: "#eadfc8", ink: "#3a2d1e", muted: "#8b7a60", line: "#d8c9ab", ui: "#e1d4b9" },
  grey: { label: "Grey", bg: "#e7e5e2", ink: "#202020", muted: "#77736d", line: "#d3d0cb", ui: "#dcd9d4" },
  dusk: { label: "Dusk", bg: "#2a2622", ink: "#e6ddcf", muted: "#9b9183", line: "#3e3832", ui: "#34302b" },
  night: { label: "Night", bg: "#000000", ink: "#b8b1a6", muted: "#6f6a62", line: "#1d1c1a", ui: "#141413" },
};
/** Fonts with full diacritics (IAST: ā ī ū ṛ ṣ ṇ ṁ ḥ). g = Google Fonts family; loaded only when chosen. */
const FONTS: { k: string; name: string; css: string; g?: string; note: string }[] = [
  { k: "literata", name: "Literata", css: "'Literata', Georgia, serif", g: "Literata:ital,opsz,wght@0,7..72,300..700;1,7..72,300..700", note: "Made for long reading" },
  { k: "gentium", name: "Gentium Book", css: "'Gentium Book Plus', Georgia, serif", g: "Gentium+Book+Plus:ital,wght@0,400;0,700;1,400;1,700", note: "Classic book face, rich diacritics" },
  { k: "garamond", name: "EB Garamond", css: "'EB Garamond', Georgia, serif", g: "EB+Garamond:ital,wght@0,400..800;1,400..800", note: "Old-style elegance" },
  { k: "crimson", name: "Crimson Pro", css: "'Crimson Pro', Georgia, serif", g: "Crimson+Pro:ital,wght@0,300..800;1,300..800", note: "Warm and bookish" },
  { k: "source", name: "Source Serif", css: "'Source Serif 4', Georgia, serif", g: "Source+Serif+4:ital,opsz,wght@0,8..60,300..700;1,8..60,300..700", note: "Clear on screens" },
  { k: "noto", name: "Noto Serif", css: "'Noto Serif', Georgia, serif", g: "Noto+Serif:ital,wght@0,300..700;1,300..700", note: "Covers every script" },
  { k: "alegreya", name: "Alegreya", css: "'Alegreya', Georgia, serif", g: "Alegreya:ital,wght@0,400..800;1,400..800", note: "Lively, calligraphic" },
  { k: "spectral", name: "Spectral", css: "'Spectral', Georgia, serif", g: "Spectral:ital,wght@0,300;0,400;0,500;0,600;1,400", note: "Light and refined" },
  { k: "merriweather", name: "Merriweather", css: "'Merriweather', Georgia, serif", g: "Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900", note: "Sturdy, very readable" },
  { k: "lora", name: "Lora", css: "'Lora', Georgia, serif", g: "Lora:ital,wght@0,400..700;1,400..700", note: "Soft contemporary serif" },
  { k: "inter", name: "Inter", css: "'Inter', system-ui, sans-serif", g: "Inter:ital,wght@0,300..700;1,300..700", note: "Clean sans-serif" },
  { k: "notosans", name: "Noto Sans", css: "'Noto Sans', system-ui, sans-serif", g: "Noto+Sans:ital,wght@0,300..700;1,300..700", note: "Neutral sans-serif" },
  { k: "atkinson", name: "Atkinson Hyperlegible", css: "'Atkinson Hyperlegible Next', 'Atkinson Hyperlegible', system-ui, sans-serif", g: "Atkinson+Hyperlegible+Next:ital,wght@0,300..700;1,300..700", note: "For low vision" },
  { k: "system", name: "This device", css: "Georgia, 'Times New Roman', serif", note: "No download" },
];
const loaded = new Set<string>();
function loadFont(k: string) {
  const f = FONTS.find((x) => x.k === k); if (!f?.g || loaded.has(k)) return; loaded.add(k);
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${f.g}&display=swap`; document.head.appendChild(l);
}
const readArr = <T,>(k: string): T[] => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch { return []; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
/** A place: the part, the paragraph in it, and how far into that paragraph. */
type Spot = { ch: number; i: number; f: number };
type Mark = Spot & { label: string; text: string; at: number; r?: number };
type Target = { spot: Spot } | { el: Element } | { end: "first" | "last" } | { ratio: number };
const PARAS = "p,li,h2,h3,h4,blockquote,figure,td";
const TOP = 64; // the text begins below the top bar

export function PathaReader({ book, parts, toc, children }: { book: Book; parts: Part[]; toc: TocRow[]; children: React.ReactNode }) {
  const router = useRouter(); const [s, setS] = useState<S>(DEF); const [ready, setReady] = useState(false);
  const [ch, setCh] = useState(0); const [here, setHere] = useState(""); const [r, setR] = useState(0); const [page, setPage] = useState(0); const [pages, setPages] = useState(1);
  const [bars, setBars] = useState(true); const [panel, setPanel] = useState<null | "toc" | "search" | "marks" | "books">(null); const [look, setLook] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]); const [room, setRoom] = useState({ w: 0, h: 0 }); const [drag, setDrag] = useState(0); const [still, setStill] = useState(true);
  const view = useRef<HTMLDivElement>(null); const flow = useRef<HTMLDivElement>(null); const target = useRef<Target | null>(null); const quiet = useRef(0); const sRef = useRef(s); sRef.current = s;
  const T = THEMES[s.theme] || THEMES.paper, F = FONTS.find((f) => f.k === s.font) || FONTS[0]; const paged = s.flow === "pages"; const pad = room.w > 600 ? Math.round((room.w - 560) / 2) : 24;
  const posKey = `tj_patha_at_${book.slug}`, markKey = `tj_patha_marks2_${book.slug}`;
  const sec = () => flow.current?.querySelector<HTMLElement>(`.pr-sec[data-ch="${ch}"]`) || null; const paras = () => Array.from(sec()?.querySelectorAll<HTMLElement>(PARAS) || []);

  /* --- start: settings, bookmarks, and the place: ?c=<section>, or where the reading stopped --- */
  useLayoutEffect(() => {
    const c = new URLSearchParams(location.search).get("c"); const h = decodeURIComponent(location.hash.slice(1)); const row = c && c !== "start" ? toc.find((x) => x.id === c) : null;
    if (!onPhone()) { const p = parts[Math.max(0, row?.ch ?? 0)]; router.replace(p ? p.href + location.hash : `/books/${book.slug}`); return; }
    const v = load(); setS(v); loadFont(v.font); setMarks(readArr<Mark>(markKey));
    let start = 0; const kept = JSON.parse(localStorage.getItem(posKey) || "null") as Spot | null;
    if (row && row.ch >= 0) { start = row.ch; const box = flow.current?.querySelector(`.pr-sec[data-ch="${start}"]`); const el = h ? box?.querySelector(`#${CSS.escape(h)}`) : row.id !== parts[start].id ? box?.querySelector(`[data-node="${CSS.escape(row.id)}"]`) : null; target.current = el ? { el } : { end: "first" }; }
    else if (c !== "start" && kept && parts[kept.ch]) { start = kept.ch; target.current = { spot: kept }; } else target.current = { end: "first" };
    setCh(start); setReady(true);
  }, []); // eslint-disable-line
  useEffect(() => { if (ready) arrived(); }, [ready]);
  useEffect(() => { const el = view.current; if (!el) return; const f = () => setRoom((o) => (o.w === el.clientWidth && Math.abs(o.h - el.clientHeight) < 90 && o.h ? o : { w: el.clientWidth, h: el.clientHeight })); const ro = new ResizeObserver(f); ro.observe(el); f(); return () => ro.disconnect(); }, [ready]);

  /* --- the place at the top of the screen --- */
  const spot = useCallback((): Spot => { const v = view.current; if (!v) return { ch, i: 0, f: 0 }; const b = v.getBoundingClientRect(); const ps = paras();
    for (let i = 0; i < ps.length; i++) { const q = ps[i].getBoundingClientRect(); if (!q.height) continue; if (paged) { const last = Array.from(ps[i].getClientRects()).pop()!; if (last.right > b.left + 4) return { ch, i, f: 0 }; } else if (q.bottom > b.top + TOP + 4) return { ch, i, f: Math.max(0, Math.min(1, (b.top + TOP - q.top) / q.height)) }; }
    return { ch, i: Math.max(0, ps.length - 1), f: 1 }; }, [ch, paged]); // eslint-disable-line
  /* --- lay the part out, and go to the place asked for --- */
  const settle = useCallback(() => {
    const f = flow.current, v = view.current; if (!f || !v || !room.w || !ready) return;
    f.querySelectorAll<HTMLElement>(".pr-sec").forEach((x) => x.classList.toggle("on", Number(x.dataset.ch) === ch));
    const t = target.current; target.current = null; const at = !t ? null : "el" in t ? { el: t.el, f: 0 } : "spot" in t ? { el: paras()[t.spot.i], f: t.spot.f } : null; quiet.current = Date.now() + 400;
    if (paged) {
      v.scrollTop = 0; const left = f.getBoundingClientRect().left; const end = sec()?.querySelector(".pr-end"); let n = 1; if (end) { const last = paras().filter((x) => x.getClientRects().length).pop(); const q = last ? Array.from(last.getClientRects()).pop()! : end.getBoundingClientRect(); n = Math.max(1, Math.floor((q.left - left + 2) / room.w) + 1); }
      setPages(n); if (at?.el) { const q = at.el.getClientRects()[0]; if (q) setPage(Math.max(0, Math.min(n - 1, Math.floor((q.left - left + 2) / room.w)))); } else if (t && "end" in t) setPage(t.end === "first" ? 0 : n - 1); else if (t && "ratio" in t) setPage(Math.min(n - 1, Math.floor(t.ratio * n))); else setPage((p) => Math.min(p, n - 1));
    } else if (at?.el) { const q = at.el.getBoundingClientRect(); v.scrollTop += q.top - v.getBoundingClientRect().top - TOP - ("el" in (t as object) ? 10 : 0) + at.f * q.height; } else if (t && "end" in t) v.scrollTop = t.end === "first" ? 0 : v.scrollHeight; else if (t && "ratio" in t) v.scrollTop = t.ratio * (v.scrollHeight - v.clientHeight);
    see();
  }, [ch, room.w, room.h, paged, ready]); // eslint-disable-line
  useLayoutEffect(() => { setStill(true); settle(); const id = requestAnimationFrame(() => setStill(false)); return () => cancelAnimationFrame(id); }, [settle, s]);
  useEffect(() => { let dead = false; document.fonts?.ready.then(() => { if (dead) return; if (!target.current) target.current = { spot: spot() }; settle(); }); return () => { dead = true; }; }, [settle, s.font]); // eslint-disable-line
  useEffect(() => { const x = sec(); if (!ready || !x) return; return easeGaps(x, s.justify); }, [ready, ch, s, room.w]); // eslint-disable-line

  /* --- follow the reading --- */
  const see = () => { const v = view.current, x = sec(); if (!v || !x) return; const b = v.getBoundingClientRect(); const ratio = paged ? 0 : Math.min(1, v.scrollTop / Math.max(1, v.scrollHeight - v.clientHeight)); if (!paged) setR(ratio);
    let id = parts[ch]?.id || ""; x.querySelectorAll<HTMLElement>("[data-node]").forEach((e) => { const q = e.getClientRects()[0]; if (q && (paged ? q.left < b.right - 4 : q.top <= b.top + TOP + 60)) id = e.dataset.node!; }); setHere(id); };
  useEffect(() => { if (paged) { const t = setTimeout(see, 340); return () => clearTimeout(t); } }, [page, ch, paged, pages]); // eslint-disable-line
  const lastY = useRef(0); const raf = useRef(0);
  const onScroll = () => { if (paged || raf.current) return; raf.current = requestAnimationFrame(() => { raf.current = 0; const v = view.current; if (!v) return; const y = v.scrollTop, d = y - lastY.current; if (Date.now() > quiet.current && Math.abs(d) > 6) setBars(d < 0 || y < 30 || y > v.scrollHeight - v.clientHeight - 30); if (Math.abs(d) > 6) lastY.current = y; see(); }); };
  const part = parts[ch]; const inPart = paged ? (page + 1) / Math.max(1, pages) : r; const all = useMemo(() => parts.reduce((a, p) => a + p.size, 0) || 1, [parts]); const before = useMemo(() => parts.slice(0, ch).reduce((a, p) => a + p.size, 0), [parts, ch]);
  const whole = part ? (before + inPart * part.size) / all : 0; const pct = Math.round(whole * 100); const title = toc.find((x) => x.id === here)?.title || part?.title || "";
  useEffect(() => { if (!ready || !here) return; const t = setTimeout(() => { write(posKey, spot()); keepLast({ href: `/books/${book.slug}/read`, title, node: here, pct, book: book.title, slug: book.slug, cover: book.cover || null, at: Date.now(), index: ch, total: parts.length }); }, 350); return () => clearTimeout(t); }, [ready, r, page, ch, here]); // eslint-disable-line

  /* --- moving --- */
  const goPart = (i: number, t: Target = { end: "first" }) => { setPanel(null); target.current = t; if (i === ch) settle(); else setCh(i); setBars(true); };
  const pick = (t: { id: string }) => { const x = toc.find((y) => y.id === t.id); if (!x || x.ch < 0) return true; const el = x.id === parts[x.ch].id ? null : flow.current?.querySelector(`.pr-sec[data-ch="${x.ch}"] [data-node="${CSS.escape(x.id)}"]`); goPart(x.ch, el ? { el } : { end: "first" }); return true; };
  const next = () => { if (page < pages - 1) setPage(page + 1); else if (ch < parts.length - 1) { target.current = { end: "first" }; setCh(ch + 1); } setBars(false); };
  const prev = () => { if (page > 0) setPage(page - 1); else if (ch > 0) { target.current = { end: "last" }; setCh(ch - 1); } setBars(false); };
  const seek = (x: number) => { let a = 0; for (let i = 0; i < parts.length; i++) { const z = parts[i].size / all; if (x <= a + z || i === parts.length - 1) return goPart(i, { ratio: Math.max(0, Math.min(0.999, (x - a) / z)) }); a += z; } };
  const close = () => leaveReader(router, `/books/${book.slug}`);
  const set = (p: Partial<S>) => { target.current = { spot: spot() }; if (p.font) loadFont(p.font); setS((o) => { const n = { ...o, ...p }; write("tj_patha", n); return n; }); };

  /* --- touch: a tap for the menus; in pages also the sides and a swipe; two fingers for the text size --- */
  const pd = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null); const pinch = useRef<{ d: number; size: number } | null>(null);
  const down = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest("a,button,input,select,summary")) return; pd.current = { x: e.clientX, y: e.clientY, t: Date.now(), moved: false }; };
  const move = (e: React.PointerEvent) => { const p = pd.current; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.hypot(dx, dy) > 9) p.moved = true; if (paged && p.moved && Math.abs(dx) > Math.abs(dy)) setDrag(dx); };
  const up = (e: React.PointerEvent) => { const p = pd.current; pd.current = null; setDrag(0); if (!p) return; const dx = e.clientX - p.x; if (p.moved) { if (paged && Math.abs(dx) > 40) (dx < 0 ? next : prev)(); return; }
    if (window.getSelection()?.toString() || Date.now() - p.t > 500) return; const x = e.clientX / window.innerWidth; if (paged && x < 0.28) prev(); else if (paged && x > 0.72) next(); else setBars((b) => !b); };
  useEffect(() => { const el = view.current; if (!el) return; const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const a = (e: TouchEvent) => { if (e.touches.length === 2) { pinch.current = { d: dist(e.touches), size: sRef.current.size }; pd.current = null; } }; const b = (e: TouchEvent) => { const p = pinch.current; if (!p || e.touches.length !== 2) return; e.preventDefault(); const z = Math.max(14, Math.min(30, Math.round(p.size * (dist(e.touches) / p.d)))); if (z !== sRef.current.size) set({ size: z }); }; const c = (e: TouchEvent) => { if (e.touches.length < 2) pinch.current = null; };
    el.addEventListener("touchstart", a, { passive: true }); el.addEventListener("touchmove", b, { passive: false }); el.addEventListener("touchend", c); return () => { el.removeEventListener("touchstart", a); el.removeEventListener("touchmove", b); el.removeEventListener("touchend", c); }; }); // eslint-disable-line
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.closest("input,select")) return; if (e.key === "Escape") { if (look) setLook(false); else if (panel) setPanel(null); else close(); } else if (paged && e.key === "ArrowRight") next(); else if (paged && e.key === "ArrowLeft") prev(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });

  const marked = marks.find((m) => m.ch === ch && Math.abs((m.r ?? 0) - inPart) < (paged ? 0.5 / Math.max(1, pages) : 0.004));
  const toggleMark = () => { if (marked) { const n = marks.filter((m) => m !== marked); setMarks(n); write(markKey, n); return; } const p = spot(); const n: Mark[] = [...marks.filter((m) => m.ch !== p.ch || m.i !== p.i), { ...p, r: inPart, label: title, text: (paras()[p.i]?.textContent || "").replace(/\u00AD/g, "").trim().slice(0, 140), at: Date.now() }].sort((a, b) => a.ch - b.ch || a.i - b.i); setMarks(n); write(markKey, n); };
  const items = useMemo(() => toc.map((x) => ({ id: x.id, title: x.title, href: "#", num: x.num, depth: x.depth, part: false, parent: x.parent })), [toc]);
  const vars = { "--rd-ink": T.ink, "--rd-muted": T.muted, "--rd-line": T.line, "--rd-align": s.justify ? "justify" : "left", "--rd-para": ".7em", "--pr-h": `${room.h}px` } as React.CSSProperties; const dark = s.theme === "dusk" || s.theme === "night";
  const ib = "flex size-11 shrink-0 items-center justify-center rounded-full active:bg-black/[0.07]"; const H = room.h - TOP - 46;
  return (
    <div className={`pr-root rdr fixed inset-0 z-[90] flex flex-col overflow-hidden ${dark ? "rd-dark" : ""}`} onCopy={cleanCopy} style={{ background: T.bg, color: T.ink, visibility: ready ? "visible" : "hidden", ...vars }}>
      <div className={`absolute inset-x-0 top-0 z-30 flex h-[52px] items-center px-1 transition duration-300 ${bars ? "" : "-translate-y-full opacity-0"}`} style={{ background: T.bg, borderBottom: `1px solid ${T.line}` }}>
        <button onClick={close} className={ib} aria-label="Close the book"><ArrowLeft size={20} /></button>
        <button onClick={() => setPanel("toc")} className={ib} aria-label="Contents"><List size={20} /></button>
        <p className="min-w-0 flex-1 truncate px-1 text-center text-[13px]" style={{ color: T.muted }}>{title}</p>
        <button onClick={() => setPanel("search")} className={ib} aria-label="Search in this book"><Search size={19} /></button>
        <button onClick={() => setLook(true)} className={ib} aria-label="Settings"><span aria-hidden className="text-[17px] font-medium leading-none">Aa</span></button>
      </div>

      <div ref={view} onScroll={onScroll} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { pd.current = null; setDrag(0); }} className={`min-h-0 flex-1 ${paged ? "touch-pan-y overflow-hidden" : "touch-pan-y overflow-y-auto overscroll-contain [scrollbar-width:none]"}`}>
        <div ref={flow} className="pr-flow rd-text" style={{ fontFamily: F.css, fontSize: s.size, lineHeight: s.leading, ...(paged ? { marginTop: TOP, height: H, width: room.w, paddingInline: pad, columnWidth: room.w - 2 * pad, columnGap: 2 * pad, columnFill: "auto", transform: `translate3d(${-page * room.w + drag}px,0,0)`, transition: still || drag ? "none" : "transform .32s cubic-bezier(.22,.8,.24,1)" } : { paddingInline: pad, paddingTop: TOP + 22 }) }}>{children}</div>
        {!paged && ready && <div className="px-6 pb-28 pt-12" style={{ paddingInline: pad }}>{ch < parts.length - 1
          ? <button onClick={() => goPart(ch + 1)} className="flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left" style={{ boxShadow: `inset 0 0 0 1px ${T.line}` }}><span className="min-w-0 flex-1"><span className="block text-[12.5px]" style={{ color: T.muted }}>Next</span><span className="mt-0.5 block text-[15.5px] font-medium leading-snug">{parts[ch + 1].title}</span></span><ArrowRight size={18} style={{ color: "#a4501a" }} /></button>
          : <p className="text-center text-[13px]" style={{ color: T.muted }}>This is the end of the book.</p>}</div>}
      </div>
      {paged && <p className="pointer-events-none absolute inset-x-0 bottom-0 flex h-9 items-center justify-between px-6 text-[11.5px] tabular-nums" style={{ color: T.muted }}><span className="truncate pr-4">{title}</span><span>{page + 1} / {pages}</span></p>}

      {/* the way through the whole book */}
      <div className={`absolute inset-x-0 bottom-0 z-30 flex items-center gap-3 px-5 pb-[max(10px,env(safe-area-inset-bottom))] pt-1.5 transition duration-300 ${bars ? "" : "translate-y-full opacity-0"}`} style={{ background: T.bg, borderTop: `1px solid ${T.line}` }}>
        <input type="range" min={0} max={1000} value={Math.round(whole * 1000)} onChange={(e) => seek(Number(e.target.value) / 1000)} aria-label="Place in the book" className="pr-line h-9 min-w-0 flex-1" style={{ ["--at" as string]: `${whole * 100}%` }} />
        <span className="w-9 text-right text-[12px] tabular-nums" style={{ color: T.muted }}>{pct}%</span>
        <button onClick={toggleMark} className={`${ib} -mr-3`} aria-label={marked ? "Remove bookmark" : "Bookmark this place"}>{marked ? <BookmarkCheck size={19} style={{ color: "#a4501a" }} /> : <Bookmark size={19} />}</button>
      </div>

      {panel && <div className="absolute inset-0 z-50 flex bg-black/30" onClick={(e) => e.target === e.currentTarget && setPanel(null)}>
        <aside className="pr-sheet flex h-full w-[88%] max-w-[400px] flex-col shadow-2xl" style={{ background: T.bg }}>
          <div className="flex items-center px-3 pt-2" style={{ borderBottom: `1px solid ${T.line}` }}>
            {([["toc", "Contents"], ["search", "Search"], ["marks", "Bookmarks"]] as const).map(([k, l]) => <button key={k} onClick={() => setPanel(k)} className="relative px-2.5 pb-3 pt-2 text-[14px] font-medium" style={{ color: panel === k ? T.ink : T.muted }}>{l}{panel === k && <span className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full" style={{ background: "#a4501a" }} />}</button>)}
            <button onClick={() => setPanel(null)} aria-label="Close" className={`${ib} -mr-2 ml-auto`} style={{ color: T.muted }}><X size={18} /></button></div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2">
            {panel === "toc" && <><Contents toc={items} current={here} T={T} pick={pick} /><button onClick={() => setPanel("books")} className="mx-3 mb-8 mt-2 flex items-center gap-2.5 px-3 py-2.5 text-[13.5px]" style={{ color: T.muted }}><Library size={16} />Open another book</button></>}
            {panel === "books" && <AllBooks T={T} current={book.slug} onGo={() => setPanel(null)} />}
            {panel === "search" && <Find flow={flow} parts={parts} T={T} go={(i, el, words) => { goPart(i, { el }); setTimeout(() => markWords(el.parentElement || (el as HTMLElement), words), 80); }} />}
            {panel === "marks" && (marks.length ? <ul className="px-3">{marks.map((m) => <li key={m.at} className="flex items-start gap-1 py-1"><button onClick={() => goPart(m.ch, { spot: m })} className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left"><span className="block text-[14px] font-medium leading-snug">{m.label}</span><span className="mt-0.5 line-clamp-2 block text-[12.5px]" style={{ color: T.muted }}>{m.text}</span></button><button onClick={() => { const n = marks.filter((y) => y !== m); setMarks(n); write(markKey, n); }} aria-label="Remove bookmark" className={ib} style={{ color: T.muted }}><Trash2 size={15} /></button></li>)}</ul> : <p className="px-8 py-10 text-center text-[13.5px]" style={{ color: T.muted }}>No bookmarks yet. The bookmark at the bottom keeps the place you are reading.</p>)}
          </div>
        </aside></div>}

      {look && <div className="absolute inset-0 z-50 flex items-end" onClick={(e) => e.target === e.currentTarget && setLook(false)}>
        <div className="pr-up max-h-[80dvh] w-full overflow-y-auto overscroll-contain rounded-t-2xl pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_60px_-12px_rgba(40,20,0,.35)]" style={{ background: T.bg }} role="dialog" aria-label="Settings">
          <div className="flex items-center justify-between pl-4 pr-1.5 pt-1.5"><p className="text-[14px] font-semibold">Settings</p><button onClick={() => setLook(false)} aria-label="Close" className={ib} style={{ color: T.muted }}><X size={18} /></button></div>
          <ReadSettings s={s} set={set} T={T} themes={THEMES} main={["day", "paper", "sepia", "dusk", "night"]} fonts={FONTS.map((f) => [f.k, f.name, f.css])} phone flow={s.flow} onFlow={(f) => set({ flow: f })} reset={() => set({ ...DEF, flow: s.flow })} /></div></div>}
    </div>);
}

function Find({ flow, parts, T, go }: { flow: React.RefObject<HTMLDivElement | null>; parts: Part[]; T: (typeof THEMES)[string]; go: (i: number, el: Element, words: string) => void }) {
  const [q, setQ] = useState(""); const inp = useRef<HTMLInputElement>(null); useEffect(() => { inp.current?.focus(); }, []);
  const fold = (t: string) => t.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase();
  const hits = useMemo(() => {
    const w = fold(q.trim()); if (w.length < 2 || !flow.current) return [];
    const out: { ch: number; el: Element; before: string; match: string; after: string }[] = [];
    flow.current.querySelectorAll<HTMLElement>(".pr-sec").forEach((sec) => { const i = Number(sec.dataset.ch); sec.querySelectorAll("p,li,h2,h3,h4,blockquote,td,figcaption").forEach((el) => {
      if (out.length >= 200) return; const t = (el.textContent || "").replace(/\u00AD/g, ""); const f = fold(t); const k = f.indexOf(w); if (k < 0) return;
      out.push({ ch: i, el, before: t.slice(Math.max(0, k - 50), k), match: t.slice(k, k + w.length), after: t.slice(k + w.length, k + w.length + 70) }); }); });
    return out;
  }, [q, flow]);
  return (
    <div className="p-3">
      <label className="flex h-10 items-center gap-2 rounded-lg px-3" style={{ background: T.ui }}><Search size={15} style={{ color: T.muted }} /><input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this book" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" /></label>
      {q.trim().length >= 2 && <p className="px-1 pb-1 pt-3 text-[12px]" style={{ color: T.muted }}>{hits.length >= 200 ? "200+ places" : `${hits.length} ${hits.length === 1 ? "place" : "places"}`}</p>}
      <ul>{hits.map((h, k) => <li key={k}><button onClick={() => go(h.ch, h.el, q)} className="w-full rounded-lg px-2 py-2 text-left text-[13.5px] leading-snug transition" style={{}}>
        <span className="block text-[11.5px]" style={{ color: T.muted }}>{parts[h.ch]?.title}</span>…{h.before}<mark style={{ background: "#e9b46c66", color: "inherit", borderRadius: 2 }}>{h.match}</mark>{h.after}…</button></li>)}</ul>
    </div>);
}

