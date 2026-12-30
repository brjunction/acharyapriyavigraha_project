"use client";
import { Pager, usePages } from "@/components/ui/pager";
/* One library for audio lectures, kīrtanas and videos: filters on the left (each can open into its parts), dense rows on the right. */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Timer, ArrowUp, ArrowDown, Search, X, ChevronDown, ChevronRight, SlidersHorizontal, FileText, PlayCircle, ArrowDownUp, Rows3, BookOpen, CalendarDays, MapPin, Tag, Mic, TableProperties } from "lucide-react";
import type { Lecture } from "@/lib/data";
import { PlayButton } from "@/components/lecture";
import { TextSizeControl, TextScaler } from "@/components/text-scale";

export type MediaItem = Lecture & { thumb?: string; singer?: string; author?: string; song?: string; video?: boolean };
export type Mode = "audio" | "kirtan" | "video";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BOOK: Record<string, string> = { SB: "Śrīmad-Bhāgavatam", BG: "Bhagavad-gītā", CC: "Caitanya-caritāmṛta", BS: "Brahma-saṁhitā", NOI: "Nectar of Instruction", ISO: "Śrī Īśopaniṣad" };
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** A filter is a tree: each item gives its path (e.g. India › Bhubaneswar). Choosing a branch keeps everything under it. */
type Facet = { k: string; title: string; open?: boolean; get: (l: MediaItem) => string[] | null; label?: (path: string[]) => string; order?: (a: string, b: string, depth: number) => number };
const num = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
function scripturePath(s?: string): string[] | null {
  if (!s) return null; const [b, a, c] = s.split(" ");
  if (b === "CC") { const [ch] = (c || "").split("."); return ["CC", a || "—", ...(ch ? [ch] : [])]; }
  if (!BOOK[b]) return ["Other"];
  const [x, y] = (a || "").split("."); return b === "SB" ? ["SB", ...(x ? [x] : []), ...(y ? [y] : [])] : [b, ...(x ? [x] : [])];
}
const scrLabel = (p: string[]) => { const [b] = p; if (p.length === 1) return BOOK[b] || "Other scriptures"; if (b === "CC") return p.length === 2 ? `${p[1]}-līlā` : `Chapter ${p[2]}`; if (b === "SB") return p.length === 2 ? `Canto ${p[1]}` : `Chapter ${p[2]}`; return `Chapter ${p[1]}`; };
const LILA = ["Ādi", "Adi", "Madhya", "Antya"];
/** Length of a recording, in four plain groups. */
const LENGTHS = ["Under 30 minutes", "30 minutes to 1 hour", "1 to 2 hours", "Over 2 hours"];
const lengthOf = (sec: number): string[] | null => (!sec ? null : [sec < 1800 ? LENGTHS[0] : sec < 3600 ? LENGTHS[1] : sec < 7200 ? LENGTHS[2] : LENGTHS[3]]);

function facetsFor(mode: Mode, items: MediaItem[]): Facet[] {
  const f: Facet[] = [
    { k: "year", title: "Year", open: true, get: (l) => (l.date ? [l.date.slice(0, 4), ...(l.date.length >= 7 ? [l.date.slice(5, 7)] : [])] : ["Undated"]), label: (p) => (p.length === 2 ? MONTHS[Number(p[1]) - 1] : p[0]), order: (a, b, d) => (d === 0 ? (a === "Undated" ? 1 : b === "Undated" ? -1 : b.localeCompare(a)) : a.localeCompare(b)) },
    { k: "place", title: "Place", open: true, get: (l) => (l.place || l.country ? [l.country || "Unknown country", ...(l.place ? [l.place] : [])] : null), order: (a, b, d) => (d === 0 ? (a === "India" ? -1 : b === "India" ? 1 : a.localeCompare(b)) : a.localeCompare(b)) },
    { k: "type", title: mode === "kirtan" ? "Kind of song" : "Type", open: true, get: (l) => (l.type ? [l.type] : null) },
    ...(mode !== "kirtan" ? [{ k: "scripture", title: "Scripture", open: true, get: (l: MediaItem) => scripturePath(l.scripture), label: scrLabel, order: (a: string, b: string, d: number) => (d === 0 ? Object.keys(BOOK).concat("Other").indexOf(a) - Object.keys(BOOK).concat("Other").indexOf(b) : d === 1 && LILA.includes(a) ? LILA.indexOf(a) - LILA.indexOf(b) : num(a, b)) }] : []),
    ...(mode === "kirtan" ? [{ k: "song", title: "Song", get: (l: MediaItem) => (l.song ? [l.song] : null) }, { k: "author", title: "Written by", get: (l: MediaItem) => (l.author ? [l.author] : null) }, { k: "singer", title: "Sung by", get: (l: MediaItem) => (l.singer ? [l.singer] : null) }] : []),
    { k: "series", title: mode === "video" ? "Channel / series" : "Series", get: (l) => (l.series ? [l.series] : null) },
    { k: "topic", title: "Topic", get: (l) => (l.topics?.length ? l.topics.map((t) => t) : null) },
    { k: "language", title: "Language", get: (l) => (l.languages?.length ? [l.languages[0]] : null) },
    { k: "length", title: "Length", open: true, get: (l) => lengthOf(l.duration), order: (a, b) => LENGTHS.indexOf(a) - LENGTHS.indexOf(b) },
  ];
  return f.filter((x) => items.some((l) => x.get(l)));
}
/** Topics are many values per item; every other facet is one path. */
const paths = (fc: Facet, l: MediaItem): string[][] => { const v = fc.get(l); if (!v) return []; return fc.k === "topic" ? v.map((t) => [t]) : [v]; };
const under = (p: string[], sel: string[]) => sel.every((s, i) => p[i] === s);

const SORTS = [["new", "Newest first"], ["old", "Oldest first"], ["title", "Title A–Z"], ["long", "Longest first"], ["short", "Shortest first"]] as const;
const GROUPS = [["none", "No grouping"], ["year", "By year"], ["place", "By place"], ["scripture", "By scripture"]] as const;
const dur = (s: number) => (!s ? "" : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
const date = (d: string) => { if (!d) return "Undated"; const [y, m, dd] = d.split("-").map(Number); return dd ? `${dd} ${MONTHS[m - 1].slice(0, 3)} ${y}` : m ? `${MONTHS[m - 1].slice(0, 3)} ${y}` : String(y); };

function AdvancedLibrary({ items, mode }: { items: MediaItem[]; mode: Mode }) {
  const facets = useMemo(() => facetsFor(mode, items), [mode, items]);
  const [sel, setSel] = useState<Record<string, string[]>>({}); const [q, setQ] = useState(""); const [text, setText] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>("new"); const [group, setGroup] = useState<(typeof GROUPS)[number][0]>("none"); const [drawer, setDrawer] = useState(false);
  // Filters live in the address, so any view can be shared or bookmarked.
  useEffect(() => { const u = new URLSearchParams(location.search); const o: Record<string, string[]> = {}; facets.forEach((f) => { const v = u.get(f.k); if (v) o[f.k] = v.split("/"); }); if (u.get("q")) setQ(u.get("q")!); if (u.get("text")) setText(true); setSel(o); }, []); // eslint-disable-line
  useEffect(() => { const u = new URLSearchParams(); Object.entries(sel).forEach(([k, v]) => v.length && u.set(k, v.join("/"))); if (q) u.set("q", q); if (text) u.set("text", "1"); const pg = new URLSearchParams(location.search).get("page"); if (pg) u.set("page", pg); history.replaceState(null, "", `${location.pathname}${u.size ? `?${u}` : ""}`); }, [sel, q, text]);

  const pass = (l: MediaItem, skip?: string) => (!q || fold(`${l.title} ${l.place} ${l.country} ${l.scripture ?? ""} ${l.topics.join(" ")} ${l.date} ${l.series ?? ""} ${l.type} ${l.singer ?? ""} ${l.song ?? ""}`).includes(fold(q)))
    && (!text || l.transcribed) && facets.every((f) => f.k === skip || !sel[f.k]?.length || paths(f, l).some((p) => under(p, sel[f.k])));
  const list = useMemo(() => items.filter((l) => pass(l)).sort((a, b) => sort === "new" ? b.date.localeCompare(a.date) || num(a.title, b.title) : sort === "old" ? (a.date || "9").localeCompare(b.date || "9") || num(a.title, b.title) : sort === "title" ? num(a.title, b.title) : sort === "short" ? (a.duration || 1e9) - (b.duration || 1e9) : b.duration - a.duration), [items, sel, q, text, sort]); // eslint-disable-line
  const active = facets.filter((f) => sel[f.k]?.length);
  const transcribed = items.filter((l) => l.transcribed).length;
  const noun = mode === "video" ? "videos" : mode === "kirtan" ? "recordings" : "lectures";

  const PER = mode === "video" ? 24 : 50; const AP = usePages(list, PER, [sel, q, text, sort, group]);
  const groups = useMemo(() => {
    if (group === "none") return [["", list]] as [string, MediaItem[]][];
    const key = (l: MediaItem) => group === "year" ? (l.date ? l.date.slice(0, 4) : "Undated") : group === "place" ? [l.place, l.country].filter(Boolean).join(", ") || "Place not known" : (() => { const p = scripturePath(l.scripture); return p ? `${BOOK[p[0]] || "Other scriptures"}${p[1] && p[0] !== "BG" ? ` · ${scrLabel(p.slice(0, 2))}` : ""}` : "No verse"; })();
    const m = new Map<string, MediaItem[]>(); list.forEach((l) => m.set(key(l), [...(m.get(key(l)) || []), l]));
    return [...m.entries()];
  }, [list, group]);

  const clearAll = () => { setSel({}); setText(false); setQ(""); };
  const chip = (f: Facet) => sel[f.k].map((_, i) => (f.label || ((p: string[]) => p[p.length - 1]))(sel[f.k].slice(0, i + 1))).join(" › ");

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-5 sm:px-6">
      {/* Toolbar: search, then one drop-down per filter — no sidebar */}
      <div className="flex flex-wrap items-center gap-2 max-sm:[&>div.filters]:w-full">
        <label className="relative w-full sm:w-72"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${noun}…`} className="h-9 w-full rounded-md border border-line-strong bg-white pl-9 pr-8 text-[13px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none focus:border-ink/40 focus:ring-[3px] focus:ring-ink/10" />{q && <button onClick={() => setQ("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3"><X size={14} /></button>}</label>
        <div className="filters -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {facets.map((f) => <FilterButton key={f.k} f={f} label={sel[f.k]?.length ? chip(f) : ""} items={items.filter((l) => pass(l, f.k))} value={sel[f.k] || []} onChange={(v) => setSel((s) => ({ ...s, [f.k]: v }))} />)}
          {mode !== "kirtan" && transcribed > 0 && <button role="switch" aria-checked={text} onClick={() => setText(!text)} className={`flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border px-3 text-[13px] transition ${text ? "border-saffron/60 bg-saffron-soft text-ink" : "border-dashed border-line-strong text-ink-2 hover:bg-band"}`}>
            <span className={`relative h-4 w-7 shrink-0 rounded-full transition ${text ? "bg-saffron" : "bg-line-strong"}`}><span className={`absolute top-0.5 size-3 rounded-full bg-white shadow transition-all ${text ? "left-[14px]" : "left-0.5"}`} /></span>With transcription</button>}
          {(active.length > 0 || text || q) && <button onClick={clearAll} className="flex h-9 shrink-0 items-center gap-1 px-2 text-[13px] text-ink-3 hover:text-ink">Reset<X size={13} /></button>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pb-1">
        <p className="whitespace-nowrap text-[13px] text-ink-3"><b className="font-medium text-ink">{list.length.toLocaleString()}</b> {noun}</p>
        <span className="flex max-w-full items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">{mode === "audio" && <Link href="/teachings/audio/chart" title="Every recording on one page, year by year" className="flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-[12.5px] text-ink-2 hover:border-line-strong hover:text-ink" aria-label="Systematic chart"><TableProperties size={14} /><span className="max-sm:hidden">Systematic chart</span></Link>}<Pick icon={Rows3} value={group} onChange={(v) => setGroup(v as any)} options={GROUPS.filter(([g]) => g !== "scripture" || mode !== "kirtan")} /><Pick icon={ArrowDownUp} value={sort} onChange={(v) => setSort(v as any)} options={SORTS} /></span>
      </div>
      <div ref={AP.top} />
      {mode !== "video" && list.length > 0 && <div className="hidden grid-cols-[32px_minmax(0,1fr)_110px_150px_110px_64px] gap-x-3 border-b border-line py-2 text-[12px] font-medium text-ink-3 md:grid"><span /><SortHead on={sort === "title"} onClick={() => setSort("title")}>Title</SortHead><SortHead on={sort === "new" || sort === "old"} dir={sort === "old" ? "up" : "down"} onClick={() => setSort(sort === "new" ? "old" : "new")}>Date</SortHead><span>Place</span><span>Verse</span><SortHead right on={sort === "long" || sort === "short"} dir={sort === "short" ? "up" : "down"} onClick={() => setSort(sort === "long" ? "short" : "long")}>Length</SortHead></div>}
      {!list.length ? <p className="py-20 text-center text-[13.5px] text-ink-3">Nothing matches. Remove a filter to see more.</p> : (() => { const a = (AP.page - 1) * PER, b = AP.page * PER; let pos = 0; return groups.map(([g, xs]) => { const show = xs.slice(Math.max(0, a - pos), Math.max(0, b - pos)); pos += xs.length; if (!show.length) return null; return (
        <div key={g || "all"}>
          {g && <div className="sticky top-[52px] z-10 flex items-baseline gap-2 border-b border-line bg-white/95 pb-2 pt-5 backdrop-blur sm:top-[58px]"><h2 className="text-[14px] font-semibold text-ink">{g}</h2><span className="text-[12px] text-ink-3">{xs.length}</span></div>}
          {mode === "video" ? <div className="grid gap-x-4 gap-y-6 py-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{show.map((l) => <VideoCard key={l.slug} l={l} />)}</div>
            : <div className="divide-y divide-line">{show.map((l) => <Row key={l.slug} l={l} mode={mode} />)}</div>}
        </div>); }); })()}
      <Pager {...AP} total={list.length} per={PER} label={mode === "video" ? "videos" : "recordings"} />
    </div>
  );
}

/** A filter as a drop-down button (shadcn style): the options open as a list with counts; each can open into its parts. */
function FilterButton({ f, label, items, value, onChange }: { f: Facet; label: string; items: MediaItem[]; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); document.addEventListener("mousedown", h); document.addEventListener("keydown", k); return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); }; }, [open]);
  return (
    <div ref={ref} className="relative shrink-0">
      <button onClick={() => setOpen(!open)} className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border px-3 text-[13px] transition ${label ? "border-line-strong bg-white text-ink" : "border-dashed border-line-strong text-ink-2 hover:bg-band"}`}>
        {f.title}{label && <><span className="mx-0.5 h-4 w-px bg-line-strong" /><span className="max-w-[160px] truncate rounded bg-band px-1.5 text-[12px] font-medium">{label}</span></>}<ChevronDown size={13} className="text-ink-3" />
      </button>
      {open && <div className="absolute left-0 top-[calc(100%+6px)] z-30 w-[280px] rounded-lg border border-line bg-white p-1.5 shadow-[0_10px_38px_-10px_rgba(0,0,0,0.25)]">
        <FacetBox f={f} items={items} value={value} onChange={(v) => onChange(v)} />
        {value.length > 0 && <button onClick={() => { onChange([]); setOpen(false); }} className="mt-1 w-full rounded-md border-t border-line px-2 py-1.5 text-center text-[12.5px] text-ink-2 hover:bg-band">Clear {f.title.toLowerCase()}</button>}
      </div>}
    </div>
  );
}

function Pick({ icon: I, value, onChange, options }: { icon: typeof Rows3; value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[] }) {
  return <label className="relative flex items-center"><I size={13} className="pointer-events-none absolute left-2.5 text-ink-3" /><select value={value} onChange={(e) => onChange(e.target.value)} className="h-8 appearance-none rounded-lg border border-line bg-white pl-7 pr-7 text-[12.5px] text-ink-2 outline-none hover:border-line-strong">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><ChevronDown size={13} className="pointer-events-none absolute right-2 text-ink-3" /></label>;
}

/** One filter: a header that opens and closes, then its options as a tree with counts. */
function FacetBox({ f, items, value, onChange }: { f: Facet; items: MediaItem[]; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(true); const [find, setFind] = useState("");
  const counts = useMemo(() => { const m = new Map<string, number>(); items.forEach((l) => { const seen = new Set<string>(); paths(f, l).forEach((p) => p.forEach((_, i) => { const k = p.slice(0, i + 1).join("\u0001"); if (!seen.has(k)) { seen.add(k); m.set(k, (m.get(k) || 0) + 1); } })); }); return m; }, [items, f]);
  const kids = (prefix: string[]) => { const d = prefix.length; const out = new Set<string>(); counts.forEach((_, k) => { const p = k.split("\u0001"); if (p.length === d + 1 && under(p, prefix)) out.add(p[d]); }); return [...out].sort((a, b) => (f.order ? f.order(a, b, d) : a.localeCompare(b))); };
  const label = (p: string[]) => (f.label ? f.label(p) : p[p.length - 1]);
  const top = kids([]);
  const node = (p: string[], depth: number): React.ReactNode => { const on = value.length >= p.length && under(value, p); const exact = value.join("/") === p.join("/"); const n = counts.get(p.join("\u0001")) || 0; const sub = on ? kids(p) : [];
    return (
      <div key={p.join("/")}>
        <button onClick={() => onChange(exact ? p.slice(0, -1) : p)} className={`flex w-full items-center gap-1.5 rounded-md py-1 pr-2 text-left text-[13px] transition ${exact ? "bg-band font-medium text-ink" : on ? "font-medium text-ink" : "text-ink-2 hover:bg-band"}`} style={{ paddingLeft: 8 + depth * 14 }}>
          {f.k !== "topic" && depth < 2 && (counts.size > top.length || depth > 0) ? <ChevronRight size={12} className={`shrink-0 text-ink-3 transition ${on ? "rotate-90" : ""}`} /> : <span className="w-3 shrink-0" />}
          <span className="min-w-0 flex-1 truncate">{label(p)}</span><span className="text-[11px] tabular-nums text-ink-3">{n}</span></button>
        {sub.length > 0 && sub.map((c) => node([...p, c], depth + 1))}
      </div>); };
  void open; void setOpen;
  return (
    <div>
      {top.length > 8 && <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={`Find ${f.title.toLowerCase()}…`} className="mb-1 h-8 w-full rounded-md border-b border-line px-2 text-[12.5px] outline-none" />}
      <div className="max-h-[320px] overflow-y-auto [scrollbar-width:thin]">{(find ? top.filter((t) => fold(label([t])).includes(fold(find))) : top).map((t) => node([t], 0))}</div>
    </div>
  );
}

/** A column heading that sorts the list; tapping again turns the order round. */
function SortHead({ on, dir = "down", right, onClick, children }: { on: boolean; dir?: "up" | "down"; right?: boolean; onClick: () => void; children: React.ReactNode }) {
  const I = dir === "up" ? ArrowUp : ArrowDown;
  return <button type="button" onClick={onClick} aria-pressed={on} title={`Sort by ${String(children).toLowerCase()}`} className={`group flex items-center gap-1 text-left transition hover:text-ink ${right ? "justify-end" : ""} ${on ? "text-ink" : ""}`}>{children}<I size={12} className={on ? "opacity-100" : "opacity-0 group-hover:opacity-50"} /></button>;
}

function Row({ l, mode }: { l: MediaItem; mode: Mode }) {
  const where = [l.place, l.country && l.country !== "India" ? l.country : ""].filter(Boolean).join(", ");
  return (
    <div className="group grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-x-3 py-2.5 md:grid-cols-[32px_minmax(0,1fr)_110px_150px_110px_64px]">
      <PlayButton l={l} size={30} />
      <div className="min-w-0">
        <Link href={l.href || `/teachings/audio/${l.slug}`} className="line-clamp-2 text-[14px] leading-snug text-ink hover:underline md:line-clamp-1">{l.title}</Link>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-ink-3"><span>{mode === "kirtan" ? [l.singer, l.author && `by ${l.author}`].filter(Boolean).join(" · ") || l.type : l.type}</span>{l.transcribed && <span title="Transcription available to read" aria-label="Transcription available" className="inline-flex shrink-0 items-center text-ink-3"><FileText size={13} strokeWidth={1.8} /></span>}<span className="md:hidden">· {date(l.date)}{where ? ` · ${where}` : ""}</span></p>
      </div>
      <span className="hidden text-[12.5px] tabular-nums text-ink-2 md:block">{date(l.date)}</span>
      <span className="hidden truncate text-[12.5px] text-ink-2 md:block">{where || "—"}</span>
      <span className="hidden truncate text-[12.5px] text-ink-2 md:block">{l.scripture || "—"}</span>
      <span className="text-right text-[12.5px] tabular-nums text-ink-3">{dur(l.duration)}</span>
    </div>
  );
}
function VideoCard({ l }: { l: MediaItem }) {
  return (
    <Link href={l.href || "#"} className="group block">
      <div className="relative overflow-hidden rounded-lg bg-band">{l.thumb ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={l.thumb} alt="" loading="lazy" className="aspect-video w-full object-cover transition group-hover:opacity-90" /> : <div className="flex aspect-video items-center justify-center text-ink-3"><PlayCircle size={28} /></div>}
        {l.duration > 0 && <span className="absolute bottom-1.5 right-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[11px] tabular-nums text-white">{dur(l.duration)}</span>}</div>
      <h3 className="mt-2 line-clamp-2 text-[13.5px] font-medium leading-snug text-ink group-hover:text-saffron">{l.title}</h3>
      <p className="mt-0.5 truncate text-[12px] text-ink-3">{[date(l.date), l.place, l.scripture].filter(Boolean).join(" · ")}</p>
    </Link>
  );
}

/* ---------- Basic search: big, plain and few taps, for elderly listeners. The default for audio. ---------- */
type View = "basic" | "advanced";
/** What the address can ask for that the Basic search shows itself; anything finer needs the Advanced one. */
const plain = (u: URLSearchParams) => [...u].every(([k, v]) => k === "q" || k === "page" || (k === "year" && /^\d{4}$/.test(v)));

/** Audio lectures: always open in Basic; Advanced is one tap away and is not remembered. Only a link that carries finer filters opens Advanced, with its results. With the site's text-size control. Other media use the advanced library. */
export function MediaLibrary({ items, mode }: { items: MediaItem[]; mode: Mode }) {
  const [view, setViewS] = useState<View>("basic");
  useEffect(() => { if (!plain(new URLSearchParams(location.search))) setViewS("advanced"); }, []);
  const setView = (v: View) => { setViewS(v); if (v === "basic") history.replaceState(null, "", location.pathname); };
  if (mode !== "audio") return <AdvancedLibrary items={items} mode={mode} />;
  return (
    <>
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-2 px-4 pt-5 sm:px-6">
        <div role="radiogroup" aria-label="Search style" className="flex rounded-full border border-line bg-band/60 p-0.5">
          {(["basic", "advanced"] as View[]).map((v) => <button key={v} role="radio" aria-checked={view === v} onClick={() => setView(v)} className={`rounded-full px-3 py-1.5 text-[12.5px] font-medium transition sm:px-3.5 sm:text-[13px] ${view === v ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]" : "text-ink-3 hover:text-ink"}`}>{v === "basic" ? "Basic" : "Advanced"}<span className="max-sm:hidden"> search</span></button>)}
        </div>
        <TextSizeControl big />
      </div>
      <div id="audio-lib">{view === "basic" ? <BasicAudio items={items} /> : <AdvancedLibrary items={items} mode={mode} />}</div>
      <TextScaler selector="#audio-lib" />
    </>
  );
}

type BKey = "book" | "year" | "place" | "topic" | "type" | "length";
const BASIC: { k: BKey; title: string; icon: typeof BookOpen; get: (l: MediaItem) => string[] }[] = [
  { k: "book", title: "Book", icon: BookOpen, get: (l) => { const p = scripturePath(l.scripture); return p ? [BOOK[p[0]] || "Other scriptures"] : []; } },
  { k: "year", title: "Year", icon: CalendarDays, get: (l) => (l.date ? [l.date.slice(0, 4)] : []) },
  { k: "place", title: "Place", icon: MapPin, get: (l) => (l.place ? [l.place] : l.country ? [l.country] : []) },
  { k: "topic", title: "Topic", icon: Tag, get: (l) => l.topics || [] },
  { k: "type", title: "Kind", icon: Mic, get: (l) => (l.type ? [l.type] : []) },
  { k: "length", title: "Length", icon: Timer, get: (l) => lengthOf(l.duration) || [] },
];

function BasicAudio({ items }: { items: MediaItem[] }) {
  const [q, setQ] = useState(""); const [typed, setTyped] = useState("");
  const [pick, setPick] = useState<Partial<Record<BKey, string>>>({});
  const [open, setOpen] = useState<BKey | null>(null);
  useEffect(() => { const u = new URLSearchParams(location.search); const w = u.get("q"), y = u.get("year"); if (w) { setQ(w); setTyped(w); } if (y) setPick({ year: y }); }, []);
  const match = (l: MediaItem, skip?: BKey) => (!q || fold(`${l.title} ${l.place} ${l.country} ${l.scripture ?? ""} ${l.topics.join(" ")} ${l.date} ${l.series ?? ""} ${l.type}`).includes(fold(q)))
    && BASIC.every((b) => b.k === skip || !pick[b.k] || b.get(l).includes(pick[b.k]!));
  const list = useMemo(() => items.filter((l) => match(l)).sort((a, b) => b.date.localeCompare(a.date) || num(a.title, b.title)), [items, q, pick]); // eslint-disable-line
  const BP = usePages(list, 30, [q, pick]);
  const choices = useMemo(() => {
    if (!open) return [];
    const b = BASIC.find((x) => x.k === open)!; const m = new Map<string, number>();
    items.filter((l) => match(l, open)).forEach((l) => b.get(l).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
    const e = [...m.entries()];
    return open === "length" ? e.sort((a, c) => LENGTHS.indexOf(a[0]) - LENGTHS.indexOf(c[0])) : open === "year" ? e.sort((a, c) => c[0].localeCompare(a[0])) : open === "book" ? e.sort((a, c) => c[1] - a[1]) : e.sort((a, c) => c[1] - a[1] || a[0].localeCompare(c[0]));
  }, [open, items, q, pick]); // eslint-disable-line
  const any = q || Object.values(pick).some(Boolean);
  const results = useRef<HTMLDivElement>(null);
  const choose = (k: BKey, v: string) => { setPick((p) => ({ ...p, [k]: v })); setOpen(null); setTimeout(() => results.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-4 sm:px-6">
      <form onSubmit={(e) => { e.preventDefault(); setQ(typed.trim()); setOpen(null); }} className="flex items-center gap-2 rounded-full border border-line-strong bg-white p-1 pl-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:border-saffron">
        <Search size={17} className="shrink-0 text-ink-3" />
        <input value={typed} onChange={(e) => { setTyped(e.target.value); if (!e.target.value) setQ(""); }} placeholder="Search lectures — type a word" aria-label="Search lectures" className="h-10 min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3" />
        {typed && <button type="button" onClick={() => { setTyped(""); setQ(""); }} aria-label="Clear" className="p-2 text-ink-3"><X size={16} /></button>}
        <button aria-label="Search" title="Search" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-saffron text-white hover:brightness-110"><Search size={18} /></button>
      </form>

      <p className="mb-2.5 mt-5 text-center text-[13px] font-medium text-ink-3 sm:text-left">Or find lectures by</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
        {BASIC.map((b) => { const I = b.icon; const on = open === b.k; const v = pick[b.k]; return (
          <button key={b.k} onClick={() => setOpen(on ? null : b.k)} aria-expanded={on}
            className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-2 py-2.5 text-center transition sm:flex-row sm:gap-3 sm:rounded-2xl sm:px-3.5 sm:py-3 sm:text-left ${on ? "bg-ink text-white" : v ? "bg-saffron-soft text-ink ring-2 ring-saffron" : "bg-band text-ink hover:bg-saffron-soft"}`}>
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full sm:size-10 ${on ? "bg-white/15" : "bg-white text-saffron"}`}><I size={16} className="sm:hidden" /><I size={19} className="max-sm:hidden" /></span>
            <span className="w-full min-w-0"><span className="block text-[12.5px] font-semibold sm:text-[14px]">{b.title}</span>{v && <span className="block truncate text-[11px] opacity-80 sm:text-[12px]">{v}</span>}</span>
          </button>); })}
      </div>

      {open && (
        <div className="mt-3 rounded-2xl border border-line bg-white p-3 sm:p-4">
          <div className="mb-3 flex items-center justify-between"><p className="text-[14.5px] font-semibold text-ink">Choose a {BASIC.find((b) => b.k === open)!.title.toLowerCase()}</p><button onClick={() => setOpen(null)} className="flex items-center gap-1 rounded-full px-3 py-1 text-[13px] text-ink-2 hover:bg-band"><X size={15} />Close</button></div>
          <div className={`grid max-h-[420px] gap-2 overflow-y-auto ${open === "year" ? "grid-cols-3 sm:grid-cols-6 lg:grid-cols-8" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
            {choices.map(([v, n]) => (
              <button key={v} onClick={() => choose(open, v)} className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13.5px] transition hover:bg-saffron-soft ${pick[open] === v ? "bg-saffron-soft font-semibold" : "bg-band/60"}`}>
                <span className="min-w-0 truncate text-ink">{v}</span><span className="shrink-0 text-[12px] tabular-nums text-ink-3">{n}</span>
              </button>))}
          </div>
        </div>)}

      <div ref={results} className="scroll-mt-24">
        <div className="mb-1 mt-6 flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-[15px] font-semibold text-ink">{any ? `${list.length.toLocaleString()} lectures found` : "Newest lectures"}</h2>
          {q && <button onClick={() => { setQ(""); setTyped(""); }} className="flex items-center gap-1.5 rounded-full bg-band px-3 py-1.5 text-[13px] text-ink">“{q}”<X size={14} /></button>}
          {BASIC.filter((b) => pick[b.k]).map((b) => <button key={b.k} onClick={() => setPick((p) => ({ ...p, [b.k]: undefined }))} className="flex items-center gap-1.5 rounded-full bg-band px-3 py-1.5 text-[13px] text-ink">{pick[b.k]}<X size={14} /></button>)}
          {any && <button onClick={() => { setPick({}); setQ(""); setTyped(""); }} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-saffron hover:bg-saffron-soft">Start again</button>}
        </div>
        {!list.length ? <p className="py-16 text-center text-[14px] text-ink-3">No lectures found. Press “Start again”.</p> : (
          <ul ref={BP.top as any} className="divide-y divide-line">
            {BP.slice.map((l) => { const where = [l.place, l.country && l.country !== "India" ? l.country : ""].filter(Boolean).join(", "); return (
              <li key={l.slug} className="flex items-center gap-3.5 py-3">
                <PlayButton l={l} size={40} />
                <div className="min-w-0 flex-1">
                  <Link href={l.href || `/teachings/audio/${l.slug}`} className="line-clamp-2 text-[14.5px] font-medium leading-snug text-ink hover:text-saffron">{l.title}</Link>
                  <p className="mt-0.5 text-[12.5px] text-ink-3">{[date(l.date), where, l.scripture].filter(Boolean).join(" · ")}</p>
                </div>
                {l.duration > 0 && <span className="hidden shrink-0 text-[12.5px] tabular-nums text-ink-3 sm:block">{dur(l.duration)}</span>}
              </li>); })}
          </ul>)}
        <Pager {...BP} total={list.length} per={30} label="lectures" />
      </div>
    </div>
  );
}
