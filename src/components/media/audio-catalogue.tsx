"use client";
/* Audio lectures, Advanced: the catalogue. One finder bar that fits the page (a sheet on phones), a chooser drawn for each kind of filter,
   and the lectures in chapters: the year, place or scripture stands beside its lectures while they pass. */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, ChevronDown, FileText, ListFilter, Rows3, Search, TableProperties, X } from "lucide-react";
import { PlayButton } from "@/components/lecture";
import { usePlayer } from "@/components/providers";
import { Pager, usePages } from "@/components/ui/pager";
import { BOOK, GROUPS, LILA, MONTHS, SORTS, date, dur, facetsFor, fold, num, paths, scrLabel, scripturePath, under, type Facet, type MediaItem } from "./facets";

type Sel = Record<string, string[]>;
type Sort = (typeof SORTS)[number][0] | "verse";
type Group = (typeof GROUPS)[number][0];
const SORT_LIST = [...SORTS, ["verse", "Verse order"]] as [Sort, string][];
const GROUP_LIST = [...GROUPS.slice(1), ["none", "One plain list"]] as [Group, string][];
const PER = 50;
const ORDER = ["scripture", "year", "place", "language", "length", "type", "topic", "series"];

/** Spelling as people type it: “Krishna”, “Vaishnava” and “Swami” find Kṛṣṇa, Vaiṣṇava and Svāmī. */
const plainly = (s: string) => fold(s).replace(/sh/g, "s").replace(/ch/g, "c").replace(/ri/g, "r").replace(/w/g, "v");
const labelOf = (f: Facet, p: string[]) => (f.label ? f.label(p) : p[p.length - 1]);
/** The choice in a few words: “Canto 7, Chapter 9”, “January 1996”, “Bhubaneswar”. */
const chosen = (f: Facet, v: string[]) => (f.k === "year" && v.length === 2 ? `${labelOf(f, v)} ${v[0]}` : f.k === "scripture" && v.length > 1 ? `${v[0]} ${v.slice(1).map((_, i) => labelOf(f, v.slice(0, i + 2))).join(", ")}` : labelOf(f, v));
/** The same in the finder bar, where room is short: “SB 7.9”, “Jan 1996”. */
const brief = (f: Facet, v: string[]) => (f.k === "year" && v.length === 2 ? `${labelOf(f, v).slice(0, 3)} ${v[0]}` : f.k === "scripture" && v.length > 1 ? (v[0] === "CC" ? v.join(" ") : `${v[0]} ${v.slice(1).join(".")}`) : chosen(f, v));
/** A title that opens with its verse is set as the subject, with the verse beneath. Titles that hold only a verse, or a tape code, stay whole. */
const titleOf = (l: MediaItem): [string, string] => {
  const i = l.title.indexOf(" · "); if (!l.scripture || i < 0) return [l.title, ""];
  const verse = l.title.slice(0, i), subject = l.title.slice(i + 3);
  return Object.values(BOOK).some((b) => verse.startsWith(b)) && !/^[A-Z\d ]{1,5}( — Part \d+)?$/.test(subject) ? [subject, verse] : [l.title, ""];
};
const verseKey = (s?: string) => { if (!s) return "9"; const [b, a] = s.split(" "); const i = Object.keys(BOOK).indexOf(b); return `${i < 0 ? 8 : i} ${b === "CC" ? LILA.indexOf(a) : 0} ${s}`; };
const compare: Record<Sort, (a: MediaItem, b: MediaItem) => number> = {
  new: (a, b) => b.date.localeCompare(a.date) || num(a.title, b.title),
  old: (a, b) => (a.date || "9").localeCompare(b.date || "9") || num(a.title, b.title),
  title: (a, b) => num(titleOf(a)[0], titleOf(b)[0]),
  long: (a, b) => b.duration - a.duration,
  short: (a, b) => (a.duration || 1e9) - (b.duration || 1e9),
  verse: (a, b) => num(verseKey(a.scripture), verseKey(b.scripture)) || num(a.title, b.title),
};

/** What the address asks for. The catalogue is only ever opened in the browser, so it can be read at once. */
const fromAddress = (facets: Facet[]) => {
  const u = new URLSearchParams(location.search); const sel: Sel = {};
  facets.forEach((f) => { const v = u.get(f.k); if (v) sel[f.k] = v.split("/"); });
  const by = u.get("by") as Group, sort = u.get("sort") as Sort;
  return { sel, q: u.get("q") || "", text: !!u.get("text"), group: GROUP_LIST.some(([g]) => g === by) ? by : ("year" as Group), sort: SORT_LIST.some(([s]) => s === sort) ? sort : ("new" as Sort) };
};

export function AudioCatalogue({ items }: { items: MediaItem[] }) {
  const facets = useMemo(() => facetsFor("audio", items).sort((a, b) => ORDER.indexOf(a.k) - ORDER.indexOf(b.k)), [items]);
  const [start] = useState(() => fromAddress(facets));
  const [sel, setSel] = useState<Sel>(start.sel); const [q, setQ] = useState(start.q); const [text, setText] = useState(start.text);
  const [group, setGroup] = useState<Group>(start.group); const [sort, setSort] = useState<Sort>(start.sort);
  const [open, setOpen] = useState<string | null>(null); const [sheet, setSheet] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  // On a low screen the page moves up a little, so the whole chooser is in view.
  useEffect(() => { const el = bar.current; if (!open || sheet || !el) return; const y = el.getBoundingClientRect().top; if (y > 72 && innerHeight - y < 560) scrollBy({ top: y - 72, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [open, sheet]);
  useAway(bar, !!open && !sheet, () => setOpen(null));

  // Every view has its own address, so it can be shared or kept.
  useEffect(() => {
    const u = new URLSearchParams(); Object.entries(sel).forEach(([k, v]) => v.length && u.set(k, v.join("/")));
    if (q) u.set("q", q); if (text) u.set("text", "1"); if (group !== "year") u.set("by", group); if (sort !== "new") u.set("sort", sort);
    const page = new URLSearchParams(location.search).get("page"); if (page) u.set("page", page);
    history.replaceState(history.state, "", `${location.pathname}${u.size ? `?${u}` : ""}`);
  }, [sel, q, text, group, sort]);

  const words = useMemo(() => plainly(q).split(/\s+/).filter(Boolean), [q]);
  const index = useMemo(() => new Map(items.map((l) => [l.slug, plainly([l.title, l.place, l.country, l.scripture, l.topics.join(" "), l.date, l.series, l.type, l.languages.join(" ")].filter(Boolean).join(" "))])), [items]);
  const pass = (l: MediaItem, skip?: string) => words.every((w) => index.get(l.slug)!.includes(w)) && (!text || l.transcribed)
    && facets.every((f) => f.k === skip || !sel[f.k]?.length || paths(f, l).some((p) => under(p, sel[f.k])));
  const list = useMemo(() => items.filter((l) => pass(l)).sort(compare[sort]), [items, sel, words, text, sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => gather(list, group, sort), [list, group, sort]);
  const ordered = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const P = usePages(ordered, PER, [sel, q, text, sort, group]);

  const active = facets.filter((f) => sel[f.k]?.length);
  const readable = useMemo(() => items.some((l) => l.transcribed), [items]);
  const hours = Math.round(list.reduce((n, l) => n + l.duration, 0) / 3600);
  const choose = (k: string, v: string[]) => setSel((s) => ({ ...s, [k]: v }));
  const clear = () => { setSel({}); setQ(""); setText(false); };
  const by = (g: Group) => { setGroup(g); if (g === "scripture") setSort("verse"); else if (g !== "none" && !["new", "old"].includes(sort)) setSort("new"); };
  const order = (s: Sort) => { setSort(s); if (["title", "long", "short"].includes(s)) setGroup("none"); else if (s === "verse") setGroup("scripture"); else if (group === "scripture") setGroup("year"); };
  const chooser = (f: Facet) => <Chooser f={f} items={items.filter((l) => pass(l, f.k))} all={items} value={sel[f.k] || []} onChange={(v) => choose(f.k, v)} />;
  const current = facets.find((f) => f.k === open);
  const count = `${list.length.toLocaleString()} ${list.length === 1 ? "lecture" : "lectures"}`;

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-16 pt-4 sm:px-6">
      {/* The finder */}
      <div ref={bar} className="relative">
        <div className={`flex rounded-2xl border bg-surface transition-shadow max-lg:h-[52px] ${facets.length > 7 ? "lg:flex-wrap" : "lg:min-h-[62px]"} ${open && !sheet ? "border-line-strong shadow-md" : "border-line-strong shadow-sm"}`}>
          <label className={`relative flex min-w-0 flex-1 items-center rounded-2xl focus-within:ring-2 focus-within:ring-saffron/35 ${facets.length > 7 ? "lg:h-[54px] lg:basis-full lg:border-b lg:border-line" : "lg:flex-[2.3]"}`}>
            <Search size={17} className="pointer-events-none absolute left-4 text-ink-3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setOpen(null)} placeholder="Title, verse or place" aria-label="Search lectures by title, verse or place" className="h-full w-full min-w-0 rounded-2xl bg-transparent pl-11 pr-9 text-[14px] text-ink outline-none placeholder:text-ink-3" />
            {q && <button onClick={() => setQ("")} aria-label="Clear the search" className="absolute right-2 flex size-7 items-center justify-center rounded-full text-ink-3 hover:bg-band hover:text-ink"><X size={15} /></button>}
          </label>
          {facets.map((f) => { const on = open === f.k && !sheet, v = sel[f.k]?.length ? brief(f, sel[f.k]) : ""; return (
            <button key={f.k} onClick={() => setOpen(on ? null : f.k)} aria-expanded={on} title={v ? chosen(f, sel[f.k]) : undefined}
              className={`relative hidden min-w-0 flex-1 flex-col justify-center rounded-xl px-3.5 py-2 text-left transition before:absolute before:inset-y-4 before:left-0 before:w-px before:bg-line hover:bg-band focus-visible:outline-2 focus-visible:outline-saffron lg:flex lg:min-h-[54px] ${on ? "bg-band" : ""}`}>
              <span className="flex items-center gap-1 text-[13px] font-medium text-ink">{f.title}<ChevronDown size={13} className={`shrink-0 text-ink-3 transition-transform ${on ? "rotate-180" : ""}`} /></span>
              <span className={`block w-full truncate text-[12px] leading-[1.35] ${v ? "font-medium text-saffron" : "text-ink-3"}`}>{v || "Any"}</span>
            </button>); })}
        </div>
        {current && !sheet && (
          <div role="group" aria-label={current.title} className="ac-panel absolute inset-x-0 top-[calc(100%+8px)] z-30 hidden rounded-2xl border border-line bg-surface p-6 shadow-lg lg:block">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-[15px] font-semibold text-ink">{HEADS[current.k] || current.title}</h2>
              <span className="flex items-center gap-1">
                {sel[current.k]?.length > 0 && <button onClick={() => choose(current.k, [])} className="rounded-full px-3.5 py-1.5 text-[13px] text-ink-2 hover:bg-band hover:text-ink">Clear</button>}
                <button onClick={() => setOpen(null)} className="rounded-full bg-ink px-4 py-1.5 text-[13px] font-medium text-page transition hover:opacity-85">Show {count}</button>
              </span>
            </div>
            <div className="max-h-[min(460px,calc(100vh-250px))] -mx-2.5 overflow-y-auto px-2.5 pb-1 [scrollbar-width:thin]">{chooser(current)}</div>
          </div>)}
      </div>

      {/* Phones and tablets: two equal buttons, never a row that runs off the screen */}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5 lg:hidden">
        <button onClick={() => { setOpen(null); setSheet(true); }} aria-haspopup="dialog" className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface text-[13.5px] font-medium text-ink"><ListFilter size={16} className="text-ink-3" />Filters{active.length > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron px-1.5 text-[11.5px] tabular-nums text-white">{active.length}</span>}</button>
        <Arrange group={group} sort={sort} by={by} order={order} wide />
      </div>

      {/* What is shown */}
      <div className="mt-5 flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2">
        <p aria-live="polite" className="text-[15px] font-semibold text-ink">{count}{hours > 0 && <span className="ml-2 text-[13px] font-normal text-ink-3">{hours.toLocaleString()} {hours === 1 ? "hour" : "hours"}</span>}</p>
        {(active.length > 0 || q || text) && <div className="flex flex-wrap items-center gap-1.5 max-lg:order-last max-lg:w-full">
          {q && <Chip onClick={() => setQ("")}>“{q}”</Chip>}
          {active.map((f) => <Chip key={f.k} onClick={() => choose(f.k, [])}>{chosen(f, sel[f.k])}</Chip>)}
          {text && <Chip onClick={() => setText(false)}>With transcription</Chip>}
          <button onClick={clear} className="px-2 py-1 text-[12.5px] font-medium text-saffron hover:underline">Clear all</button>
        </div>}
        <span className="ml-auto flex items-center gap-1">
          {readable && !text && <button onClick={() => setText(true)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-ink-2 hover:bg-band hover:text-ink max-lg:hidden"><FileText size={15} className="text-ink-3" />With transcription</button>}
          <Link href="/teachings/audio/chart" title="Every recording on one page, year by year" className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-ink-2 hover:bg-band hover:text-ink max-lg:-mr-3"><TableProperties size={15} className="text-ink-3" />Systematic chart</Link>
          <span className="max-lg:hidden"><Arrange group={group} sort={sort} by={by} order={order} /></span>
        </span>
      </div>

      <div ref={P.top} className="mt-3 border-t border-line" />
      {!list.length ? (
        <div className="py-20 text-center"><p className="text-[15px] font-medium text-ink">No lecture matches all of this.</p><p className="mt-1 text-[13.5px] text-ink-3">Take away one choice above, or begin again.</p><button onClick={clear} className="mt-5 rounded-full border border-line-strong px-4 py-2 text-[13px] font-medium text-ink hover:bg-band">Show every lecture</button></div>
      ) : <Shelves groups={groups} from={P.from} sort={sort} order={order} by={group} />}
      <Pager {...P} total={list.length} per={PER} label="lectures" />

      {sheet && <Sheet facets={facets} sel={sel} open={open} setOpen={setOpen} chooser={chooser} count={count} clear={active.length || text ? () => { setSel({}); setText(false); } : null} close={() => { setSheet(false); setOpen(null); }}
        text={readable ? { on: text, set: setText } : null} />}
    </div>
  );
}

/* ---------- The lectures, in chapters ---------- */
type Shelf = { key: string; name: string; note: string; items: MediaItem[] };
function gather(list: MediaItem[], group: Group, sort: Sort): Shelf[] {
  if (group === "none") return [{ key: "all", name: "", note: "", items: list }];
  const m = new Map<string, Shelf>();
  const shelf = (l: MediaItem): [string, string] => {
    if (group === "year") return [l.date.slice(0, 4) || "Date not known", ""];
    if (group === "place") return l.place ? [l.place, l.country === l.place ? "" : l.country] : [l.country || "Place not known", ""];
    const p = scripturePath(l.scripture); return p ? [BOOK[p[0]] || "Other scriptures", p[1] && p[1] !== "—" && p[0] !== "BG" ? scrLabel(p.slice(0, 2)) : ""] : ["Other subjects", ""];
  };
  list.forEach((l) => { const [name, note] = shelf(l); const key = `${name}|${note}`; const s = m.get(key); if (s) s.items.push(l); else m.set(key, { key, name, note, items: [l] }); });
  const all = [...m.values()]; const last = (s: Shelf) => Number(/not known|^Other/.test(s.name));
  return all.sort((a, b) => last(a) - last(b) || (group === "year" ? (sort === "old" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)) : group === "place" ? b.items.length - a.items.length || a.name.localeCompare(b.name) : num(verseKey(a.items[0].scripture), verseKey(b.items[0].scripture))));
}

const COLS = "lg:grid-cols-[36px_minmax(0,1fr)_170px_96px_64px]";
function Shelves({ groups, from, sort, order, by }: { groups: Shelf[]; from: number; sort: Sort; order: (s: Sort) => void; by: Group }) {
  const plain = by === "none"; let pos = 0; const side = plain ? "" : "lg:grid lg:grid-cols-[196px_minmax(0,1fr)] lg:gap-x-8";
  return (
    <>
      <div className={`hidden ${side} lg:grid`}>
        {!plain && <span />}
        <div className={`grid ${COLS} gap-x-4 px-3 pb-1 pt-3 text-[12px] font-medium text-ink-3`}>
          <span /><Head on={sort === "title"} onClick={() => order("title")}>Title</Head><span>{by !== "place" && "Place"}</span>
          <Head on={sort === "new" || sort === "old"} up={sort === "old"} onClick={() => order(sort === "new" ? "old" : "new")}>Date</Head>
          <Head right on={sort === "long" || sort === "short"} up={sort === "short"} onClick={() => order(sort === "long" ? "short" : "long")}>Length</Head>
        </div>
      </div>
      {groups.map((g, i) => {
        const show = g.items.slice(Math.max(0, from - pos), Math.max(0, from + PER - pos)); const first = pos <= from; pos += g.items.length; if (!show.length) return null;
        const year = /^\d{4}$/.test(g.name);
        return (
          <section key={g.key} aria-label={[g.name, g.note].filter(Boolean).join(", ") || undefined} className={`${side} ${first || !i ? "lg:pb-8" : "lg:border-t lg:border-line lg:py-8"}`}>
            {!plain && (
              <header className="z-10 max-lg:sticky max-lg:top-[52px] max-lg:flex max-lg:items-baseline max-lg:gap-2.5 max-lg:border-b max-lg:border-line max-lg:bg-page/95 max-lg:pb-2.5 max-lg:pt-5 max-lg:backdrop-blur sm:max-lg:top-[58px]">
                <div className="lg:sticky lg:top-[84px] lg:pt-2.5 max-lg:contents">
                  <h2 className={`text-ink ${year ? "text-[20px] font-medium leading-none tracking-[-0.02em] tabular-nums lg:text-[28px]" : "text-[15px] font-semibold leading-snug lg:text-[16px]"}`}>{g.name}</h2>
                  {g.note && <p className="text-[13px] text-ink-2 lg:mt-0.5">{g.note}</p>}
                  <p className="text-[12.5px] tabular-nums text-ink-3 max-lg:ml-auto lg:mt-1.5">{g.items.length.toLocaleString()} {g.items.length === 1 ? "lecture" : "lectures"}</p>
                </div>
              </header>)}
            <ul className="min-w-0 max-lg:divide-y max-lg:divide-line">{show.map((l) => <Row key={l.slug} l={l} place={by !== "place"} />)}</ul>
          </section>);
      })}
    </>
  );
}

function Head({ on, up, right, onClick, children }: { on: boolean; up?: boolean; right?: boolean; onClick: () => void; children: string }) {
  const I = up ? ArrowUp : ArrowDown;
  return <button type="button" onClick={onClick} aria-pressed={on} title={`Sort by ${children.toLowerCase()}`} className={`group flex items-center gap-1 transition hover:text-ink ${right ? "flex-row-reverse" : ""} ${on ? "text-ink" : ""}`}>{children}<I size={12} className={on ? "" : "opacity-0 group-hover:opacity-50"} /></button>;
}

/** One lecture. Only what is known is written: no dashes for a missing place, no “Lecture” under every lecture. */
function Row({ l, place }: { l: MediaItem; place: boolean }) {
  const { track } = usePlayer(); const mine = track?.slug === l.slug;
  const [title, verse] = titleOf(l); const where = !place ? "" : [l.place, l.country && l.country !== "India" && l.country !== l.place ? l.country : ""].filter(Boolean).join(", ") || l.country;
  const more = [verse, l.type !== "Lecture" && l.type, l.languages[0] !== "English" && l.languages[0]].filter(Boolean).join(" · ");
  const small = [l.date && date(l.date), where].filter(Boolean).join(" · ");
  return (
    <li className={`group grid min-h-[56px] grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-x-3.5 py-3 transition-colors lg:gap-x-4 lg:rounded-xl lg:px-3 lg:py-2 ${COLS} ${mine ? "bg-saffron-tint max-lg:-mx-4 max-lg:px-4" : "lg:hover:bg-band/70"}`}>
      <PlayButton l={l} size={36} />
      <div className="min-w-0">
        <Link href={l.href || `/teachings/audio/${l.slug}`} title={l.title} className={`line-clamp-2 text-[14px] font-medium leading-snug transition-colors hover:text-saffron ${mine ? "text-saffron" : "text-ink"}`}>{title}</Link>
        {(more || l.transcribed) && <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] leading-snug text-ink-3"><span className="min-w-0 truncate">{more}</span>{l.transcribed && <span title="Transcription available to read" aria-label="Transcription available" className="inline-flex shrink-0"><FileText size={13} strokeWidth={1.8} /></span>}</p>}
        {small && <p className="mt-0.5 text-[12.5px] leading-snug text-ink-3 lg:hidden">{small}</p>}
      </div>
      <span className="hidden truncate text-[13px] text-ink-2 lg:block" title={where || undefined}>{where}</span>
      <span className="hidden text-[13px] tabular-nums text-ink-2 lg:block">{l.date && date(l.date)}</span>
      <span className="self-center text-right text-[12.5px] tabular-nums text-ink-3 lg:text-[13px]">{dur(l.duration)}</span>
    </li>
  );
}

/* ---------- Choosing ---------- */
const HEADS: Record<string, string> = { scripture: "Choose a scripture, then a canto and chapter", year: "Choose a year, then a month", place: "Choose a country or a place", language: "Choose a language", length: "Choose a length", type: "Choose a type", series: "Choose a series", topic: "Choose a topic" };
type Tree = { n: (p: string[]) => number; kids: (p: string[]) => string[] };
const SEP = "\u0001";
function tree(f: Facet, items: MediaItem[]): Tree {
  const m = new Map<string, number>();
  items.forEach((l) => { const seen = new Set<string>(); paths(f, l).forEach((p) => p.forEach((_, i) => { const k = p.slice(0, i + 1).join(SEP); if (!seen.has(k)) { seen.add(k); m.set(k, (m.get(k) || 0) + 1); } })); });
  return { n: (p) => m.get(p.join(SEP)) || 0, kids: (p) => [...m.keys()].map((k) => k.split(SEP)).filter((k) => k.length === p.length + 1 && under(k, p)).map((k) => k[p.length]).sort((a, b) => (f.order ? f.order(a, b, p.length) : a.localeCompare(b))) };
}
type ChooserProps = { f: Facet; items: MediaItem[]; all: MediaItem[]; value: string[]; onChange: (v: string[]) => void };
function Chooser(p: ChooserProps) {
  const t = useMemo(() => tree(p.f, p.items), [p.f, p.items]);
  const same = (a: string[]) => a.join(SEP) === p.value.join(SEP);
  const go = (a: string[]) => p.onChange(same(a) ? a.slice(0, -1) : a);
  const C = p.f.k === "year" ? Years : p.f.k === "scripture" ? Books : p.f.k === "place" ? Places : Plain;
  return <C {...p} t={t} go={go} same={same} />;
}
type Inner = ChooserProps & { t: Tree; go: (p: string[]) => void; same: (p: string[]) => boolean };

/** A number to press: a canto, chapter, year or month, with how many lectures it holds. */
function Tile({ on, n, label, name, onClick }: { on: boolean; n: number; label: string; name?: string; onClick: () => void }) {
  return <button onClick={onClick} aria-pressed={on} aria-label={`${name || label}, ${n} ${n === 1 ? "lecture" : "lectures"}`} className={`flex min-h-12 min-w-0 flex-col items-center justify-center rounded-lg border px-1 py-1.5 transition ${on ? "border-saffron bg-saffron-soft text-saffron" : "border-line text-ink hover:border-line-strong hover:bg-band"}`}><span className="max-w-full truncate text-[14px] font-medium leading-tight tabular-nums">{label}</span><span className={`text-[11.5px] leading-tight tabular-nums ${on ? "" : "text-ink-3"}`}>{n}</span></button>;
}
/** A line to press: a name and its count. */
function Line({ on, n, strong, onClick, children }: { on: boolean; n: number; strong?: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button onClick={onClick} aria-pressed={on} className={`flex w-full items-baseline justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition lg:py-1.5 ${on ? "bg-saffron-soft font-medium text-saffron" : `hover:bg-band ${strong ? "font-semibold text-ink" : "text-ink-2 hover:text-ink"}`}`}><span className="min-w-0">{children}</span><span className={`shrink-0 text-[12px] font-normal tabular-nums ${on ? "" : "text-ink-3"}`}>{n}</span></button>;
}
const Sub = ({ children }: { children: React.ReactNode }) => <p className="mb-2 text-[12.5px] font-medium text-ink-2">{children}</p>;

/** The years as they were recorded: each bar stands as high as its number of lectures. */
function Years({ all, value, t, go, same }: Inner) {
  const span = useMemo(() => { const ys = all.map((l) => Number(l.date.slice(0, 4))).filter(Boolean); const a = Math.min(...ys), b = Math.max(...ys); return ys.length ? Array.from({ length: b - a + 1 }, (_, i) => String(a + i)) : []; }, [all]);
  const top = Math.max(1, ...span.map((y) => t.n([y]))); const undated = t.n(["Undated"]); const months = value[0] && value[0] !== "Undated" ? t.kids([value[0]]) : [];
  return (
    <div>
      <div className="hidden h-[168px] items-stretch gap-1.5 sm:flex">
        {span.map((y, i) => { const n = t.n([y]), on = value[0] === y; return (
          <button key={y} disabled={!n} onClick={() => go([y])} aria-pressed={on} aria-label={`${y}, ${n} ${n === 1 ? "lecture" : "lectures"}`} className="group flex min-w-0 flex-1 flex-col items-center justify-end">
            <span className={`mb-1 text-[11.5px] tabular-nums ${on ? "font-medium text-saffron" : "text-ink-3"}`}>{n || ""}</span>
            <span style={{ height: n ? Math.max(4, (n / top) * 112) : 2, animationDelay: `${i * 12}ms` }} className={`ac-bar w-full max-w-9 rounded-t-[5px] transition-colors ${on ? "bg-saffron" : n ? "bg-saffron/25 group-hover:bg-saffron/60" : "bg-line"}`} />
            <span className={`w-full border-t border-line pt-1.5 text-center text-[12px] tabular-nums ${on ? "font-semibold text-saffron" : n ? "text-ink-2" : "text-line-strong"}`}>{y}</span>
          </button>); })}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:hidden">{span.filter((y) => t.n([y])).reverse().map((y) => <Tile key={y} label={y} n={t.n([y])} on={value[0] === y} onClick={() => go([y])} />)}</div>
      {months.length > 0 && <div className="mt-5"><Sub>Months of {value[0]}</Sub><div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">{months.map((m) => <Tile key={m} label={MONTHS[Number(m) - 1].slice(0, 3)} name={MONTHS[Number(m) - 1]} n={t.n([value[0], m])} on={value[1] === m} onClick={() => go([value[0], m])} />)}</div></div>}
      {undated > 0 && <div className="-mx-2.5 mt-4 sm:max-w-[280px]"><Line on={same(["Undated"])} n={undated} onClick={() => go(["Undated"])}>Date not known</Line></div>}
    </div>
  );
}

/** Each book with its cantos, līlās or chapters as numbers; a canto opens its chapters beneath. */
function Books({ f, value, t, go, same }: Inner) {
  const books = t.kids([]).sort((x, y) => t.n([y]) - t.n([x])); const [b, part] = value; const deep = b && part && b !== "BG" ? t.kids([b, part]) : [];
  return (
    <div>
      <div className="grid gap-x-8 gap-y-6 lg:grid-cols-[1.35fr_1fr_1fr]">
        {books.map((x) => { const kids = t.kids([x]).filter((k) => k !== "—"); return (
          <div key={x} className="min-w-0">
            <div className="-mx-2.5 mb-1.5"><Line strong on={same([x])} n={t.n([x])} onClick={() => go([x])}>{scrLabel([x])}</Line></div>
            {kids.length > 0 && <><p className="mb-1.5 text-[12px] text-ink-3">{x === "SB" ? "Canto" : x === "CC" ? "Līlā" : "Chapter"}</p>
              <div className={`grid gap-2 ${x === "CC" ? "grid-cols-3" : x === "SB" ? "grid-cols-5" : "grid-cols-4"}`}>{kids.map((k) => <Tile key={k} label={k} name={labelOf(f, [x, k])} n={t.n([x, k])} on={b === x && part === k} onClick={() => go([x, k])} />)}</div></>}
          </div>); })}
      </div>
      {deep.length > 0 && <div className="mt-6 border-t border-line pt-4"><Sub>{BOOK[b]}, {labelOf(f, [b, part])}: chapters</Sub><div className="grid grid-cols-5 gap-2 sm:grid-cols-10 lg:grid-cols-[repeat(16,minmax(0,1fr))]">{deep.map((c) => <Tile key={c} label={c} name={labelOf(f, [b, part, c])} n={t.n([b, part, c])} on={value[2] === c} onClick={() => go([b, part, c])} />)}</div></div>}
    </div>
  );
}

const NOWHERE = "Unknown country";
function Places({ t, go, same }: Inner) {
  return (
    <div className="gap-x-8 sm:columns-2 lg:columns-4">
      {t.kids([]).sort((a, b) => Number(a === NOWHERE) - Number(b === NOWHERE) || t.n([b]) - t.n([a]) || a.localeCompare(b)).map((c) => { const kids = t.kids([c]).filter((p) => p !== c).sort((a, b) => t.n([c, b]) - t.n([c, a]) || a.localeCompare(b)); return (
        <div key={c} className="mb-4 break-inside-avoid">
          <Line strong on={same([c])} n={t.n([c])} onClick={() => go([c])}>{c === NOWHERE ? "Country not noted" : c}</Line>
          {kids.map((p) => <Line key={p} on={same([c, p])} n={t.n([c, p])} onClick={() => go([c, p])}>{p}</Line>)}
        </div>); })}
    </div>
  );
}

/** Language, length, type, series, topic: a short list, with a small search when it is long. */
function Plain({ f, t, go, same }: Inner) {
  const [find, setFind] = useState(""); const all = t.kids([]); const show = find ? all.filter((k) => plainly(labelOf(f, [k])).includes(plainly(find))) : all;
  return (
    <div>
      {all.length > 16 && <input value={find} onChange={(e) => setFind(e.target.value)} placeholder={`Find a ${f.title.toLowerCase()}`} aria-label={`Find a ${f.title.toLowerCase()}`} className="mb-3 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-[13.5px] outline-none focus:border-saffron sm:max-w-[280px]" />}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {show.map((k) => { const on = same([k]); return (
          <button key={k} onClick={() => go([k])} aria-pressed={on} className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ${on ? "border-saffron bg-saffron-soft text-saffron" : "border-line text-ink hover:border-line-strong hover:bg-band"}`}><span className="min-w-0 text-[13.5px] font-medium leading-snug">{labelOf(f, [k])}</span><span className={`shrink-0 text-[12.5px] tabular-nums ${on ? "" : "text-ink-3"}`}>{t.n([k])}</span></button>); })}
      </div>
    </div>
  );
}

function Chip({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button onClick={onClick} title="Take this away" className="flex max-w-full items-center gap-1.5 rounded-full bg-saffron-soft py-1 pl-3 pr-2 text-[12.5px] font-medium text-saffron transition hover:brightness-95"><span className="truncate">{children}</span><X size={13} className="shrink-0" /></button>;
}

/** Grouping and order together, in one small menu. */
function Arrange({ group, sort, by, order, wide }: { group: Group; sort: Sort; by: (g: Group) => void; order: (s: Sort) => void; wide?: boolean }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null); useAway(ref, open, () => setOpen(false));
  const now = group === "none" ? SORT_LIST.find(([s]) => s === sort)![1] : GROUP_LIST.find(([g]) => g === group)![1];
  const item = (on: boolean, label: string, pick: () => void) => <button key={label} role="menuitemradio" aria-checked={on} onClick={() => { pick(); setOpen(false); }} className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition hover:bg-band lg:py-1.5 ${on ? "font-medium text-ink" : "text-ink-2"}`}>{label}{on && <Check size={15} className="text-saffron" />}</button>;
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" aria-label={`Arrange the list. Now: ${now}`} className={wide ? "flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface text-[13.5px] font-medium text-ink" : `flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-ink-2 transition hover:bg-band hover:text-ink lg:-mr-3 ${open ? "bg-band text-ink" : ""}`}><Rows3 size={wide ? 16 : 15} className="text-ink-3" />{now}<ChevronDown size={14} className={`text-ink-3 transition-transform ${open ? "rotate-180" : ""}`} /></button>
      {open && <div role="menu" className="ac-panel absolute right-0 top-[calc(100%+6px)] z-30 w-[232px] rounded-xl border border-line bg-surface p-2 shadow-lg">
        <p className="px-2.5 pb-1 pt-1.5 text-[12px] text-ink-3">Arrange</p>{GROUP_LIST.map(([g, l]) => item(group === g, l, () => by(g)))}
        <p className="mt-2 border-t border-line px-2.5 pb-1 pt-3 text-[12px] text-ink-3">Order</p>{SORT_LIST.map(([s, l]) => item(sort === s, l, () => order(s)))}
      </div>}
    </div>
  );
}

/** The filters on a phone or tablet: one line each, opening in place, with the number of lectures always in view. */
function Sheet({ facets, sel, open, setOpen, chooser, count, clear, close, text }: { facets: Facet[]; sel: Sel; open: string | null; setOpen: (k: string | null) => void; chooser: (f: Facet) => React.ReactNode; count: string; clear: (() => void) | null; close: () => void; text: { on: boolean; set: (v: boolean) => void } | null }) {
  const box = useRef<HTMLDivElement>(null); const shut = useRef(close); shut.current = close;
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null; const root = document.documentElement; const o = root.style.overflow; root.style.overflow = "hidden"; box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && shut.current(); const wide = matchMedia("(min-width: 1024px)"); const grow = () => wide.matches && shut.current();
    document.addEventListener("keydown", key); wide.addEventListener("change", grow);
    return () => { root.style.overflow = o; document.removeEventListener("keydown", key); wide.removeEventListener("change", grow); was?.focus?.(); };
  }, []);
  return (
    <div className="fixed inset-0 z-[95] flex flex-col justify-end lg:hidden">
      <button aria-label="Close the filters" tabIndex={-1} onClick={close} className="ac-veil absolute inset-0 bg-black/40" />
      <div ref={box} role="dialog" aria-modal="true" aria-label="Filters" tabIndex={-1} className="ac-sheet relative flex h-[min(88dvh,760px)] flex-col rounded-t-3xl bg-surface outline-none">
        <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-5"><h2 className="text-[18px] font-semibold text-ink">Filters</h2><button onClick={close} aria-label="Close" className="-mr-2 flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-band"><X size={20} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
          {facets.map((f) => { const on = open === f.k, v = sel[f.k]?.length ? chosen(f, sel[f.k]) : ""; return (
            <div key={f.k} className="border-t border-line">
              <button onClick={() => setOpen(on ? null : f.k)} aria-expanded={on} className="flex min-h-14 w-full items-center gap-3 text-left"><span className="text-[15px] font-medium text-ink">{f.title}</span><span className={`ml-auto min-w-0 truncate text-[13.5px] ${v ? "font-medium text-saffron" : "text-ink-3"}`}>{v || "Any"}</span><ChevronDown size={17} className={`shrink-0 text-ink-3 transition-transform ${on ? "rotate-180" : ""}`} /></button>
              {on && <div className="ac-panel pb-5 pt-1">{chooser(f)}</div>}
            </div>); })}
          {text && <button role="switch" aria-checked={text.on} onClick={() => text.set(!text.on)} className="flex min-h-14 w-full items-center justify-between border-t border-line text-left text-[15px] font-medium text-ink">With transcription<span className={`relative h-6 w-10 rounded-full transition ${text.on ? "bg-saffron" : "bg-line-strong"}`}><span className={`absolute top-1 size-4 rounded-full bg-white transition-all ${text.on ? "left-5" : "left-1"}`} /></span></button>}
        </div>
        <div className="flex shrink-0 items-center gap-3 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
          <button disabled={!clear} onClick={() => clear?.()} className="h-12 px-3 text-[14px] font-medium text-ink-2 disabled:opacity-40">Clear all</button>
          <button onClick={close} className="h-12 flex-1 rounded-full bg-saffron text-[14.5px] font-medium text-white">Show {count}</button>
        </div>
      </div>
    </div>
  );
}

/** Closes something open at a press outside it, or at Escape. */
function useAway(ref: React.RefObject<HTMLElement | null>, on: boolean, close: () => void) {
  const shut = useRef(close); shut.current = close;
  useEffect(() => {
    if (!on) return; const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) shut.current(); }; const key = (e: KeyboardEvent) => e.key === "Escape" && shut.current();
    document.addEventListener("pointerdown", down); document.addEventListener("keydown", key); return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [on, ref]);
}
