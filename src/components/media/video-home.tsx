"use client";
/* Videos — organised by sections made in the Studio. Each section has its own design and colour.
   Calm on a phone: few videos per section on Home, rows swipe sideways, every section has its own tab. */
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, ListVideo, Play, Shuffle, X } from "lucide-react";
import type { Shelf, VCard, VSection, VideoHome } from "@/lib/video-home";
import { Stage } from "./stage";
import { Still, pic, when } from "./still";
import { T, Tiles, VideoCard } from "./cards";
import { clearWatched, readWatched, type Watched } from "./watched";
import css from "./videos.module.css";


import { watchHref } from "@/lib/video-layouts";
import { Pager, usePages } from "@/components/ui/pager";
export { watchHref };

/* ---------- Taking turns ---------- */
/** The few videos on show, and the way to the next few. `count` is how many there are in all. */
function useTurns(o: { sec?: string; list?: string }, items: VCard[], turn: number, count: number) {
  const [s, set] = useState({ turn, items, n: 0 }); const [busy, setBusy] = useState(false);
  const more = async () => { setBusy(true); try { const r = await fetch(`/api/videos/turn?${new URLSearchParams({ ...(o.list ? { list: o.list } : { sec: o.sec || "" }), turn: String(s.turn + 1) })}`); if (!r.ok) throw 0; const d = await r.json(); if (d.items?.length) set({ turn: d.turn, items: d.items, n: s.n + 1 }); } catch {} setBusy(false); };
  return { items: s.items, n: s.n, more: turn && count > items.length ? more : undefined, busy };
}
function Others({ t }: { t: ReturnType<typeof useTurns> }) {
  if (!t.more) return null;
  return <button onClick={t.more} disabled={t.busy} title="Show others" className="flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-[13px] font-medium text-ink-2 transition hover:bg-band hover:text-ink disabled:opacity-60 max-sm:size-9 max-sm:justify-center max-sm:px-0"><Shuffle key={t.n} size={14} className={t.n ? css.spin : ""} /><span className="max-sm:sr-only">Show others</span></button>;
}
const All = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="group/all flex h-9 shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-[var(--acc)] transition hover:bg-[var(--acc-tint)] max-sm:pr-0">{children}<ChevronRight size={15} className="transition group-hover/all:translate-x-0.5" /></Link>;

/* ---------- Home ---------- */
const TurnCtx = createContext(0);
export function VideoHomeView({ sections, latest, channels, stage, turn, total }: VideoHome) {
  const [shorts, setShorts] = useState<{ list: VCard[]; i: number } | null>(null);
  return (
    <TurnCtx.Provider value={turn}>
      <div className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6">
        <div className="sm:pt-4">{stage.length > 0 ? <Stage first={stage} turn={turn} total={total} /> : <h1 className="pt-6 text-[24px] font-semibold">Videos</h1>}</div>
        <div className="space-y-11 pt-9 sm:space-y-14 sm:pt-12">
          <CarryOn />
          {latest.length > 0 && <Block title="Newest" color="saffron"><Row items={latest} /></Block>}
          {!sections.length && !latest.length && <p className="py-20 text-center text-[14px] text-ink-3">Videos are being added.</p>}
          {sections.map((s) => <SectionBlock key={s.id} s={s} onShorts={(list, i) => setShorts({ list, i })} />)}
          {channels.length > 0 && !hasChannels(sections) && (
            <Block title="Our YouTube channels" color="saffron"><Channels list={channels} /></Block>)}
        </div>
        {shorts && <ShortsPlayer list={shorts.list} start={shorts.i} onClose={() => setShorts(null)} />}
      </div>
    </TurnCtx.Provider>
  );
}

/** What this visitor was watching, kept on their own device only. */
function CarryOn() {
  const [xs, set] = useState<Watched[]>([]); useEffect(() => set(readWatched().slice(0, 12)), []);
  if (!xs.length) return null;
  return (
    <section className="acc-saffron">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className={H2}>Carry on watching</h2><button onClick={() => { clearWatched(); set([]); }} className="h-9 rounded-full px-3 text-[13px] text-ink-3 hover:bg-band hover:text-ink">Clear</button></div>
      <Scroller>{xs.map((v) => <Link key={v.slug} href={watchHref(v, v.q)} className="group block w-[58vw] shrink-0 snap-start sm:w-[236px]">
        <Still v={v}>{v.seconds > 0 && <span className="absolute inset-x-0 bottom-0 h-1 bg-black/40"><span className="block h-full bg-[#ff9d5c]" style={{ width: `${Math.min(100, (v.at / v.seconds) * 100)}%` }} /></span>}</Still>
        <h3 className={T}>{v.title}</h3></Link>)}</Scroller>
    </section>);
}

const H2 = "text-[19px] font-semibold tracking-[-0.018em] text-ink sm:text-[21px]";
const hasChannels = (xs: VSection[]): boolean => xs.some((x) => x.layout === "channels" || hasChannels(x.children || []));
const hrefOf = (s: VSection) => `/teachings/videos/s/${s.slug}`;
const allOf = (s: VSection) => (s.layout === "playlists" ? `All ${s.playlists.length} playlists` : ["folder", "tabs"].includes(s.layout) ? "Open" : `All ${s.count.toLocaleString()}`);

/** A section's heading, with the way to others and to all of them; a foldable one opens and closes by its heading. */
function Block({ title, intro, color, side, children, fold = "none", depth = 0 }: { title: string; intro?: string | null; color: string; side?: React.ReactNode; children: React.ReactNode; fold?: string; depth?: number }) {
  const [open, setOpen] = useState(fold !== "closed"); const can = fold === "open" || fold === "closed";
  const head = <><h2 className={`flex items-center gap-1.5 ${depth ? "text-[16px] font-semibold tracking-[-0.01em] text-ink sm:text-[17px]" : H2}`}>{title}{can && <ChevronRight size={18} className={`text-ink-3 transition duration-300 ${open ? "rotate-90" : ""}`} />}</h2>{intro && <p className="mt-1 text-[13px] text-ink-3">{intro}</p>}</>;
  return (
    <section className={`acc-${color}`}>
      <div className={`flex items-center justify-between gap-3 ${open ? "mb-3 sm:mb-4" : ""}`}>
        {can ? <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="min-w-0 text-left">{head}</button> : <div className="min-w-0">{head}</div>}
        {open && side && <div className="-mr-3 flex shrink-0 items-center max-sm:mr-0">{side}</div>}
      </div>
      {can ? <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className="min-h-0 overflow-hidden">{children}</div></div> : children}
    </section>
  );
}

/** A section and everything inside it, in its design: a Folder shows its sub-sections one below another,
    Tabs shows them as tabs to switch between; any other design shows its videos, then its sub-sections. */
export function SectionBlock({ s, depth = 0, onShorts }: { s: VSection; depth?: number; onShorts?: (list: VCard[], i: number) => void }) {
  const turn = useContext(TurnCtx); const t = useTurns({ sec: s.slug }, s.items, turn, s.count); const own = !["playlists", "channels", "folder", "tabs"].includes(s.layout);
  if (s.layout === "tabs" && s.children.length) return <TabsBlock s={s} depth={depth} onShorts={onShorts} />;
  return (
    <Block title={s.name} intro={s.intro} color={s.color} fold={s.fold} depth={depth} side={s.layout === "channels" ? undefined : <>{own && <Others t={t} />}<All href={hrefOf(s)}>{allOf(s)}</All></>}>
      <div className="space-y-8">
        {s.layout !== "folder" && <div key={t.n}><SectionBody s={{ ...s, items: t.items }} home onShorts={(i) => onShorts?.(t.items, i)} /></div>}
        {(s.children || []).map((c) => <SectionBlock key={c.id} s={c} depth={depth + 1} onShorts={onShorts} />)}
        {s.layout === "folder" && !s.children.length && <p className="py-6 text-center text-[13px] text-ink-3">Nothing here yet.</p>}
      </div>
    </Block>);
}
/** Sub-sections as tabs beside the section's name. */
function TabsBlock({ s, depth, onShorts }: { s: VSection; depth: number; onShorts?: (list: VCard[], i: number) => void }) {
  const [i, setI] = useState(0); const c = s.children[i];
  return (
    <section className={`acc-${s.color}`}>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:mb-4">
        <h2 className={depth ? "text-[16px] font-semibold text-ink" : H2}>{s.name}</h2>
        <Segments list={s.children} at={i} onPick={setI} />
        <span className="ml-auto max-sm:hidden"><All href={hrefOf(c)}>{allOf(c)}</All></span>
      </div>
      <TabBody key={c.id} s={c} depth={depth} onShorts={onShorts} />
    </section>);
}
function Segments({ list, at, onPick }: { list: VSection[]; at: number; onPick: (i: number) => void }) {
  return <div role="tablist" className="flex max-w-full overflow-x-auto rounded-full bg-band p-0.5 [scrollbar-width:none]">{list.map((c, k) => <button key={c.id} role="tab" aria-selected={k === at} onClick={() => onPick(k)} className={`h-8 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition ${k === at ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,.14)]" : "text-ink-2 hover:text-ink"}`}>{c.name}</button>)}</div>;
}
function TabBody({ s, depth, onShorts, full = false }: { s: VSection; depth: number; onShorts?: (list: VCard[], i: number) => void; full?: boolean }) {
  return <div className="space-y-8">{!["folder", "tabs"].includes(s.layout) && <SectionBody s={s} home={!full} onShorts={(i) => onShorts?.(s.items, i)} />}{(s.children || []).map((c) => <SectionBlock key={c.id} s={c} depth={depth + 1} onShorts={onShorts} />)}</div>;
}

/** One section in its chosen design. `home` shows a few; the section's own tab shows all. */
export function SectionBody({ s, home = false, onShorts }: { s: VSection; home?: boolean; onShorts?: (i: number) => void }) {
  const q = `sec=${s.slug}`; const it = s.items;
  if (s.layout === "playlists") return home ? <PlaylistRoom list={s.playlists} /> : <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">{s.playlists.map((p) => <PlaylistCard key={p.id} s={p} />)}</div>;
  if (s.layout === "channels") return <Channels list={home ? s.playlists.slice(0, 16) : s.playlists} />;
  if (!it.length) return <p className="py-8 text-center text-[13.5px] text-ink-3">Videos are being added.</p>;
  if (!home) return s.layout === "shorts" ? <ShortsGrid items={it} /> : s.layout === "list" ? <NumberedList items={it} q={q} /> : <Grid items={it} q={q} />;
  if (s.layout === "carousel") return <Carousel items={it.slice(0, 6)} q={q} />;
  if (s.layout === "list") return <NumberedList items={it.slice(0, 6)} q={q} />;
  if (s.layout === "shorts") return <ShortsRow items={it} onOpen={(i) => onShorts?.(i)} />;
  if (s.layout === "featured") return (
    <div className={`${css.in} grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 md:grid-cols-3 xl:grid-cols-5`}>
      <Link href={watchHref(it[0], q)} className="group col-span-2 block md:row-span-2">
        <Still v={it[0]} big className="!rounded-2xl" />
        <h3 className="mt-3 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-[var(--acc)] sm:text-[20px]">{it[0].title}</h3>
        {it[0].date && <p className="mt-1 text-[13px] text-ink-3">{when(it[0].date)}</p>}
      </Link>
      {it.slice(1, 7).map((v, k) => <VideoCard key={v.slug} v={v} q={q} className={k >= 4 ? "max-xl:hidden" : k >= 2 ? "md:max-xl:hidden" : ""} />)}
    </div>);
  if (s.layout === "spotlight") return (
    <div className={`${css.in} grid gap-5 rounded-[22px] bg-[var(--acc-tint)] p-3.5 sm:p-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-7`}>
      <Link href={watchHref(it[0], q)} className="group block">
        <Still v={it[0]} big className="!rounded-2xl" />
        <h3 className="mt-3 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-[var(--acc)] sm:text-[20px]">{it[0].title}</h3>
        {it[0].date && <p className="mt-1 text-[13px] text-ink-2">{when(it[0].date)}</p>}
      </Link>
      <div className="flex flex-col gap-3 lg:justify-between lg:gap-2">{it.slice(1, 5).map((v) => <ListCard key={v.slug} v={v} q={q} />)}</div>
    </div>);
  if (s.layout === "grid") return <Tiles items={it} q={q} mobileMax={6} />;
  return <Row items={it} q={q} />;
}

function ListCard({ v, q }: { v: VCard; q: string }) {
  return (
    <Link href={watchHref(v, q)} className="group flex items-center gap-3.5">
      <Still v={v} className="w-[42%] max-w-[190px] shrink-0" />
      <span className="min-w-0"><span className="line-clamp-3 text-[14px] font-medium leading-[1.4] text-ink transition-colors group-hover:text-[var(--acc)]">{v.title}</span>{v.date && <span className="mt-1 block text-[12.5px] text-ink-2">{when(v.date)}</span>}</span>
    </Link>
  );
}
/** Swipes sideways; on a computer, arrows appear when there is more to see. */
function Scroller({ children, shift = "32%" }: { children: React.ReactNode; shift?: string }) {
  const ref = useRef<HTMLDivElement>(null); const [edge, setEdge] = useState({ l: false, r: false });
  const measure = useCallback(() => { const e = ref.current; if (e) setEdge({ l: e.scrollLeft > 8, r: e.scrollLeft + e.clientWidth < e.scrollWidth - 8 }); }, []);
  useEffect(() => { measure(); window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }, [measure]);
  const by = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: "smooth" });
  const arrow = "absolute z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-[0_6px_22px_-6px_rgba(0,0,0,.4)] transition hover:scale-105 sm:flex";
  return (
    <div className="relative">
      <div ref={ref} onScroll={measure} className={`${css.in} -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden`}>{children}</div>
      {edge.l && <button onClick={() => by(-1)} aria-label="Previous" className={`${arrow} -left-4`} style={{ top: shift }}><ChevronLeft size={20} /></button>}
      {edge.r && <button onClick={() => by(1)} aria-label="Next" className={`${arrow} -right-4`} style={{ top: shift }}><ChevronRight size={20} /></button>}
    </div>
  );
}
function Row({ items, q }: { items: VCard[]; q?: string }) { return <Scroller>{items.map((v) => <VideoCard key={v.slug} v={v} q={q} className="w-[58vw] shrink-0 snap-start sm:w-[236px]" />)}</Scroller>; }
/** Every video of a playlist, a page at a time. */
export function PagedVideos({ items, q }: { items: VCard[]; q: string }) { return <div className="pt-6"><Grid items={items} q={q} /></div>; }
function Grid({ items, q }: { items: VCard[]; q?: string }) {
  const P = usePages(items, 30, [items]);
  return <><div ref={P.top} key={P.page}><Tiles items={P.slice} q={q} /></div><Pager {...P} total={items.length} per={30} label="videos" /></>;
}
/** Playlists side by side: their names on the left, the chosen one's videos on the right. It opens on a different one every hour. */
function PlaylistRoom({ list }: { list: Shelf[] }) {
  const turn = useContext(TurnCtx); const xs = list.filter((p) => p.items.length); const [i, setI] = useState(xs.length ? turn % xs.length : 0); const p = xs[i];
  if (!p) return <p className="py-8 text-center text-[13.5px] text-ink-3">Videos are being added.</p>;
  return (
    <div className="grid gap-4 rounded-[22px] bg-[var(--acc-tint)] p-3.5 sm:p-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-7">
      <div role="tablist" aria-label="Playlists" className="flex gap-1.5 max-lg:-mx-3.5 max-lg:overflow-x-auto max-lg:px-3.5 max-lg:[scrollbar-width:none] lg:flex-col lg:gap-0.5">
        {xs.map((x, k) => <button key={x.id} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={`flex shrink-0 items-center justify-between gap-4 rounded-xl px-3.5 text-left text-[14px] font-medium transition max-lg:h-9 max-lg:rounded-full lg:py-[11px] ${k === i ? "bg-[var(--acc)] text-white" : "text-ink hover:bg-[var(--acc-soft)] max-lg:bg-white"}`}>{x.name}<span className={`text-[12.5px] font-normal tabular-nums ${k === i ? "text-white/80" : "text-ink-3"}`}>{x.count}</span></button>)}
      </div>
      <Playlist key={p.id} p={p} />
    </div>);
}
function Playlist({ p }: { p: Shelf }) {
  const t = useTurns({ list: p.id }, p.items, useContext(TurnCtx), p.count); const q = `list=${p.id}`;
  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-center gap-1"><h3 className="mr-auto min-w-0 truncate text-[16.5px] font-semibold tracking-[-0.01em] text-ink">{p.name}</h3><Others t={t} /><All href={`/teachings/videos/list/${p.id}`}>All {p.count}</All></div>
      <div key={t.n} className={`${css.in} grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4`}>{t.items.map((v) => <VideoCard key={v.slug} v={v} q={q} />)}</div>
    </div>);
}
function PlaylistCard({ s, className = "" }: { s: Shelf; className?: string }) {
  const first = s.items[0];
  return (
    <Link href={`/teachings/videos/list/${s.id}`} className={`group block ${className}`}>
      <span className="relative block pt-2.5">
        <span aria-hidden className="absolute inset-x-5 top-0 h-4 rounded-t-xl bg-[var(--acc)] opacity-20 transition-transform duration-300 group-hover:-translate-y-0.5" /><span aria-hidden className="absolute inset-x-2.5 top-[5px] h-4 rounded-t-xl bg-[var(--acc)] opacity-40" />
        {first ? <Still v={{ ...first, seconds: 0, fresh: false }}><span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-[11.5px] font-medium text-white"><ListVideo size={13} />{s.count} videos</span></Still> : <span className="block aspect-video rounded-xl bg-band" />}
      </span>
      <span className="mt-2.5 line-clamp-2 block text-[15px] font-medium leading-snug text-ink group-hover:text-[var(--acc)]">{s.name}</span>
    </Link>
  );
}
const channelUrl = (c: Shelf) => c.url || (c.ref ? `https://www.youtube.com/channel/${c.ref}?sub_confirmation=1` : "https://www.youtube.com");
const Channels = ({ list }: { list: Shelf[] }) => <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <ChannelChip key={c.id} c={c} />)}</div>;
export function ChannelChip({ c }: { c: Shelf }) {
  return (
    <a href={channelUrl(c)} target="_blank" rel="noopener" className="group flex items-center gap-4 rounded-2xl border border-line p-3.5 transition hover:border-[var(--acc)] hover:bg-[var(--acc-tint)]">
      {c.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={c.avatar} alt="" loading="lazy" className="size-14 shrink-0 rounded-full object-cover" /> : <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-band text-ink-3"><Play size={20} /></span>}
      <span className="min-w-0 flex-1"><span className="line-clamp-2 block text-[14.5px] font-medium leading-snug text-ink">{c.name}</span><span className="mt-0.5 block text-[12.5px] text-ink-3">Channel on YouTube</span></span>
      <ExternalLink size={15} className="shrink-0 text-ink-3 transition group-hover:text-[var(--acc)]" />
    </a>
  );
}

/** Big slides that change by themselves; arrows and dots to choose. */
function Carousel({ items, q }: { items: VCard[]; q: string }) {
  const [i, setI] = useState(0); const [hold, setHold] = useState(false);
  useEffect(() => { if (hold || items.length < 2) return; const t = setInterval(() => setI((x) => (x + 1) % items.length), 6000); return () => clearInterval(t); }, [hold, items.length]);
  return (
    <div className="relative overflow-hidden rounded-[22px] bg-[#15100e]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>{items.map((v) => (
        <Link key={v.slug} href={watchHref(v, q)} className="group grid w-full shrink-0 items-center gap-4 p-3.5 pb-9 sm:p-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-9">
          <Still v={v} big className="!rounded-2xl" />
          <span className="block text-white"><span className="line-clamp-3 text-[18px] font-semibold leading-snug tracking-[-0.012em] sm:text-[24px]">{v.title}</span>{v.date && <span className="mt-2 block text-[13px] text-white/65">{when(v.date)}</span>}</span>
        </Link>))}</div>
      {items.length > 1 && <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">{items.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-white" : "w-1.5 bg-white/50"}`} />)}</div>}
    </div>
  );
}
/** A neat numbered list, like a playlist. */
function NumberedList({ items, q }: { items: VCard[]; q: string }) {
  const P = usePages(items, 30, [items]);
  return (
    <>
      <div ref={P.top} /><ol className={`${css.in} grid gap-x-8 gap-y-3 lg:grid-cols-2`}>{P.slice.map((v, j) => <li key={v.slug} className="flex items-center gap-2"><span className="w-8 shrink-0 text-center text-[14px] tabular-nums text-ink-3">{P.from + j + 1}</span><div className="min-w-0 flex-1"><ListCard v={v} q={q} /></div></li>)}</ol>
      <Pager {...P} total={items.length} per={30} label="videos" />
    </>
  );
}

/* ---------- Shorts ---------- */
function ShortCard({ v, onClick }: { v: VCard; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group block w-full text-left">
      <span className="relative block overflow-hidden rounded-2xl bg-band">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pic(v.yt, "hqdefault")} alt="" loading="lazy" className="aspect-[9/16] w-full object-cover transition duration-500 group-hover:scale-[1.05]" />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-10"><span className="line-clamp-3 text-[12.5px] font-medium leading-snug text-white">{v.title}</span></span>
      </span>
    </button>
  );
}
function ShortsRow({ items, onOpen }: { items: VCard[]; onOpen: (i: number) => void }) {
  return <Scroller shift="48%">{items.map((v, i) => <div key={v.slug} className="w-[36vw] shrink-0 snap-start sm:w-[164px]"><ShortCard v={v} onClick={() => onOpen(i)} /></div>)}</Scroller>;
}
function ShortsGrid({ items }: { items: VCard[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return <><div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3 lg:grid-cols-7 xl:grid-cols-8">{items.map((v, i) => <ShortCard key={v.slug} v={v} onClick={() => setOpen(i)} />)}</div>{open !== null && <ShortsPlayer list={items} start={open} onClose={() => setOpen(null)} />}</>;
}
function ShortsPlayer({ list, start, onClose }: { list: VCard[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start); const v = list[i];
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowDown" || e.key === "ArrowRight") setI((x) => Math.min(list.length - 1, x + 1)); if (e.key === "ArrowUp" || e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1)); }; document.addEventListener("keydown", k); document.body.style.overflow = "hidden"; return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; }; }, [list.length, onClose]);
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3" onClick={onClose}>
      <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"><X size={22} /></button>
      <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous" className="hidden size-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-30 sm:flex"><ChevronLeft size={24} /></button>
        <div className="w-[min(92vw,calc((100svh-130px)*9/16))]">
          <div className="aspect-[9/16] overflow-hidden rounded-2xl bg-black"><iframe key={v.yt} src={`https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0`} title={v.title} className="h-full w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
          <p className="mt-2 line-clamp-2 text-center text-[14px] text-white">{v.title}</p>
          <p className="text-center text-[12px] text-white/60">{i + 1} / {list.length}</p>
          <div className="mt-2 flex justify-center gap-3 sm:hidden"><button onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="rounded-full bg-white/15 px-5 py-2 text-[14px] text-white disabled:opacity-30">Previous</button><button onClick={() => setI(Math.min(list.length - 1, i + 1))} disabled={i === list.length - 1} className="rounded-full bg-white/15 px-5 py-2 text-[14px] text-white disabled:opacity-30">Next</button></div>
        </div>
        <button onClick={() => setI(Math.min(list.length - 1, i + 1))} disabled={i === list.length - 1} aria-label="Next" className="hidden size-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 disabled:opacity-30 sm:flex"><ChevronRight size={24} /></button>
      </div>
    </div>
  );
}
