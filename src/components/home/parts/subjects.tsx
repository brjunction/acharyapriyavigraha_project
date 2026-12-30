"use client";
/* Home page: Tattva. Every subject from A to Z, and beside it what he said on the one that is looked at: one thread through
   his quotes, lectures and films. On a phone one letter is open at a time. */
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, FileText, Headphones, Layers, Quote, Video, type LucideIcon } from "lucide-react";
import { FOCUS, SERIF, Title, W } from "./ui";
import s from "./parts.module.css";

export type Subject = { name: string; slug: string; parent: string | null; about: string | null; n: { quotes: number; compilations: number; lectures: number; videos: number; articles: number }; quote?: { text: string; slug: string; source: string | null } | null };
const sortName = (n: string) => n.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/^the /i, "").toUpperCase();
const nice = (t: string) => t.replace(/'/g, "’").replace(/-/g, "\u2011");
const KINDS: [keyof Subject["n"], LucideIcon, string, string][] = [["quotes", Quote, "quote", "quotes"], ["compilations", Layers, "compilation", "compilations"], ["lectures", Headphones, "lecture", "lectures"], ["videos", Video, "video", "videos"], ["articles", FileText, "article", "articles"]];
const WAYS: [string, string][] = [["/tattva", "Topics A to Z"], ["/teachings/quotes", "Quotes"], ["/teachings/instructions", "Instructions & desires"], ["/search", "Search everything"]];

export function SubjectsHome({ subjects }: { subjects: Subject[] }) {
  const { letters, list } = useMemo(() => {
    const shown = subjects.length > 90 ? subjects.filter((t) => !t.parent) : subjects; // later only the main subjects, when the list no longer fits
    const list = [...shown].sort((a, b) => sortName(a.name).localeCompare(sortName(b.name)));
    const m = new Map<string, Subject[]>(); list.forEach((t) => { const l = sortName(t.name)[0] || "#"; m.set(l, [...(m.get(l) || []), t]); });
    return { letters: [...m], list };
  }, [subjects]);
  const first = list.find((t) => t.name === "The Holy Name") || list[0];
  const [slug, setSlug] = useState(first?.slug), [letter, setLetter] = useState(first ? sortName(first.name)[0] : "");
  const cur = list.find((t) => t.slug === slug) || first;
  if (!cur) return null;
  const ways = KINDS.filter(([k]) => cur.n[k] > 0);
  const openLetter = (l: string) => { setLetter(l); const x = letters.find(([k]) => k === l)?.[1][0]; if (x) setSlug(x.slug); };
  return (
    <section aria-labelledby="tattva-title" className="relative isolate bg-[#fffaf2] py-14 sm:py-20">
      <div className={W}>
        <div className="reveal grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <Title className="max-w-[520px]"><span id="tattva-title">Follow one subject through everything he said</span></Title>
          <div><p className="text-[14.5px] leading-relaxed text-[#5d534b] sm:text-[15.5px]">Open a subject, and find his quotes, lectures, videos and articles on it together, each with its exact source.</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">{WAYS.map(([h, t]) => <li key={h}><Link href={h} className={`inline-flex min-h-9 items-center text-[13.5px] font-semibold text-[#853500] underline-offset-4 hover:underline sm:text-[14px] ${FOCUS}`}>{t}</Link></li>)}</ul></div>
        </div>

        <div className="reveal mt-8 grid gap-6 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_314px] lg:gap-9">
          <div>
            <div role="group" aria-label="Letters" className="mb-4 grid grid-cols-10 gap-y-1 sm:hidden">{letters.map(([l]) => <button key={l} type="button" aria-pressed={l === letter} onClick={() => openLetter(l)} className={`${s.letter} ${FOCUS}`}>{l}</button>)}</div>
            <nav aria-label="Subjects" className={s.az}>
              {letters.map(([l, xs]) => (
                <div key={l} data-on={l === letter || undefined} className={s.group}>
                  <p aria-hidden className={s.cap}>{l}</p>
                  <ul>{xs.map((t) => (
                    <li key={t.slug}><Link href={`/tattva/${t.slug}`} data-on={t.slug === cur.slug || undefined} className={`${s.subject} ${FOCUS}`}
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") setSlug(t.slug); }} onFocus={() => setSlug(t.slug)}
                      onClick={(e) => { if (t.slug !== cur.slug && matchMedia("(hover: none)").matches) { e.preventDefault(); setSlug(t.slug); } }}>{nice(t.name)}</Link></li>))}</ul>
                </div>))}
            </nav>
          </div>

          <div className={s.said}>
            <div key={cur.slug} className={`${s.saidIn} flex h-full flex-col`}>
              <p className="text-[27px] leading-[1.15] text-white sm:text-[31px]" style={SERIF}>{nice(cur.name)}</p>
              {cur.about && <p className="mt-2 text-[13.5px] leading-relaxed text-[#f4d8bb] sm:text-[14px]">{nice(cur.about)}</p>}
              {ways.length ? <ul className={s.thread}>{ways.map(([k, I, one, many], i) => (
                <li key={k} style={{ animationDelay: `${120 + i * 90}ms` }}><span className={s.knot}><I size={15} strokeWidth={1.7} /></span><b>{cur.n[k]}</b>{cur.n[k] === 1 ? one : many}</li>))}</ul>
                : <p className="mt-6 border-t border-white/15 pt-5 text-[13.5px] leading-relaxed text-[#f4d8bb]">What he said on this subject is still being gathered.</p>}
              {cur.quote && <figure className="mt-4 border-t border-white/15 pt-4"><blockquote className="text-pretty text-[16.5px] leading-[1.45] text-[#fff3e2]" style={SERIF}>{cur.quote.text}</blockquote>{cur.quote.source && <figcaption className="mt-2 text-[12.5px] text-[#e9bd8f]">Śrīla Gurudeva, {nice(cur.quote.source)}</figcaption>}</figure>}
              <Link href={`/tattva/${cur.slug}`} className={`group mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-3 text-[14px] font-semibold text-[#ffd48a] ${FOCUS}`}>Open this subject<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
