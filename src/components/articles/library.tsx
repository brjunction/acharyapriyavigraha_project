"use client";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X, Clock, Newspaper, Layers, ChevronDown, ChevronRight, Check, SlidersHorizontal } from "lucide-react";
import { Avatar } from "./header";
import { FromLine, HisWords, ShelfPic, SourceIcon } from "./marks";
import type { Author } from "@/lib/content/articles-public";
import type { Count, Found, Hit } from "@/lib/content/articles-find";
import { MADE, ORIGINS, ORIGIN_AUTHOR, isOrigin, type Origin } from "@/lib/content/article-origin";

const fold = (s: unknown) => String(s ?? "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
const KEYS = ["q", "from", "made", "source", "subject", "series", "author", "topic", "sort"] as const;
type K = (typeof KEYS)[number];
const SORTS: [string, string][] = [["", "Newly added"], ["written", "Newest by date"], ["old", "Oldest by date"], ["az", "A to Z"]];
type Opt = { v: string; l: string; n?: number; icon?: React.ReactNode };
type Group = { k: K; title?: string; any: string; items: Opt[] };

/** Closes a panel on a click outside it or Escape. */
function useAway(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const m = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); }; const k = (e: KeyboardEvent) => e.key === "Escape" && close(); document.addEventListener("mousedown", m); document.addEventListener("keydown", k); return () => { document.removeEventListener("mousedown", m); document.removeEventListener("keydown", k); }; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}
/** The choices of one filter. A long list gets its own small search. */
function Choices({ g, value, onPick }: { g: Group; value: string; onPick: (k: K, v: string) => void }) {
  const [q, setQ] = useState(""); const long = g.items.length > 9; const list = q ? g.items.filter((o) => fold(o.l).includes(fold(q))) : g.items;
  const row = (o: Opt, on: boolean) => <button key={o.v || "any"} type="button" role="option" aria-selected={on} onClick={() => onPick(g.k, o.v)} className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13.5px] transition hover:bg-band sm:py-1.5 ${on ? "font-medium text-ink" : "text-ink-2"}`}>{o.icon}<span className="min-w-0 flex-1 truncate">{o.l}</span>{on ? <Check size={14} className="shrink-0 text-saffron" /> : o.n != null && <span className="shrink-0 text-[12px] tabular-nums text-ink-3">{o.n}</span>}</button>;
  return <div role="listbox" aria-label={g.title || g.any}>
    {g.title && <p className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-ink-3">{g.title}</p>}
    {long && <label className="relative mb-1 block"><Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in this list" className="h-8 w-full rounded-md bg-band pl-8 pr-2 text-[13px] outline-none" /></label>}
    <div className={long ? "max-h-[260px] overflow-y-auto" : ""}>{!q && row({ v: "", l: g.any }, !value)}{list.map((o) => row(o, value === o.v))}{!list.length && <p className="px-2.5 py-3 text-[13px] text-ink-3">Nothing by that name.</p>}</div>
  </div>;
}
function Drop({ label, groups, p, onPick }: { label: string; groups: Group[]; p: Record<K, string>; onPick: (k: K, v: string) => void }) {
  const [open, setOpen] = useState(false); const ref = useAway(open, () => setOpen(false));
  const gs = groups.filter((g) => g.items.length); if (!gs.length) return null;
  const cur = [...gs].reverse().map((g) => g.items.find((o) => p[g.k] && o.v === p[g.k])).find(Boolean);
  return <div ref={ref} className="relative hidden sm:block">
    <button type="button" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(!open)} className={`flex h-9 max-w-[220px] items-center gap-1.5 rounded-md border px-3 text-[13px] transition ${cur ? "border-saffron/40 bg-saffron-tint font-medium text-saffron" : open ? "border-line-strong text-ink" : "border-line text-ink-2 hover:border-line-strong hover:text-ink"}`}><span className="truncate">{cur ? cur.l : label}</span><ChevronDown size={13} className={`shrink-0 transition ${open ? "rotate-180" : ""}`} /></button>
    {open && <div className="absolute right-0 top-11 z-30 w-[290px] space-y-1 rounded-xl border border-line bg-white p-1.5 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.3)]">{gs.map((g) => <Choices key={g.k} g={g} value={p[g.k]} onPick={(k, v) => { onPick(k, v); setOpen(false); }} />)}</div>}
  </div>;
}
/** On a phone every filter is in one sheet. */
function Sheet({ groups, p, onPick, onClose, total, onClear }: { groups: Group[]; p: Record<K, string>; onPick: (k: K, v: string) => void; onClose: () => void; total: number; onClear: () => void }) {
  const ref = useAway(true, onClose);
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, []);
  return <div className="fixed inset-0 z-[80] flex items-end bg-black/40 sm:hidden"><div ref={ref} role="dialog" aria-modal="true" aria-label="Filter articles" className="flex max-h-[82vh] w-full flex-col rounded-t-2xl bg-white">
    <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pl-5 pr-3"><p className="text-[16px] font-semibold text-ink">Filter</p><button onClick={onClose} aria-label="Close" className="flex size-10 items-center justify-center rounded-full text-ink-2"><X size={18} /></button></div>
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">{groups.filter((g) => g.items.length).map((g) => <Choices key={g.k + g.any} g={g} value={p[g.k]} onPick={onPick} />)}</div>
    <div className="flex shrink-0 gap-2 border-t border-line p-3 pb-[max(12px,env(safe-area-inset-bottom))]"><button onClick={onClear} className="h-11 flex-1 rounded-lg border border-line text-[14px] text-ink-2">Clear</button><button onClick={onClose} className="h-11 flex-[2] rounded-lg bg-ink text-[14px] font-medium text-white">Show {total} {total === 1 ? "article" : "articles"}</button></div>
  </div></div>;
}

type P = { first: Found; authors: Author[] };
/** All articles: whose words, then one line of search and filters, the newest, the series, and a calm list. */
export function ArticleLibrary(p: P) { return <Suspense fallback={<View {...p} query="" />}><Live {...p} /></Suspense>; }
function Live(p: P) { return <View {...p} query={useSearchParams().toString()} />; }

function View({ first, authors, query }: P & { query: string }) {
  const sp = new URLSearchParams(query); const p = Object.fromEntries(KEYS.map((k) => [k, sp.get(k) || ""])) as Record<K, string>; if (!p.subject) p.subject = sp.get("section") || "";
  const [got, setGot] = useState<{ query: string; d: Found } | null>(null); const [more, setMore] = useState(false); const [bad, setBad] = useState(false);
  const [text, setText] = useState(p.q); const [sheet, setSheet] = useState(false); const [allSeries, setAllSeries] = useState(false); const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const plain = !KEYS.some((k) => p[k]);
  const d = plain ? (got?.query === query ? got.d : first) : got?.d || first; const busy = !plain && got?.query !== query && !bad;
  useEffect(() => { if (plain) { setBad(false); return; } const c = new AbortController(); setBad(false); fetch(`/api/articles?${query}`, { signal: c.signal }).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((x: Found) => setGot({ query, d: x })).catch(() => { if (!c.signal.aborted) setBad(true); }); return () => c.abort(); }, [query, plain]);
  useEffect(() => { if (!t.current) setText(p.q); }, [p.q]);
  /** The address keeps every choice, so a list can be shared and Back works. */
  const go = useCallback((o: Partial<Record<K, string>>, quiet = false) => {
    const u = new URLSearchParams(location.search); u.delete("section"); Object.entries({ ...(location.search.includes("section=") && !("subject" in o) ? { subject: new URLSearchParams(location.search).get("section") || "" } : {}), ...o }).forEach(([k, v]) => (v ? u.set(k, v) : u.delete(k)));
    const url = `${location.pathname}${u.size ? `?${u}` : ""}`; quiet ? history.replaceState(null, "", url) : history.pushState(null, "", url);
  }, []);
  const type = (v: string) => { setText(v); clearTimeout(t.current); t.current = setTimeout(() => { t.current = undefined; go({ q: v.trim() }, true); }, 250); };
  const clear = () => { clearTimeout(t.current); t.current = undefined; setText(""); go(Object.fromEntries(KEYS.map((k) => [k, ""]))); };
  const pick = (k: K, v: string) => go(k === "made" ? { made: v, source: "" } : k === "source" ? { source: v, made: "" } : { [k]: v });
  const next = async () => { setMore(true); try { const r = await fetch(`/api/articles?${query}${query ? "&" : ""}offset=${d.rows.length}`); if (!r.ok) throw 0; const x: Found = await r.json(); const have = new Set(d.rows.map((a) => a.slug)); setGot({ query, d: { ...d, rows: [...d.rows, ...x.rows.filter((a) => !have.has(a.slug))] } }); } catch { setBad(true); } finally { setMore(false); } };

  const made: Group = { k: "made", any: "Anything", items: MADE.filter(([k]) => d.made[k] || p.made === k).map(([k, l]) => ({ v: k, l, n: d.made[k] || 0 })) };
  const opts = (l: Count[]) => l.map(({ v, l: x, n }) => ({ v, l: x, n }));
  const source: Group = { k: "source", title: "One lecture or book", any: "Any of them", items: d.sources.map((s) => ({ v: s.v, l: s.l, n: s.n, icon: <span className="text-ink-3"><SourceIcon kind={s.kind as "book"} /></span> })) };
  const subject: Group = { k: "subject", any: "Every subject", items: opts(d.subjects) }, series: Group = { k: "series", any: "Every series", items: opts(d.series) };
  const sort: Group = { k: "sort", any: SORTS[0][1], items: SORTS.slice(1).map(([v, l]) => ({ v, l })) };
  const chips: [K, string][] = ([["author", p.author], ["made", p.made && MADE.find((m) => m[0] === p.made)?.[1]], ["source", p.source && (d.sources.find((s) => s.v === p.source)?.l || p.source.split(":").slice(1).join(":"))], ["subject", p.subject], ["series", p.series], ["topic", p.topic]] as [K, string][]).filter(([, l]) => l);
  const nf = [p.made, p.source, p.subject, p.series].filter(Boolean).length + (p.sort ? 1 : 0);
  const shelf = ORIGINS.find((o) => o[0] === p.from); const shelfAuthors = p.from || p.author ? d.authors : [];
  const fresh = new Set(d.fresh); const newest = plain ? first.rows.filter((a) => fresh.has(a.slug)) : []; const top = plain ? d.rows[0] : null;
  const above = top && d.rows.length >= 4 ? new Set([top.slug, ...(newest.length > 1 ? newest.slice(1, 5).map((a) => a.slug) : [])]) : null;
  const seriesShown = allSeries ? d.series : d.series.slice(0, 4);

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-20 sm:px-6">
      {/* whose words */}
      <nav aria-label="Whose words" className="mt-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">{ORIGINS.map(([k, l]) => { const on = p.from === k; const n = d.from[k] || 0; return (
        <button key={k} type="button" aria-pressed={on} onClick={() => go({ from: on ? "" : k, author: "" })} className={`group relative flex items-center gap-3 rounded-xl border p-2.5 text-left transition duration-200 sm:p-3 ${on ? "border-saffron/50 bg-saffron-tint" : "border-line bg-white hover:border-line-strong hover:shadow-[0_12px_28px_-20px_rgba(0,0,0,0.35)]"}`}>
          <ShelfPic origin={k} size={46} />
          <span className="min-w-0"><span className={`block text-[13.5px] font-medium leading-snug sm:text-[14.5px] ${on ? "text-saffron" : "text-ink"}`}>{l}</span><span className="mt-0.5 block text-[12px] text-ink-3">{n ? `${n.toLocaleString()} ${n === 1 ? "article" : "articles"}` : plain ? "Being prepared" : "None here"}</span></span>
        </button>); })}</nav>

      {/* one line of search and filters */}
      <div className="sticky top-[52px] z-20 -mx-4 mt-4 flex items-center gap-2 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:top-[58px] sm:-mx-6 sm:px-6">
        <label className="relative min-w-0 flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input value={text} onChange={(e) => type(e.target.value)} placeholder="Search titles and text" aria-label="Search articles" className="h-10 w-full rounded-md border border-line bg-white pl-9 pr-9 text-[14px] outline-none transition focus:border-saffron/50 sm:h-9 sm:text-[13.5px]" />{text && <button onClick={() => type("")} aria-label="Clear search" className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-ink-3 hover:text-ink"><X size={14} /></button>}</label>
        <Drop label="Made from" groups={[made, source]} p={p} onPick={pick} />
        <Drop label="Subject" groups={[subject]} p={p} onPick={pick} />
        <Drop label="Series" groups={[series]} p={p} onPick={pick} />
        {!p.series && <Drop label={SORTS[0][1]} groups={[sort]} p={p} onPick={pick} />}
        <button onClick={() => setSheet(true)} className={`flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-3 text-[13.5px] sm:hidden ${nf ? "border-saffron/40 bg-saffron-tint text-saffron" : "border-line text-ink-2"}`}><SlidersHorizontal size={15} />Filter{nf > 0 && <span className="tabular-nums">{nf}</span>}</button>
      </div>
      {sheet && <Sheet groups={[{ ...made, title: "Made from" }, source, { ...subject, title: "Subject" }, { ...series, title: "Series" }, { ...sort, title: "Order" }]} p={p} onPick={pick} onClose={() => setSheet(false)} total={d.total} onClear={() => { clear(); setSheet(false); }} />}

      <div className={`transition-opacity duration-200 ${busy ? "opacity-50" : ""}`} aria-busy={busy}>
        {shelf && <div className="mt-6"><h2 className="text-[19px] font-semibold tracking-[-0.01em] text-ink">{shelf[1]}</h2><p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-ink-2">{shelf[2]}</p></div>}
        {(shelfAuthors.length > 1 || (p.author && shelfAuthors.length > 0)) && <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">{shelfAuthors.slice(0, 12).map((c) => { const on = p.author === c.v; return <button key={c.v} onClick={() => go({ author: on ? "" : c.v })} className={`flex shrink-0 items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-[13px] transition ${on ? "border-saffron/50 bg-saffron-tint text-saffron" : "border-line text-ink-2 hover:border-line-strong hover:text-ink"}`}><Avatar name={c.v} photo={authors.find((a) => a.name === c.v)?.photo} size={26} />{c.v}<span className="text-ink-3">{c.n}</span></button>; })}{shelfAuthors.length > 12 && <Link href="/teachings/articles/authors" className="shrink-0 px-2 text-[13px] text-ink-2 underline underline-offset-2 hover:text-ink">All authors</Link>}</div>}

        {/* begin here, or the newest */}
        {top && d.rows.length >= 4 && <div className={`mt-6 grid gap-x-10 gap-y-6 ${newest.length > 1 ? "lg:grid-cols-[minmax(0,1fr)_330px]" : ""}`}>
          <Link href={`/teachings/articles/${top.slug}`} className="group grid overflow-hidden rounded-2xl border border-line bg-band/30 transition hover:border-line-strong md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            {top.cover ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={top.cover} alt="" className="aspect-[16/10] h-full max-h-[340px] w-full object-cover object-top md:aspect-auto" /> : <span className="hidden items-center justify-center bg-saffron-tint p-8 md:flex"><span className="text-center font-serif text-[22px] italic leading-snug text-saffron/80">{top.title}</span></span>}
            <span className="flex flex-col justify-center p-6 sm:p-7"><span className="flex flex-wrap items-center gap-2 text-[12.5px] font-medium text-saffron">{fresh.has(top.slug) ? "Newest" : "Begin here"}{top.origin === "gurudeva" && <HisWords />}</span><span className="mt-2 block text-[23px] font-semibold leading-tight tracking-[-0.01em] text-ink underline-offset-4 group-hover:underline sm:text-[26px]">{top.title}</span>{(top.summary || top.subtitle) && <span className="mt-2 line-clamp-3 block text-[14.5px] leading-relaxed text-ink-2">{top.summary || top.subtitle}</span>}<span className="mt-4 flex flex-wrap items-center gap-x-3 text-[12.5px] text-ink-3">{top.author && <span className="text-ink-2">{top.author}</span>}{top.date && <span>{fmt(top.date)}</span>}<span>{top.minutes} min read</span></span></span>
          </Link>
          {newest.length > 1 && <section aria-label="Newly added"><h2 className="text-[13px] font-semibold text-ink">Newly added</h2><ul className="mt-1 divide-y divide-line">{newest.slice(1, 5).map((a) => <li key={a.slug}><Link href={`/teachings/articles/${a.slug}`} className="group block py-3"><span className="block text-[14.5px] font-medium leading-snug text-ink underline-offset-2 group-hover:underline">{a.title}</span><span className="mt-1 block text-[12px] text-ink-3">{a.origin === "gurudeva" ? <span className="text-saffron">His own words</span> : a.author} · {fmt(a.added)}</span></Link></li>)}</ul></section>}
        </div>}

        {plain && d.series.length > 0 && <section className="mt-9"><div className="mb-3 flex items-baseline justify-between"><h2 className="flex items-center gap-2 text-[13px] font-semibold text-ink"><Layers size={14} />Series</h2>{d.series.length > 4 && <button onClick={() => setAllSeries(!allSeries)} className="text-[12.5px] text-ink-2 underline-offset-2 hover:text-ink hover:underline">{allSeries ? "Show fewer" : `All ${d.series.length} series`}</button>}</div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{seriesShown.map((s) => <button key={s.v} onClick={() => go({ series: s.v })} className="flex items-center gap-3 rounded-xl border border-line p-3 text-left transition hover:border-line-strong">{s.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.cover} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover object-top" />}<span className="min-w-0 flex-1"><span className="line-clamp-2 block text-[14px] font-medium leading-snug text-ink">{s.l}</span><span className="mt-0.5 block truncate text-[12px] text-ink-3">{s.n} parts{s.by ? ` · ${s.by}` : ""}</span></span><ChevronRight size={14} className="shrink-0 text-ink-3" /></button>)}</div></section>}

        {/* what is shown, and every choice made */}
        <div className="mb-3 mt-8 flex min-h-7 flex-wrap items-center gap-x-2 gap-y-2 text-[13px] text-ink-3"><span className="mr-1" aria-live="polite">{above ? <span className="font-semibold text-ink">More articles</span> : `${d.total.toLocaleString()} ${d.total === 1 ? "article" : "articles"}`}{p.q ? ` for “${p.q}”` : ""}{p.series ? ", in order" : ""}</span>
          {chips.map(([k, l]) => <button key={k} onClick={() => go({ [k]: "" })} aria-label={`Remove ${l}`} className="flex items-center gap-1.5 rounded-full bg-band py-1 pl-3 pr-2 text-[12.5px] text-ink-2 transition hover:bg-line hover:text-ink"><span className="max-w-[240px] truncate">{l}</span><X size={12} /></button>)}
          {(chips.length > 1 || (chips.length > 0 && (p.q || p.from))) && <button onClick={clear} className="px-1 text-[12.5px] underline underline-offset-2 hover:text-ink">Clear all</button>}</div>
        {bad && <p role="alert" className="mb-3 rounded-lg bg-band px-4 py-3 text-[13.5px] text-ink-2">The list could not be loaded. Please check your connection and try again.</p>}

        {d.rows.length > 0 && <div className="divide-y divide-line border-y border-line">{d.rows.filter((a) => !above?.has(a.slug)).map((a) => <Item key={a.slug} a={a} isNew={fresh.has(a.slug)} photo={authors.find((x) => x.name === a.author)?.photo} shelf={p.from} go={go} />)}</div>}
        {!d.rows.length && !busy && <Nothing from={p.from as Origin} only={!!shelf && !chips.length && !p.q} onClear={clear} />}
        {d.total > d.rows.length && !busy && <div className="mt-6 text-center"><button disabled={more} onClick={next} className="h-10 rounded-md border border-line px-5 text-[13.5px] text-ink-2 transition hover:bg-band disabled:opacity-60">{more ? "Loading…" : `Show more (${(d.total - d.rows.length).toLocaleString()} left)`}</button></div>}
      </div>
    </div>
  );
}

function Item({ a, isNew, photo, shelf, go }: { a: Hit; isNew: boolean; photo?: string | null; shelf: string; go: (o: Partial<Record<K, string>>) => void }) {
  const link = "underline-offset-2 hover:text-ink hover:underline"; const href = `/teachings/articles/${a.slug}`;
  return <article className="group grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_150px]">
    <div className="min-w-0">
      <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-ink-3">
        {a.origin === "gurudeva" ? shelf !== "gurudeva" && <button onClick={() => go({ from: "gurudeva" })} aria-label="His own words: show all"><HisWords /></button> : a.author && <button onClick={() => go({ author: a.author!, from: shelf })} className="flex items-center gap-1.5 text-ink-2 hover:text-ink">{!photo && isOrigin(a.origin) && a.author === ORIGIN_AUTHOR[a.origin] ? <ShelfPic origin={a.origin} size={20} /> : <Avatar name={a.author} photo={photo} size={20} />}{a.author}</button>}
        {a.section && <>{!(shelf === "gurudeva" && a.origin === "gurudeva") && <span aria-hidden>·</span>}<button onClick={() => go({ subject: a.section! })} className={link}>{a.section}</button></>}
        {a.series && <><span aria-hidden className="max-sm:hidden">·</span><button onClick={() => go({ series: a.series! })} className={`${link} max-sm:hidden`}>{a.series}{a.series_part ? `, part ${a.series_part}` : ""}</button></>}
        {isNew && <span className="rounded-full border border-line-strong px-2 text-[11.5px] font-medium text-ink">New</span>}
      </div>
      <Link href={href} className="block"><h2 className="text-[18px] font-semibold leading-snug tracking-[-0.01em] text-ink underline-offset-4 group-hover:underline">{a.title}</h2>{(a.summary || a.subtitle) && <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-ink-2">{a.summary || a.subtitle}</p>}</Link>
      <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-3"><FromLine a={a} />{a.date && <span>{fmt(a.date)}</span>}<span className="flex items-center gap-1"><Clock size={12} />{a.minutes} min read</span>{a.mag && <Link href={`/teachings/magazines/${a.mag_slug}/${a.issue_slug}`} className={`flex items-center gap-1 ${link}`}><Newspaper size={12} />{a.mag}{a.issue ? `, ${a.issue}` : ""}</Link>}{a.inText && <span>Found in the text</span>}{a.topics?.slice(0, 3).map((t) => <button key={t} onClick={() => go({ topic: t })} className="rounded bg-band px-1.5 py-px text-[11.5px] text-ink-2 hover:bg-line">{t}</button>)}</div>
    </div>
    {a.cover && <Link href={href} tabIndex={-1} aria-hidden className="hidden sm:block">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={a.cover} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover object-top" /></Link>}
  </article>;
}
/** An empty shelf still leads somewhere. */
function Nothing({ from, only, onClear }: { from: Origin; only: boolean; onClear: () => void }) {
  const say: Partial<Record<Origin, [string, [string, string][]]>> = {
    gurudeva: ["Articles from his lectures and books are being prepared. Until then, his words can be read and heard here.", [["/teachings/books", "Read his books"], ["/teachings/audio", "Hear his lectures"]]],
    "guru-maharaja": ["Articles by Śrīla Guru Mahārāja are being prepared.", [["/about/founder", "About Śrīla Guru Mahārāja"]]],
    devotees: ["Articles from other writers are being prepared. If you have written something about Śrīla Gurudeva, please send it to us.", [["/about/contact", "Send an article"]]],
  };
  const s = only ? say[from] : undefined;
  return <div className="rounded-2xl border border-line px-6 py-14 text-center"><p className="mx-auto max-w-md text-[14.5px] leading-relaxed text-ink-2">{s ? s[0] : "No article matches all of this."}</p><div className="mt-5 flex flex-wrap justify-center gap-2">{s ? s[1].map(([h, l]) => <Link key={h} href={h} className="inline-flex h-9 items-center rounded-md border border-line px-4 text-[13.5px] text-ink transition hover:bg-band">{l}</Link>) : <button onClick={onClear} className="h-9 rounded-md border border-line px-4 text-[13.5px] text-ink transition hover:bg-band">Show all articles</button>}</div></div>;
}
