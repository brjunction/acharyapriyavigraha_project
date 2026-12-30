"use client";
import Link from "next/link";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CalendarDays, LayoutGrid, MapPin, Search, X } from "lucide-react";
import { fold } from "@/lib/content/text";
import { AFTER, CHAPTERS, FIRST, OLD, type Collection, type Group, type GroupId, type Smriti } from "./model";
import { DiaryCard, Items, LetterCard } from "./pieces";
import s from "./smriti.module.css";

type By = "kind" | "year" | "place";
type Block = { g: Group; items: Smriti[]; total: number };
type Part = { id: string; title: string; sub?: string; blocks: Block[]; n: number; /** its heading in the list at the side */ under: string };
const BY: { id: By; name: string; I: typeof MapPin }[] = [{ id: "kind", name: "By kind", I: LayoutGrid }, { id: "year", name: "By year", I: CalendarDays }, { id: "place", name: "By place", I: MapPin }];
const slug = (t: string) => fold(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = (n: number) => n.toLocaleString("en");
const chapterOf = (id: GroupId) => CHAPTERS.find((c) => c.parts.some(([k]) => k === id))?.title || "";
const smooth = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
/* eslint-disable @next/next/no-img-element */

/** Smṛti Bhavan: every remembrance of Śrīla Gurudeva in one place, by kind, by year or by place, with one search over all. */
export function SmritiPage({ data }: { data: Collection }) {
  const [full, setFull] = useState<Group[] | null>(null); const [failed, setFailed] = useState(false); const asked = useRef(false);
  const [by, setBy] = useState<By>("kind"); const [q, setQ] = useState(""); const dq = useDeferredValue(q); const [open, setOpen] = useState<Record<string, boolean>>({}); const [at, setAt] = useState("");
  const bar = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), chips = useRef<HTMLUListElement>(null), aim = useRef<string | null>(null);
  const load = useCallback(() => { if (asked.current) return; asked.current = true; setFailed(false); fetch("/api/smriti").then((r) => (r.ok ? r.json() : Promise.reject())).then(setFull).catch(() => { asked.current = false; setFailed(true); }); }, []);
  const groups = full || data.groups; const words = useMemo(() => fold(dq).split(" ").filter(Boolean), [dq]); const seeking = words.length > 0; const waiting = !full && (by !== "kind" || seeking);

  const index = useMemo(() => (full || []).map((g) => g.items.map((e) => fold(`${e.t} ${e.s || ""} ${e.q || ""} ${g.title} ${e.p || ""} ${e.y && e.y !== AFTER ? e.y : ""}`))), [full]);
  const parts = useMemo<Part[]>(() => {
    if (waiting) return [];
    const kept: Block[] = groups.map((g, k) => { const items = seeking ? g.items.filter((_, i) => words.every((w) => index[k][i].includes(w))) : g.items; return { g, items, total: seeking || by !== "kind" ? items.length : g.total }; }).filter((b) => b.items.length);
    if (by === "kind") return kept.map((b) => ({ id: b.g.id, title: b.g.title, blocks: [b], n: b.total, under: chapterOf(b.g.id) }));
    const heaps = new Map<string | number, Block[]>();
    // his life comes first in a year; the photographs of it follow
    for (const b of [...kept].sort((a, c) => Number(c.g.id === "life") - Number(a.g.id === "life"))) { const own = new Map<string | number, Smriti[]>(); for (const e of b.items) { const v = by === "year" ? e.y : e.p; if (v) own.set(v, [...(own.get(v) || []), e]); } own.forEach((items, v) => heaps.set(v, [...(heaps.get(v) || []), { g: b.g, items, total: items.length }])); }
    const count = (bs: Block[]) => bs.reduce((n, b) => n + b.items.length, 0);
    if (by === "year") return [...heaps].sort((a, b) => Number(a[0]) - Number(b[0])).map(([y, blocks]) => { const era = data.eras.find((x) => Number(y) >= x.from && Number(y) <= x.to)?.title || ""; return y === AFTER ? { id: "after", title: "After 9 February 1996", sub: "Offered and told in his memory", blocks, n: count(blocks), under: "In his memory" } : { id: String(y), title: String(y), sub: era, blocks, n: count(blocks), under: era }; });
    return [...heaps].map(([p, blocks]) => ({ id: slug(String(p)), title: String(p), blocks, n: count(blocks), under: "" })).sort((a, b) => b.n - a.n || a.title.localeCompare(b.title));
  }, [by, data.eras, groups, index, seeking, waiting, words]);
  const hits = parts.reduce((n, p) => n + p.n, 0); const without = by !== "kind" && !waiting ? groups.reduce((n, g) => n + g.items.filter((e) => !(by === "year" ? e.y : e.p)).length, 0) : 0;

  const jump = useCallback((id: string, how: ScrollBehavior = smooth()) => document.getElementById(id)?.scrollIntoView({ behavior: how, block: "start" }), []);
  /** The address keeps the arrangement and the part, so that it can be sent to somebody. */
  const read = useCallback(() => {
    const u = new URLSearchParams(location.search), v = u.get("by"), h = decodeURIComponent(location.hash.slice(1)); const next: By = v === "year" || v === "place" ? v : "kind"; setBy(next); if (next !== "kind") load();
    aim.current = next === "kind" ? OLD[h] || h || null : h || null; if (next === "kind" && aim.current) requestAnimationFrame(() => aim.current && jump(aim.current, "auto"));
  }, [jump, load]);
  useEffect(() => { queueMicrotask(read); addEventListener("popstate", read); addEventListener("hashchange", read); return () => { removeEventListener("popstate", read); removeEventListener("hashchange", read); }; }, [read]);
  useEffect(() => { if (by !== "kind" && parts.length && aim.current) { const a = aim.current; aim.current = null; requestAnimationFrame(() => jump(a, "auto")); } }, [by, parts, jump]);
  /** After another arrangement or a new word the results begin just below the search. */
  const top = () => { const y = bar.current!.parentElement!.getBoundingClientRect().top - (innerWidth < 640 ? 52 : 58); if (y < -30) scrollTo({ top: scrollY + y, behavior: "instant" as ScrollBehavior }); };
  const arrange = (v: By) => { if (v === by) return; load(); history.pushState(history.state, "", v === "kind" ? location.pathname : `${location.pathname}?by=${v}`); setBy(v); setAt(""); top(); };
  const go = (id: string) => { history.replaceState(history.state, "", `${location.pathname}${location.search}#${id}`); setAt(id); jump(id); };

  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((x) => x.isIntersecting && setAt(x.target.id)), { rootMargin: "-170px 0px -62% 0px" }); document.querySelectorAll("[data-part]").forEach((e) => io.observe(e)); return () => io.disconnect(); }, [parts]);
  useEffect(() => { const c = chips.current?.querySelector<HTMLElement>("[aria-current=true]"); if (c && chips.current) chips.current.scrollTo({ left: c.offsetLeft - 48, behavior: "smooth" }); }, [at]);
  const side = useMemo(() => { const m: { title: string; parts: Part[] }[] = []; for (const p of parts) { const l = m[m.length - 1]; if (l && l.title === p.under) l.parts.push(p); else m.push({ title: p.under, parts: [p] }); } return m; }, [parts]);
  const front = by === "kind" && !seeking;

  return (
    <div className={s.page}>
      <div className={s.top}>
        <header className="mx-auto max-w-[1240px] px-4 pt-7 sm:px-8 sm:pt-9">
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.015em] text-ink sm:text-[36px]">Smṛti Bhavan</h1>
          <p className="mt-1.5 max-w-[620px] text-[15px] leading-relaxed text-ink-2 sm:text-[15.5px]">Every remembrance of Śrīla Gurudeva, kept in one place.</p>
        </header>
      </div>
      <div>
        <div ref={bar} className={s.bar}>
          <div className="mx-auto flex max-w-[1240px] flex-col-reverse gap-2.5 px-4 sm:px-8 md:flex-row md:items-center md:justify-between md:gap-6">
            <label className="relative block w-full md:max-w-[600px]"><span className="sr-only">Search in Smṛti Bhavan</span><Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" /><input ref={field} value={q} onFocus={load} onChange={(e) => { load(); setQ(e.target.value); top(); }} onKeyDown={(e) => e.key === "Escape" && setQ("")} type="search" placeholder="Search a name, place or year" className={s.field} />{q && <button onClick={() => { setQ(""); field.current?.focus(); }} aria-label="Clear the search" className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:text-saffron"><X size={17} /></button>}</label>
            <div role="group" aria-label="Arrange" className={s.seg}>{BY.map(({ id, name, I }) => <button key={id} aria-pressed={by === id} onPointerEnter={load} onClick={() => arrange(id)}><I size={15} strokeWidth={1.9} aria-hidden />{name}</button>)}</div>
          </div>
          {!front && parts.length > 1 && <ul ref={chips} className={`no-scrollbar ${s.chips}`}>{parts.map((p) => <li key={p.id}><button aria-current={at === p.id} onClick={() => go(p.id)}>{p.title} <span>{num(p.n)}</span></button></li>)}</ul>}
        </div>

        {front && <>
          <div className={s.ribbon} aria-label="Photographs of Śrīla Gurudeva" role="group"><div className={s.reel}>{[0, 1].map((k) => <ul key={k} aria-hidden={k === 1 || undefined}>{data.ribbon.map((p, i) => <li key={p.img} style={{ "--r": p.r } as React.CSSProperties}><Link href={p.h} prefetch={false} tabIndex={k ? -1 : undefined}><img src={p.img} alt={k ? "" : p.alt} loading={i < 9 && !k ? "eager" : "lazy"} draggable={false} /></Link></li>)}</ul>)}</div></div>
          <nav aria-label="What is kept here" className="mx-auto max-w-[1240px] px-4 pb-4 pt-8 sm:px-8 sm:pt-10"><ul className="grid gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {CHAPTERS.map((c) => { const ps = c.parts.filter(([id]) => data.groups.some((g) => g.id === id)); if (!ps.length) return null; return (
              <li key={c.title} className={s.chapter}>
                <div className="flex min-w-0 flex-1 flex-col py-4 pl-[18px] pr-3"><h2><button onClick={() => go(ps[0][0])} className="text-left text-[16.5px] font-semibold leading-snug text-ink after:absolute after:inset-0">{c.title}</button></h2><p className="mt-1 text-[13px] leading-snug text-ink-2">{c.line}</p>
                  <p className="relative mt-auto flex flex-wrap gap-x-3.5 pt-3">{ps.map(([id, name]) => <button key={id} onClick={() => go(id)} className={s.part}>{name}</button>)}</p></div>
                <img src={c.img} alt="" style={{ aspectRatio: c.r }} />
              </li>); })}
          </ul></nav>
        </>}

        <p aria-live="polite" className="sr-only">{seeking && !waiting ? `${hits} found` : ""}</p>
        <div className={`mx-auto max-w-[1240px] px-4 pb-20 sm:px-8 ${front ? "pt-8" : "pt-6"} lg:grid lg:grid-cols-[212px_minmax(0,1fr)] lg:gap-12`}>
          <nav aria-label={by === "year" ? "Years" : by === "place" ? "Places" : "Kinds"} className="hidden lg:block"><div className={`no-scrollbar ${s.side} ${by === "year" ? s.years : ""}`}>{side.map((x, k) => <div key={x.title + k}>{by === "year" && x.title && <p>{x.title}</p>}<ul>{x.parts.map((p) => <li key={p.id} className={p.id === "after" ? "col-span-3" : ""}><button aria-current={at === p.id} onClick={() => go(p.id)}><span className="truncate">{p.id === "after" ? "After 1996" : p.title}</span>{by !== "year" && <small>{num(p.n)}</small>}</button></li>)}</ul></div>)}</div></nav>
          <div className="min-w-0">
            {waiting && (failed ? <p className="py-14 text-[15px] text-ink-2">The list did not load. <button onClick={load} className="font-medium text-saffron underline underline-offset-4">Try again</button></p> : <div aria-label="Loading" className={s.wait}>{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>)}
            {seeking && !waiting && hits > 0 && <p className="mb-7 text-[14px] text-ink-2">{num(hits)} found for “{dq.trim()}”</p>}
            <div className={front ? "space-y-11" : "space-y-14"}>{parts.map((p, k) => { const first = front && p.under !== parts[k - 1]?.under && p.under !== p.title; const lead = CHAPTERS.find((c) => c.title === p.under); return (<div key={p.id} className={front && k > 0 && p.under !== parts[k - 1].under ? s.apart : undefined}>
              {first && <header className="mb-7"><h2 className="text-[23px] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-[25px]">{p.under}</h2><p className="mt-1 text-[14px] text-ink-2">{lead?.line}</p></header>}
              <section id={p.id} data-part data-chips={!front || undefined} aria-labelledby={`h-${p.id}`} className={s.section}>
                <div className={s.head} data-small={front && p.under !== p.title || undefined}><h2 id={`h-${p.id}`}>{p.title}{by === "kind" && <span>{num(p.n)}</span>}{p.sub && <span>{p.sub}</span>}</h2>{by === "kind" && <Link href={p.blocks[0].g.href} className={s.all}>{p.blocks[0].g.all}<ArrowRight size={14} /></Link>}</div>
                <div className="space-y-8">{p.blocks.map((b) => { const n = by === "kind" ? (seeking ? Math.max(12, FIRST[b.g.layout]) : FIRST[b.g.layout]) : b.g.layout === "photos" ? 12 : 6; const k = `${by}-${p.id}-${b.g.id}`; const rest = open[k] ? 0 : (by === "kind" && !full && b.g.id !== "films" ? b.g.total : b.items.length) - n; const all = open[k] || (rest <= 2 && rest > 0 && !!full); return (
                  <div key={b.g.id}>
                    {by !== "kind" && <h3 className={s.kind}>{b.g.title}<span>{num(b.items.length)}</span></h3>}
                    {by === "kind" && b.g.note && <p className="-mt-1 mb-4 text-[13px] text-ink-3">{b.g.note}</p>}
                    {front && b.g.layout === "diary" ? <DiaryCard items={b.items.slice(0, n)} /> : front && b.g.layout === "letters" ? <LetterCard items={all ? b.items : b.items.slice(0, n)} /> : <Items layout={b.g.layout === "quotes" && !front ? "voices" : b.g.layout} title={b.g.title} items={all ? b.items : b.items.slice(0, n)} />}
                    {rest > 0 && !all && !(front && b.g.layout === "diary") && <button onClick={() => { load(); setOpen((o) => ({ ...o, [k]: true })); }} className={s.more}>Show all {num(rest + n)}</button>}
                    {b.g.id === "photographs" && front && <ul className={s.albums}>{data.albums.map((a) => <li key={a.slug}><Link href={`/gurudeva/gallery/${a.slug}`} prefetch={false}>{a.title} <span>{a.n}</span></Link></li>)}</ul>}
                  </div>); })}</div>
              </section></div>); })}</div>
            {!waiting && !seeking && without > 0 && <p className="mt-14 border-t border-line pt-5 text-[13.5px] text-ink-3">{num(without)} more have no {by} written yet. They are <button onClick={() => arrange("kind")} className="text-saffron hover:underline">under By kind</button>.</p>}
            {!waiting && seeking && !hits && <div className="py-12"><p className="text-[16px] text-ink">Nothing here matches “{q.trim()}”.</p><p className="mt-1 text-[14px] text-ink-2">Try fewer letters. Names can be typed without marks, for example “gopal”.</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
