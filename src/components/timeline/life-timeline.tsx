"use client";
/* The life timeline.
   1. Five tall pictures, one for each chapter of his life; the one under the pointer opens. They lead to the chapters.
   2. Each chapter is read along a golden line that fills as one scrolls. On a laptop a stage stands beside it: the year
      turns like a counter, and the photograph (whole, never cropped) or the words of that moment appear.
      On a phone every moment carries its own picture.
   3. After the travelling years, a map with a line from Bhubaneswar to each country, year by year.
   Under each year stand the countries he visited in it.
   Advanced (year-by-year.tsx) lists the same life as a record: a true scale of the years, search and filters.
   Everything shown comes from the Studio (moments, chapters, countries). ← → step through the moments. */
import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Globe2, Link2, MapPin, Search, X } from "lucide-react";
import { KINDS, eraOf, kindOf, when, type Countries, type Era, type LifeEvent } from "@/lib/content/timeline-shared";
import { VMask } from "@/components/motifs";
import { TravelMap } from "./travel-map";
import { YearByYear } from "./year-by-year";
import s from "./timeline.module.css";

export const fold = (t: string) => t.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase();
export const span = (e: Era) => (e.year_from === e.year_to ? `${e.year_from}` : `${e.year_from}–${e.year_to}`);
const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const nth = (i: number) => WORDS[i] || String(i + 1);
export const tOf = (e: LifeEvent) => e.year * 372 + ((e.month || 1) - 1) * 31 + (e.month && e.day ? e.day : 1) + (!e.month && e.position ? 371 : 0); // no month but a position: after the dated moments of its year
/** Where the face is, so that a tall panel never cuts it. */
const FOCUS: Record<string, string> = { "/photos/gallery/large/29.webp": "52% 40%", "/photos/gallery/large/40.webp": "52% 3%", "/photos/gallery/large/120.webp": "84% 50%", "/photos/gallery/large/119.webp": "50% 9%", "/photos/gurudeva-marigold.webp": "50% 17%" };
/** The university photograph has worn edges: its panel comes closer. */
const CLOSER: Record<string, string> = { "/photos/gallery/large/29.webp": "1.42" };
/** A title written as a quotation is shown on the stage as his, or Śrīla Prabhupāda’s, words. */
const quoted = (e: LifeEvent) => /^“.+”$/.test(e.title.trim());
const speaker = (e: LifeEvent) => e.people[0] || "Śrīla Gurudeva";
/** What stands on the stage beside a moment. */
const stageKey = (e: LifeEvent) => (e.image ? e.image : quoted(e) ? `q-${e.id}` : "chapter");

type Chapter = { era: Era | null; items: { e: LifeEvent; i: number }[] };
type Props = { eras: Era[]; events: LifeEvent[]; recordings: Record<number, number>; countries: Countries };

/** Simple (reading his life) or Advanced (the record, with search and filters). The choice is remembered. */
export function LifeTimeline(p: Props) {
  const [adv, setAdv] = useState(false);
  useEffect(() => { try { setAdv(localStorage.getItem("tj_tl_adv") === "1" && !location.hash.startsWith("#m-")); } catch {} }, []);
  const mode = (v: boolean) => { setAdv(v); window.scrollTo({ top: 0 }); try { localStorage.setItem("tj_tl_adv", v ? "1" : "0"); } catch {} };
  const all = useMemo(() => [...p.events].sort((a, b) => tOf(a) - tOf(b) || a.position - b.position), [p.events]);
  if (!all.length) return <p className="py-20 text-center text-[15px] text-ink-3">The moments of his life are being added.</p>;
  const head = (find?: () => void) => (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[25px] font-semibold leading-tight text-[#2b1a10] sm:text-[30px]">The life of Śrīla Gurudeva</h1>
        <p className="mt-1 text-[13.5px] leading-snug text-ink-2 sm:text-[14.5px]">Śrī Śrīmad Gour Govinda Swāmī, <span className="tabular-nums">{all[0].year}–{all[all.length - 1].year}</span></p>
      </div>
      <div className={s.tools}>
        {find && <button onClick={find} className={s.find} aria-label="Find a moment"><Search size={15} aria-hidden /><span>Find a moment</span></button>}
        <div className={s.switch} role="group" aria-label="View">{([[false, "Simple"], [true, "Advanced"]] as const).map(([v, l]) => <button key={l} onClick={() => mode(v)} aria-pressed={adv === v}>{l}</button>)}</div>
      </div>
    </div>);
  return adv ? <YearByYear {...p} events={all} head={head()} /> : <Reading {...p} events={all} head={head} />;
}

function Reading({ eras, events: all, countries, head }: Props & { head: (find: () => void) => React.ReactNode }) {
  const chapters = useMemo(() => {
    const out: Chapter[] = [];
    all.forEach((e, i) => { const era = eraOf(eras, e.year); const last = out[out.length - 1]; if (last && last.era?.id === era?.id) last.items.push({ e, i }); else out.push({ era, items: [{ e, i }] }); });
    return out;
  }, [all, eras]);
  const named = chapters.filter((c) => c.era);
  const [cur, setCur] = useState(0); const [find, setFind] = useState(false); const [past, setPast] = useState(false);
  const root = useRef<HTMLDivElement>(null); const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const at = Math.max(0, chapters.findIndex((c) => c.items.some((x) => x.i === cur)));
  // The map follows the chapter in which most of the travelling was done.
  const mapAfter = useMemo(() => { const ys = Object.keys(countries).map(Number); if (!ys.length) return -1; let best = -1, n = 0; chapters.forEach((c, k) => { const m = c.era ? ys.filter((y) => y >= c.era!.year_from && y <= c.era!.year_to).length : 0; if (m > n) { n = m; best = k; } }); return best < 0 ? chapters.length - 1 : best; }, [countries, chapters]);

  // One reading of the scroll: which moment stands at the reading line, and how far each golden line has come.
  useEffect(() => {
    const el = root.current; if (!el) return; let raf = 0;
    const read = () => {
      raf = 0; const h = window.innerHeight, focus = h * (window.innerWidth >= 1024 ? 0.44 : 0.5);
      let now = 0; el.querySelectorAll<HTMLElement>("[data-ev]").forEach((x) => { if (x.getBoundingClientRect().top <= focus) now = Number(x.dataset.ev); });
      setCur(now);
      el.querySelectorAll<HTMLElement>("[data-line]").forEach((x) => { const r = x.getBoundingClientRect(); x.style.setProperty("--fill", String(Math.min(1, Math.max(0, (focus - r.top) / Math.max(1, r.height))))); });
      const first = el.querySelector("[data-start]"); if (first) setPast(first.getBoundingClientRect().top < 130);
      // the thin line under the chapters
      const bar = el.querySelector<HTMLElement>("[data-bar]"); if (bar) el.querySelectorAll<HTMLElement>("[data-chapter]").forEach((x, k) => { const r = x.getBoundingClientRect(); bar.style.setProperty(`--c${k}`, String(Math.min(1, Math.max(0, (focus - r.top) / Math.max(1, r.height))))); });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [all]);
  useEffect(() => {
    const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.setAttribute("data-seen", ""); io.unobserve(x.target); } }), { rootMargin: "0px 0px -10% 0px" });
    root.current?.querySelectorAll("[data-in]").forEach((x) => io.observe(x)); return () => io.disconnect();
  }, [all]);

  const go = useCallback((i: number, smooth = true) => {
    const e = all[Math.max(0, Math.min(all.length - 1, i))]; const el = e && document.getElementById(`m-${e.slug}`); if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const line = () => window.innerHeight * (window.innerWidth >= 1024 ? 0.34 : 0.2);
    const step = (b: ScrollBehavior) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - line(), behavior: b });
    step(smooth && !calm ? "smooth" : "auto");
    // pictures that arrive on the way move the page: settle once more where the moment now stands
    clearTimeout(settle.current); let left = 4, was = -1;
    const check = () => { const y = window.scrollY; if (y === was) { if (Math.abs(el.getBoundingClientRect().top - line()) > 30 && --left > 0) step("auto"); else return; } was = y; settle.current = setTimeout(check, 180); };
    settle.current = setTimeout(check, 400);
    const stop = () => clearTimeout(settle.current); ["wheel", "touchstart"].forEach((n) => window.addEventListener(n, stop, { once: true, passive: true }));
  }, [all]);
  const toChapter = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  // A shared link (#m-slug) opens at its moment.
  useEffect(() => { const h = decodeURIComponent(location.hash.slice(1)); const i = all.findIndex((e) => `m-${e.slug}` === h); if (i >= 0) { const t = setTimeout(() => go(i, false), 200); return () => clearTimeout(t); } }, []); // eslint-disable-line
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (find || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.("input,textarea,select,[contenteditable],[data-years]")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(past ? cur + 1 : 0); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [cur, go, find, past]);

  const now = all[cur] || all[0];

  return (
    <div ref={root} className={s.page}>
      <header className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 sm:pt-7">
        {head(() => setFind(true))}
        <Doors chapters={named} onOpen={(c) => toChapter(`c-${c.era!.id}`)} />
      </header>

      {/* Where one is: the chapters on a laptop, the year and chapter on a phone */}
      <div data-bar className={s.bar} data-on={past ? "" : undefined}>
        <div className="mx-auto flex max-w-[1320px] items-center gap-3 px-4 sm:px-6">
          <nav aria-label="Chapters" className={s.rail}>
            {chapters.map((c, k) => c.era && (
              <button key={c.era.id} onClick={() => toChapter(`c-${c.era!.id}`)} aria-current={k === at && past ? "true" : undefined} className={s.seg} style={{ "--p": `var(--c${k}, 0)` } as CSSProperties}>
                <span className="truncate">{c.era.title}</span><span className={s.segYears}>{span(c.era)}</span></button>))}
          </nav>
          <button onClick={() => setFind(true)} className={s.whereabouts} aria-label="Find a moment"><span className="text-[17px] font-semibold tabular-nums text-saffron">{now.year}</span><span className="min-w-0 truncate text-[13px] text-ink-2">{chapters[at]?.era?.title}</span></button>
          <button onClick={() => setFind(true)} aria-label="Find a moment" className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-2 transition hover:bg-[#f7ece0] hover:text-saffron"><Search size={16} /></button>
        </div>
        <span aria-hidden className={s.whole} style={{ "--p": all.length > 1 ? cur / (all.length - 1) : 1 } as CSSProperties} />
      </div>

      <div data-start>
        {chapters.map((c, k) => (
          <div key={c.era?.id || `x${k}`}>
            <ChapterView c={c} n={named.indexOf(c)} k={k} cur={cur} countries={countries} go={go} />
            {k === mapAfter && <TravelMap countries={countries} />}
          </div>))}
      </div>

      <nav aria-label="Go on" className="mx-auto max-w-[1320px] px-4 pb-20 pt-4 sm:px-6">
        <div className={s.onward}>{[["/gurudeva/smriti-bhavan", "Smṛti Bhavan", "Walk through the house of his remembrance"], ["/gurudeva/diaries", "His Devotional Diary", "Read his prayers to Śrī Gopāl Jiu"], ["/gurudeva/gallery", "Gallery", "See the photographs of his life"]].map(([h, t, d]) => (
          <Link key={h} href={h} className="group"><span className="flex items-center gap-1.5 text-[15.5px] font-semibold text-ink group-hover:text-saffron">{t}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></span><span className="mt-0.5 block text-[13.5px] text-ink-2">{d}</span></Link>))}</div>
      </nav>

      {find && <Finder all={all} chapters={chapters} onClose={() => setFind(false)} onPick={(i) => { setFind(false); setTimeout(() => go(i), 30); }} />}
    </div>
  );
}

/** The chapters as five tall pictures. On a phone they lie one below the other. */
function Doors({ chapters, onOpen }: { chapters: Chapter[]; onOpen: (c: Chapter) => void }) {
  const rest = Math.min(3, chapters.length - 1); const [open, setOpen] = useState(rest); // open before one touches it: his preaching years
  return (
    <div className={s.doors} onMouseLeave={() => setOpen(rest)}>
      {chapters.map((c, k) => { const e = c.era!; return (
        <button key={e.id} data-open={k === open ? "" : undefined} onMouseEnter={() => setOpen(k)} onFocus={() => setOpen(k)} onClick={() => onOpen(c)} className={s.door} style={{ "--k": k } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {e.image ? <img src={e.image} alt="" style={{ objectPosition: FOCUS[e.image] || "50% 12%", "--z": CLOSER[e.image] || "1" } as CSSProperties} /> : <VMask name="mandala-saffron" className={s.doorMandala} />}
          <span className={s.doorText}>
            <span className={s.doorYears}>{span(e)}</span>
            <span className={s.doorTitle}>{e.title}</span>
            <span className={s.doorMore}><span>{e.summary || e.subtitle}</span></span>
          </span>
        </button>); })}
    </div>
  );
}

function ChapterView({ c, n, k, cur, countries, go }: { c: Chapter; n: number; k: number; cur: number; countries: Countries; go: (i: number) => void }) {
  const first = c.items[0].i, last = c.items[c.items.length - 1].i; const here = Math.min(last, Math.max(first, cur)); const now = c.items[here - first].e;
  const era = c.era;
  // The years of the line: those with a moment, and those in which he travelled.
  const years = [...new Set([...c.items.map((x) => x.e.year), ...(era ? Object.keys(countries).map(Number).filter((y) => y >= era.year_from && y <= era.year_to) : [])])].sort((a, b) => a - b);
  return (
    <section id={era ? `c-${era.id}` : undefined} data-chapter={k} className={s.chapter}>
      <div className={s.stage}>
        <div className={s.stick}>
          <Counter year={now.year} />
          <Stage c={c} here={here - first} />
        </div>
      </div>
      <div className={s.flow}>
        {era && <div className={`${s.opening} ${s.in}`} data-in>
          <p className="text-[13px] font-medium text-saffron">{n >= 0 && <>Chapter {nth(n).toLowerCase()}, </>}<span className="tabular-nums">{span(era)}</span></p>
          <h2 className="mt-1 text-[24px] font-semibold leading-tight text-[#2b1a10] sm:text-[28px]">{era.title}</h2>
          {era.summary && <p className="mt-2 max-w-[34rem] text-[15px] leading-relaxed text-ink-2">{era.summary}</p>}
        </div>}
        <ol data-line className={s.line}>
          {years.map((y) => <Fragment key={y}>
            {!!countries[y]?.length && <li className={`${s.travel} ${s.in}`} data-in data-done={y <= now.year && cur >= first ? "" : undefined}><span aria-hidden className={s.globe}><Globe2 size={13} /></span><p><b>{y}</b>{countries[y].map((x) => <span key={x}>{x}</span>)}</p></li>}
            {c.items.filter((x) => x.e.year === y).map(({ e, i }) => <MomentView key={e.id} e={e} i={i} on={i === cur} done={i <= cur} go={go} />)}
          </Fragment>)}
        </ol>
      </div>
    </section>
  );
}

/** The year, each figure turning to its place. */
function Counter({ year }: { year: number }) {
  return <p className={s.counter} aria-hidden>{String(year).split("").map((d, i) => <span key={i} className={s.digit}><span style={{ transform: `translateY(${-Number(d) * 10}%)`, transitionDelay: `${(3 - i) * 45}ms` }}>{"0123456789".split("").map((x) => <i key={x}>{x}</i>)}</span></span>)}</p>;
}

function Stage({ c, here }: { c: Chapter; here: number }) {
  // Neighbours stay ready underneath, so that one picture melts into the next.
  const near = c.items.slice(Math.max(0, here - 1), here + 2).map((x) => x.e); const now = c.items[here].e; const key = stageKey(now);
  const plates = new Map(near.map((e) => [stageKey(e), e]));
  return (
    <div className={s.plates} aria-hidden>
      {[...plates].map(([k, e]) => {
        const src = e.image || (k === "chapter" ? c.era?.image : null);
        return (
          <figure key={k} className={s.plate} data-on={k === key ? "" : undefined}>
            {src ? <div className={s.mat}><VMask name="mandala-saffron" className={s.matMandala} />{/* eslint-disable-next-line @next/next/no-img-element */}<img src={src} alt="" /></div>
              : <div className={s.words}><VMask name="mandala-saffron" className={s.wordsMandala} /><blockquote>{quoted(e) ? e.title : c.era?.title || e.title}</blockquote>{quoted(e) && <p>{speaker(e)}, {when(e)}</p>}</div>}
            {e.image && e.image_caption && <figcaption>{e.image_caption}</figcaption>}
          </figure>);
      })}
    </div>
  );
}

function MomentView({ e, i, on, done, go }: { e: LifeEvent; i: number; on: boolean; done: boolean; go: (i: number) => void }) {
  const [more, setMore] = useState(false); const [copied, setCopied] = useState(false);
  const share = () => { const u = `${location.origin}${location.pathname}#m-${e.slug}`; navigator.clipboard?.writeText(u).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {}); history.replaceState(null, "", `#m-${e.slug}`); };
  return (
    <li id={`m-${e.slug}`} data-ev={i} data-in data-now={on ? "" : undefined} data-done={done ? "" : undefined} data-size={e.importance} className={`${s.moment} ${s.in}`}>
      <span aria-hidden className={s.node} />
      <div className={s.card} onClick={(x) => { if (!(x.target as HTMLElement).closest("a,button") && !getSelection()?.toString()) go(i); }}>
        <p className={s.date}><time>{when(e)}</time>{(e.place || (e.country && e.country !== "India")) && <span className={s.place}><MapPin size={12.5} aria-hidden />{e.place || e.country}</span>}</p>
        <h3 className={s.title}>{e.title}</h3>
        {e.image && <figure className={s.inline}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={e.image} alt={e.image_caption || ""} loading="lazy" />{e.image_caption && <figcaption>{e.image_caption}</figcaption>}</figure>}
        {e.summary && <p className={s.text}>{e.summary}</p>}
        <div className={s.foot}>
          {e.links.map((l) => /^https?:/.test(l.url) ? <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={s.link}>{l.label || l.url}<ArrowUpRight size={13.5} /></a> : <Link key={l.url} href={l.url} className={s.link}>{l.label || l.url}<ArrowRight size={13.5} /></Link>)}
          {(e.body || e.source) && <button onClick={() => setMore((v) => !v)} aria-expanded={more} data-quiet={e.body ? undefined : ""} className={s.more}>{e.body ? "Full account" : "Source"}<ChevronDown size={13.5} /></button>}
        </div>
        <div className={s.fold} data-open={more ? "" : undefined} inert={!more}><div>
          {e.body && <div className="space-y-3 pt-3 text-[14.5px] leading-[1.7] text-ink-2">{e.body.split(/\n\s*\n/).map((p, j) => <p key={j} className="whitespace-pre-line">{p}</p>)}</div>}
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2.5 text-[12.5px] leading-relaxed text-ink-2">{e.source && <span>{e.source}</span>}<button onClick={share} className="inline-flex items-center gap-1 font-medium text-saffron">{copied ? <Check size={13} /> : <Link2 size={13} />}{copied ? "Link copied" : "Copy link to this moment"}</button></p>
        </div></div>
      </div>
    </li>
  );
}

/** Every moment in one list, with search and the kinds of moment. */
function Finder({ all, chapters, onClose, onPick }: { all: LifeEvent[]; chapters: Chapter[]; onClose: () => void; onPick: (i: number) => void }) {
  const [q, setQ] = useState(""); const [kind, setKind] = useState(""); const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current; if (!d) return; d.showModal(); const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; return () => { document.documentElement.style.overflow = o; }; }, []);
  const kinds = KINDS.filter(([k]) => all.some((e) => e.kind === k)); const w = fold(q.trim()).split(/\s+/).filter(Boolean);
  const hit = (e: LifeEvent) => (!kind || e.kind === kind) && w.every((x) => fold([e.title, e.summary, e.body, e.place, e.country, e.people.join(" "), e.year, when(e), kindOf(e.kind)[1]].filter(Boolean).join(" ")).includes(x));
  const groups = chapters.map((c) => ({ ...c, items: c.items.filter((x) => hit(x.e)) })).filter((c) => c.items.length);
  return (
    <dialog ref={box} className={s.finder} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()} aria-label="Find a moment">
      <div className={s.finderIn}>
        <div className="flex items-center gap-3 border-b border-[#efe3d3] px-5 py-3.5"><Search size={17} className="shrink-0 text-ink-3" aria-hidden />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && groups[0]) onPick(groups[0].items[0].i); }} placeholder="A year, a place, a name" aria-label="Search his life" className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-3" />
          <button onClick={onClose} aria-label="Close" className="-mr-2 rounded-full p-2 text-ink-2 hover:bg-[#f7ece0]"><X size={18} /></button></div>
        {kinds.length > 1 && <div className={s.kinds}>{[["", "All"] as const, ...kinds.map(([k, l]) => [k, l] as const)].map(([k, l]) => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k}>{l}</button>)}</div>}
        <div className={s.results}>
          {!groups.length && <p className="py-14 text-center text-[14px] text-ink-2">Nothing matches. Try a year, or another word.</p>}
          {groups.map((c, k) => <section key={c.era?.id || k}><h3 className="px-3 pb-1 pt-4 text-[12.5px] font-medium text-saffron">{c.era ? `${c.era.title}, ${span(c.era)}` : "Other years"}</h3>
            <ul>{c.items.map(({ e, i }) => <li key={e.id}><button onClick={() => onPick(i)} className={s.result}><span className="w-11 shrink-0 text-[14px] font-semibold tabular-nums text-ink">{e.year}</span><span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-ink">{e.title}</span></span><span className="shrink-0 truncate text-[12.5px] text-ink-2 max-sm:hidden">{e.place}</span></button></li>)}</ul></section>)}
        </div>
      </div>
    </dialog>
  );
}
