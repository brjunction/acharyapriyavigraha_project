"use client";
/* The life timeline, Advanced: his life as a record. On top the years at their true distance, with his recordings as
   bars and every moment as a dot; below, one row for each year: the moments, the countries, the recordings.
   Search, and three choices (kind, country, place), narrow both. */
import Link from "next/link";
import { OptionList } from "@/components/ui/option-list";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Globe2, Headphones, Search, X } from "lucide-react";
import { KINDS, eraOf, kindOf, when, type Countries, type Era, type LifeEvent } from "@/lib/content/timeline-shared";
import { fold, span } from "./life-timeline";
import s from "./year-by-year.module.css";
import t from "./timeline.module.css";

const frac = (e: LifeEvent) => e.year + ((e.month || 1) - 1) / 12 + ((e.month && e.day ? e.day : 1) - 1) / 372;

export function YearByYear({ eras, events, recordings, countries, head }: { eras: Era[]; events: LifeEvent[]; recordings: Record<number, number>; countries: Countries; head: ReactNode }) {
  const [q, setQ] = useState(""); const [kind, setKind] = useState(""); const [land, setLand] = useState(""); const [place, setPlace] = useState("");
  const [open, setOpen] = useState<string | null>(null); const [tip, setTip] = useState<{ when: string; title: string } | null>(null); const body = useRef<HTMLDivElement>(null);
  const kinds = KINDS.filter(([k]) => events.some((e) => e.kind === k));
  const lands = useMemo(() => [...new Set(Object.values(countries).flat())].sort(), [countries]);
  const places = useMemo(() => [...new Set(events.map((e) => e.place).filter((p): p is string => !!p))].sort((a, b) => fold(a).localeCompare(fold(b))), [events]);
  const words = fold(q.trim()).split(/\s+/).filter(Boolean); const on = !!(words.length || kind || land || place);
  const clear = () => { setQ(""); setKind(""); setLand(""); setPlace(""); };

  const rows = useMemo(() => {
    const ys = [...new Set([...events.map((e) => e.year), ...Object.keys(countries).map(Number), ...Object.keys(recordings).map(Number)])].sort((a, b) => a - b);
    return ys.map((y) => {
      const lands = countries[y] || []; const hitLand = !land || lands.includes(land);
      const own = events.filter((e) => e.year === y); const landWords = fold([y, ...lands].join(" "));
      const es = own.filter((e) => (!kind || e.kind === kind) && (!place || e.place === place) && words.every((w) => fold([e.title, e.summary, e.body, e.place, e.country, e.people.join(" "), when(e), kindOf(e.kind)[1]].filter(Boolean).join(" ")).includes(w) || landWords.includes(w)));
      // a year without a matching moment still stands when its countries are what was asked for
      const byLand = !kind && !place && words.every((w) => landWords.includes(w));
      return { y, lands, es, n: recordings[y] || 0, era: eraOf(eras, y), show: hitLand && (es.length > 0 || byLand) };
    }).filter((r) => r.show);
  }, [events, countries, recordings, eras, kind, land, place, q]); // eslint-disable-line
  const found = new Set(rows.flatMap((r) => r.es.map((e) => e.id)));

  const from = Math.floor(events[0].year / 10) * 10 === events[0].year ? events[0].year : events[0].year - 1; const to = events[events.length - 1].year + 1.4;
  const pct = (y: number) => ((y - from) / (to - from)) * 100; const most = Math.max(1, ...Object.values(recordings));
  const toYear = (y: number, id?: string) => { if (id) setOpen(id); requestAnimationFrame(() => { const el = body.current?.querySelector(`[data-row="${y}"]`); el?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }); };
  const [gap, setGap] = useState(1.25); useEffect(() => { const m = window.matchMedia("(max-width: 639px)"); const f = () => setGap(m.matches ? 3.1 : 1.25); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  // Dots of one year stand above each other.
  const dots = useMemo(() => { const last: number[] = []; return events.map((e) => { const x = pct(frac(e)); let l = 0; while (last[l] !== undefined && x - last[l] < gap) l++; last[l] = x; return { e, x, l }; }); }, [events, gap]); // eslint-disable-line
  const decades = Array.from({ length: Math.floor(to / 10) - Math.ceil(from / 10) + 1 }, (_, i) => Math.ceil(from / 10) * 10 + i * 10);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  return (
    <div className={`${t.page} ${s.page}`}>
      <header className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6 sm:pt-7">{head}
        <div className={s.scale} onMouseLeave={() => setTip(null)}>
          <p className={s.tip} aria-live="off">{tip ? <><b>{tip.when}</b>{tip.title}</> : <span>Every moment at its true place in his life. Bars show the recordings of each year.</span>}</p>
          <div className={s.plot}>
            {Object.entries(recordings).map(([y, n]) => <span key={y} className={s.bar} style={{ left: `${pct(+y)}%`, width: `${Math.max(0.5, pct(+y + 1) - pct(+y) - 0.25)}%`, height: `${5 + Math.sqrt(n / most) * 42}px` }} title={`${y}: ${n} recordings`} />)}
            {dots.map(({ e, x, l }) => <button key={e.id} className={s.dot} data-off={on && !found.has(e.id) ? "" : undefined} data-big={e.importance === 1 ? "" : undefined} data-on={open === e.id ? "" : undefined} style={{ left: `${x}%`, bottom: `${9 + l * 15}px` }} aria-label={`${when(e)}: ${e.title}`} onMouseEnter={() => setTip({ when: when(e), title: e.title })} onFocus={() => setTip({ when: when(e), title: e.title })} onClick={() => { if (on && !found.has(e.id)) clear(); toYear(e.year, e.id); }} />)}
          </div>
          <div className={s.eras}>{eras.map((e) => <button key={e.id} aria-label={`${e.title}, ${span(e)}`} onMouseEnter={() => setTip({ when: span(e), title: e.title })} onFocus={() => setTip({ when: span(e), title: e.title })} style={{ left: `${pct(e.year_from)}%`, width: `calc(${pct(e.year_to + 1) - pct(e.year_from)}% - 3px)` }} onClick={() => { const r = rows.find((x) => x.y >= e.year_from && x.y <= e.year_to); if (r) toYear(r.y); }}><span>{pct(e.year_to + 1) - pct(e.year_from) > 9 ? e.title : ""}</span></button>)}</div>
          <div className={s.axis} aria-hidden>{decades.map((d) => <span key={d} style={{ left: `${pct(d)}%` }}>{d}</span>)}</div>
        </div>
      </header>

      <div className={s.tools}><div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-2 px-4 py-2.5 sm:px-6">
        <label className={s.search}><Search size={15} aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a year, a place, a name" aria-label="Search his life" />{q && <button onClick={() => setQ("")} aria-label="Clear the search"><X size={14} /></button>}</label>
        <Choice label="Kind" every="All kinds" value={kind} set={setKind} options={kinds.map(([k, l]) => [k, l])} />
        <Choice label="Country" every="All countries" value={land} set={setLand} options={lands.map((c) => [c, c])} />
        <Choice label="Place" every="All places" value={place} set={setPlace} options={places.map((p) => [p, p])} />
        <p className={s.count} aria-live="polite">{on ? <><button onClick={clear}>Clear</button>{found.size} {found.size === 1 ? "moment" : "moments"} in {rows.length} {rows.length === 1 ? "year" : "years"}</> : `${events.length} moments, ${rows.length} years`}</p>
      </div></div>

      <div ref={body} className="mx-auto max-w-[1320px] px-4 pb-20 pt-2 sm:px-6">
        {!rows.length && <p className="py-20 text-center text-[14.5px] text-ink-2">Nothing matches. <button onClick={clear} className="font-medium text-saffron underline underline-offset-4">Show the whole life</button></p>}
        {rows.map((r, i) => { const first = r.era?.id !== rows[i - 1]?.era?.id; return (
          <section key={r.y} aria-label={String(r.y)}>
            {first && r.era && <h2 className={s.chapter}>{r.era.title}<span>{span(r.era)}</span></h2>}
            <div data-row={r.y} className={s.row}>
              <p className={s.year}>{r.y}</p>
              <ul className={s.moments}>
                {r.es.map((e) => <Entry key={e.id} e={e} open={open === e.id} toggle={() => setOpen(open === e.id ? null : e.id)} />)}
                {!r.es.length && <li className={s.none}>{r.lands.length ? "Preaching travels" : "Recordings in the archive"}</li>}
              </ul>
              <div className={s.side}>
                {r.lands.length > 0 && <p className={s.lands}><Globe2 size={14} aria-label="Countries visited" /><span>{r.lands.map((c, j) => <button key={c} onClick={() => setLand(land === c ? "" : c)} aria-pressed={land === c}>{c}{j < r.lands.length - 1 ? "," : ""}</button>)}</span></p>}
                {r.n > 0 && <p className={s.rec}><Headphones size={14} aria-hidden />{r.n} {r.n === 1 ? "recording" : "recordings"}</p>}
              </div>
            </div>
          </section>); })}
      </div>
    </div>
  );
}

function Choice({ label, every, value, set, options }: { label: string; every: string; value: string; set: (v: string) => void; options: [string, string][] }) {
  if (options.length < 2) return null;
  return <OptionList label={label} empty={label} all={every} value={value} onChange={set} options={options.map(([k, l]) => ({ value: k, label: l }))} className={`${s.choice} ${value ? s.chosen : ""}`} />;
}

function Entry({ e, open, toggle }: { e: LifeEvent; open: boolean; toggle: () => void }) {
  const [, name, colour] = kindOf(e.kind); const cut = when(e).replace(new RegExp(`,? ?${e.year}$`), ""); const short = /^(from|since|after|before|until|about|c\.)$/i.test(cut.trim()) ? when(e) : cut;
  return (
    <li className={s.entry} data-open={open ? "" : undefined} style={{ "--c": colour } as CSSProperties}>
      <button onClick={toggle} aria-expanded={open} className={s.head}><span className={s.kind} title={name} /><span className={s.title} data-big={e.importance === 1 ? "" : undefined}>{e.title}</span><span className={s.meta}>{[short, e.place].filter(Boolean).join(", ")}</span><ChevronDown size={15} aria-hidden className={s.chev} /></button>
      <div className={t.fold} data-open={open ? "" : undefined} inert={!open}><div>
        <div className={s.full}>
          {e.image && open && <figure>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={e.image} alt={e.image_caption || ""} />{e.image_caption && <figcaption>{e.image_caption}</figcaption>}</figure>}
          <div className="min-w-0 flex-1">
            {e.summary && <p className={s.text}>{e.summary}</p>}
            {e.body && e.body.split(/\n\s*\n/).map((p, j) => <p key={j} className={`${s.text} mt-3 whitespace-pre-line`}>{p}</p>)}
            <dl className={s.facts}>
              <dt>Kind</dt><dd>{name}</dd>
              {e.people.length > 0 && <><dt>With</dt><dd>{e.people.join(", ")}</dd></>}
              {e.source && <><dt>Source</dt><dd>{e.source}</dd></>}
            </dl>
            {e.links.length > 0 && <p className="mt-2 flex flex-wrap gap-x-5">{e.links.map((l) => /^https?:/.test(l.url) ? <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={t.link}>{l.label || l.url}<ArrowUpRight size={13.5} /></a> : <Link key={l.url} href={l.url} className={t.link}>{l.label || l.url}<ArrowRight size={13.5} /></Link>)}</p>}
          </div>
        </div></div></div>
    </li>
  );
}
