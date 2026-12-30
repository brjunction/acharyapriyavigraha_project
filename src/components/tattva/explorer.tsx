"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { QuoteItem } from "@/lib/content/quotes";
import type { Counts } from "@/lib/content/topics";
import { QuoteActions, QuoteSource } from "./quote-card";
import c from "./tattva.module.css";

export type MapNode = { name: string; slug: string; description: string | null; n: number; under: Counts; quote: QuoteItem | null };
export type MapSubject = MapNode & { children: MapNode[]; more: number };
const R = 44; const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2621d]";
const KINDS: [keyof Counts, string, string][] = [["quotes", "quote", "quotes"], ["lectures", "lecture", "lectures"], ["videos", "video", "videos"], ["articles", "article", "articles"], ["compilations", "more", "more"]];

function CountLinks({ x }: { x: MapNode }) {
  const has = KINDS.filter(([k]) => x.under[k]);
  return has.length ? <p className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[#6b5a4c]">{has.map(([k, one, many]) => <Link key={k} href={`/tattva/${x.slug}?view=${k === "compilations" ? "more" : k}`} className={`decoration-[#c2621d]/50 underline-offset-4 hover:text-[#853500] hover:underline ${FOCUS}`}><b className="font-semibold tabular-nums text-[#1a1a1a]">{x.under[k].toLocaleString()}</b> {x.under[k] === 1 ? one : many}</Link>)}</p> : <p className="text-[13px] text-[#8d7a69]">Being gathered from his lectures and books.</p>;
}
function Words({ q }: { q: QuoteItem }) {
  return (
    <figure className="flex min-h-0 flex-1 flex-col justify-center">
      <blockquote className={`${c.words} ${q.text.length > 150 ? "text-[18px] leading-[1.5]" : "text-[21px] leading-[1.45]"}`}><Link href={`/teachings/quotes/${q.slug}`} className={`hover:text-[#853500] ${FOCUS}`}>{q.text}</Link></blockquote>
      <figcaption className="mt-3 flex items-center justify-between gap-3"><QuoteSource q={q} /><QuoteActions q={q} /></figcaption>
    </figure>);
}

/** The map of subjects: choose one, and golden lines open to everything inside it, with his words beside. */
export function Explorer({ subjects }: { subjects: MapSubject[] }) {
  const [i, setI] = useState(0); const [over, setOver] = useState<number | null>(null); const [open, setOpen] = useState<number | null>(null); const list = useRef<HTMLDivElement>(null);
  const s = subjects[i]; if (!s) return null;
  const rows = s.children.length + (s.more ? 1 : 0); const H = Math.max(subjects.length, rows) * R; const top = (H - rows * R) / 2;
  const mid = (k: number, off = 0) => off + k * R + R / 2; const show = over != null && s.children[over] ? s.children[over] : s;
  const pick = (k: number) => { setI(k); setOver(null); };
  const key = (e: React.KeyboardEvent) => { const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if (!d) return; e.preventDefault(); const k = (i + d + subjects.length) % subjects.length; pick(k); (list.current?.children[k] as HTMLElement)?.focus(); };
  return (
    <>
      <div className={`${c.map}`} style={{ minHeight: H }}>
        <div ref={list} role="tablist" aria-label="Subjects" aria-orientation="vertical" onKeyDown={key} style={{ paddingTop: (H - subjects.length * R) / 2 }}>
          {subjects.map((x, k) => <button key={x.slug} role="tab" type="button" id={`tab-${x.slug}`} aria-selected={k === i} aria-controls="subject-map" tabIndex={k === i ? 0 : -1} onClick={() => pick(k)} className={`${c.subject} ${FOCUS}`}>{x.name}{x.n > 0 && <i>{x.n.toLocaleString()}</i>}</button>)}
        </div>
        <svg key={s.slug} aria-hidden viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" height={H} className={c.lines} data-any={over != null ? 1 : 0}>
          {Array.from({ length: rows }, (_, k) => { const a = mid(i, (H - subjects.length * R) / 2), b = mid(k, top); return <path key={k} pathLength={1} data-on={over === k ? 1 : 0} style={{ "--i": k } as React.CSSProperties} d={`M0 ${a} C 52 ${a}, 44 ${b}, 100 ${b}`} />; })}
        </svg>
        <div key={`c-${s.slug}`} id="subject-map" role="tabpanel" aria-labelledby={`tab-${s.slug}`} style={{ paddingTop: top }} onMouseLeave={() => setOver(null)}>
          {s.children.map((x, k) => <Link key={x.slug} href={`/tattva/${x.slug}`} onMouseEnter={() => setOver(k)} onFocus={() => setOver(k)} style={{ "--i": k } as React.CSSProperties} className={`${c.child} outline-none`}>{x.name}{x.n > 0 && <i>{x.n.toLocaleString()}</i>}</Link>)}
          {s.more > 0 && <Link href={`/tattva/${s.slug}`} onMouseEnter={() => setOver(s.children.length)} style={{ "--i": s.children.length } as React.CSSProperties} className={`${c.child} font-medium outline-none`}>{s.more.toLocaleString()} more</Link>}
        </div>
        <div className="flex items-center pl-6 xl:pl-10">
          <article className={`${c.card} flex min-h-[330px] w-full flex-col p-7`}>
            <div key={show.slug} className={`${c.leaf} flex flex-1 flex-col`}>
              <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-[#1a1a1a]">{show.name}</h3>
              {show.description && <p className="mt-1 text-[13.5px] leading-relaxed text-[#6b5a4c]">{show.description}</p>}
              <div className="my-5 flex flex-1 border-y border-[#f1e6d6] py-5">{show.quote ? <Words q={show.quote} /> : <p className="self-center text-[13.5px] leading-relaxed text-[#8d7a69]">Quotes on this subject are still being gathered. Only his exact words, with their source, are added.</p>}</div>
              <div className="flex flex-wrap items-center justify-between gap-3"><CountLinks x={show} /><Link href={`/tattva/${show.slug}`} className={`group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#853500] ${FOCUS}`}>Open<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link></div>
            </div>
          </article>
        </div>
      </div>

      <ul className={`${c.card} divide-y divide-[#f3e9dc] px-5 lg:hidden`}>
        {subjects.map((x, k) => { const on = open === k; return (
          <li key={x.slug}>
            <button type="button" aria-expanded={on} aria-controls={`m-${x.slug}`} onClick={() => setOpen(on ? null : k)} className={`flex min-h-[52px] w-full items-center gap-3 text-left text-[15px] transition ${on ? "font-semibold text-[#853500]" : "text-[#1a1a1a]"} ${FOCUS}`}>{x.name}<span className="ml-auto text-[12px] font-normal tabular-nums text-[#8d7a69]">{x.n ? x.n.toLocaleString() : ""}</span><ChevronDown size={16} className={`text-[#c2621d] transition duration-300 ${on ? "rotate-180" : ""}`} /></button>
            <div id={`m-${x.slug}`} className={c.fold} data-open={on ? 1 : 0}><div>
              {x.quote && <figure className="mb-3 border-l-2 border-[#e6b577] pl-4"><blockquote className={`${c.words} text-[17px] leading-[1.5]`}>{x.quote.text}</blockquote><figcaption className="mt-2"><QuoteSource q={x.quote} /></figcaption></figure>}
              <ul className="ml-1 border-l border-[#ecd3b0]">{x.children.map((y) => <li key={y.slug}><Link href={`/tattva/${y.slug}`} className="relative flex min-h-11 items-center gap-3 pl-5 text-[14px] text-[#3f2a1c] before:absolute before:left-0 before:h-px before:w-3 before:bg-[#ecd3b0]">{y.name}<span className="ml-auto text-[12px] tabular-nums text-[#8d7a69]">{y.n || ""}</span></Link></li>)}</ul>
              <Link href={`/tattva/${x.slug}`} className="mb-3 mt-1 inline-flex min-h-11 items-center gap-1.5 text-[13.5px] font-semibold text-[#853500]">Everything on {x.name}<ArrowRight size={15} /></Link>
            </div></div>
          </li>); })}
      </ul>
    </>);
}
