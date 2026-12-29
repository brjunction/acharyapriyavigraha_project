"use client";
/* How Taptajīvanam began — one golden line through the years.
   Laptop: the line flows across a translucent card, years standing above and hanging below it. Phone and tablet: the same line
   winds down the page. The laptop view is kept compact enough to be seen whole on one screen. It draws itself once as it comes into view, each year lights as the line reaches it, and then a small
   glint travels along it. Every step's words are always shown in full; 2019, the wish this site fulfils, stands open. */
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { FOUNDER_STEPS } from "@/components/home/home-data";
import { VMask } from "@/components/motifs";
import s from "./founder-journey.module.css";

const WISH = "2019";

/** Laptop: where each year sits on the line (x, % of the card) and where its words begin and end. Even steps stand above. */
const PLACES = [{ x: 5, from: 5, to: 31 }, { x: 18, from: 18, to: 42 }, { x: 36, from: 36, to: 62 }, { x: 51, from: 44, to: 75 }, { x: 67, from: 67, to: 97 }, { x: 78, from: 78, to: 98 }];
const H = 68, CREST = 12, TROUGH = 56, DRAW = 2.8;
const isUp = (i: number) => i % 2 === 0;
const CURVE = (() => {
  const p = [[0, 40], ...PLACES.map((q, i) => [q.x * 10, isUp(i) ? CREST : TROUGH]), [1000, 30]];
  return p.slice(1).reduce((d, [x, y], i) => { const [px, py] = p[i]; const m = (px + x) / 2; return `${d} C${m},${py} ${m},${y} ${x},${y}`; }, `M${p[0][0]},${p[0][1]}`);
})();

/** True once the element has come into view. */
function useSeen<T extends HTMLElement>(margin: string) {
  const ref = useRef<T>(null); const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: `0px 0px ${margin} 0px` });
    io.observe(el); return () => io.disconnect();
  }, [margin]);
  return [ref, seen ? "1" : "0"] as const;
}

function Gold({ id, down = false }: { id: string; down?: boolean }) {
  return <defs><linearGradient id={id} x1="0" y1="0" x2={down ? "0" : "1"} y2={down ? "1" : "0"}><stop offset="0" stopColor="#f0bd68" /><stop offset=".53" stopColor="#c2621d" /><stop offset="1" stopColor="#853500" /></linearGradient></defs>;
}

const Dot = ({ wish }: { wish: boolean }) => <span aria-hidden className={`${s.dot} ${wish ? s.dotWish : ""}`}>{wish && <><i className={s.ring} /><i className={`${s.ring} ${s.ringLate}`} /></>}</span>;

/** Keeps hyphenated names, bracketed terms and the date whole when a line wraps. */
const whole = (t: string) => t.split(/(\([^)]+\)|\d+ March \d+|[^\s(]+-[^\s)]+)/).map((w, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{w}</span> : w));

/** 2019 — the saffron panel, a mandala turning very slowly at its corner. */
function Wish({ year, title, text }: { year: string; title: string; text: string }) {
  return (
    <div className={s.wish}>
      <VMask name="mandala-saffron" className={s.mandala} />
      <span aria-hidden className={s.sheen} />
      <div className="relative flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <p className="font-display text-[20px] font-semibold leading-6 tabular-nums tracking-[-0.01em] text-[#ffd98a]">{year}</p>
        <h3 className="text-[15px] font-semibold leading-6 tracking-[-0.01em] text-white">{title}</h3>
      </div>
      <p className="relative mt-1.5 text-[13.5px] leading-[1.55] text-[#fbe9d3] lg:text-[13px]">{whole(text)}</p>
    </div>
  );
}
function Step({ year, title, text }: { year: string; title: string; text: string }) {
  return (
    <>
      <p className={`${s.year} font-display text-[16px] font-semibold leading-4 tabular-nums tracking-[-0.01em]`}>{year}</p>
      <h3 className="mt-1.5 text-[14px] font-semibold leading-5 text-[#1a1a1a] lg:text-[13.5px]">{title}</h3>
      <p className="mt-0.5 text-[13.5px] leading-[1.55] text-[#525252] lg:text-[13px] lg:leading-[1.5]">{whole(text)}</p>
    </>
  );
}

function Across() {
  const [ref, on] = useSeen<HTMLDivElement>("-25%");
  const [at, setAt] = useState<number | null>(null); // the year under the pointer: the light runs along the line to it
  return (
    <div ref={ref} data-on={on} className={`${s.across} ${s.card}`} style={{ "--draw": `${DRAW}s`, ...(at !== null && { "--reach": `${at}%` }) } as CSSProperties} data-reach={at === null ? undefined : ""} onMouseLeave={() => setAt(null)}>
      <div className={s.lineBox} style={{ height: H }} aria-hidden>
        <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <Gold id="fj-across" />
          <path d={CURVE} fill="none" stroke="#ecd0a8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <g className={s.drawn}><path d={CURVE} fill="none" stroke="url(#fj-across)" strokeWidth="2" vectorEffect="non-scaling-stroke" /></g>
          <g className={s.reach}><path d={CURVE} fill="none" stroke="#f5a524" strokeWidth="3.5" vectorEffect="non-scaling-stroke" /></g>
          <path d={CURVE} pathLength={100} fill="none" stroke="#ffc34d" strokeWidth="3" strokeLinecap="round" className={s.glint} />
        </svg>
      </div>
      <ol className="contents">
        {FOUNDER_STEPS.map(([y, t, d], i) => {
          const p = PLACES[i]; const up = isUp(i); const wish = y === WISH;
          return (
            <li key={y} onMouseEnter={() => setAt(p.x)} onMouseLeave={() => setAt(null)} className={`${s.item} ${up ? s.up : s.down}`} style={{ gridColumn: `${p.from + 1} / ${p.to + 1}`, "--at": `${(p.x / 100) * DRAW}s`, "--node": `${((p.x - p.from) / (p.to - p.from)) * 100}%`, "--gapY": `${up ? CREST : H - TROUGH}px` } as CSSProperties}>
              <span aria-hidden className={s.stem} /><Dot wish={wish} />
              {wish ? <Wish year={y} title={t} text={d} /> : <div className={s.words}><Step year={y} title={t} text={d} /></div>}
            </li>);
        })}
      </ol>
    </div>
  );
}

/** One year on a phone or tablet, with the stretch of line that leads on to the next. */
function Stop({ step: [y, t, d], i, last }: { step: [string, string, string]; i: number; last: boolean }) {
  const [ref, on] = useSeen<HTMLLIElement>("-22%");
  const wish = y === WISH; const a = i % 2 ? 18 : 6, b = i % 2 ? 6 : 18;
  const path = `M${a},0 C${a},45 ${b},55 ${b},100`;
  return (
    <li ref={ref} data-on={on} className={`${s.stop} ${wish ? s.stopWish : ""}`} style={{ "--node": `${a}px` } as CSSProperties}>
      {!last && (
        <svg aria-hidden viewBox="0 0 24 100" preserveAspectRatio="none" className={s.stretch}>
          <path d={path} fill="none" stroke="#ecd0a8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <g className={s.drawnDown}><path d={path} fill="none" stroke={["#e9b059", "#d9903f", "#c97027", "#b85a19", "#9d4509"][i]} strokeWidth="2" vectorEffect="non-scaling-stroke" /></g>
        </svg>)}
      <Dot wish={wish} />
      {wish ? <Wish year={y} title={t} text={d} /> : <div className={s.words}><Step year={y} title={t} text={d} /></div>}
    </li>
  );
}

export function FounderJourney() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fdf1e2_0%,#fbe6cc_100%)] py-9 lg:py-7">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_15%_10%,rgba(255,255,255,.7),transparent_70%)]" />
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 sm:gap-x-6 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Link href="/about/founder" className="group sm:row-span-2 sm:self-start lg:self-center" aria-label="Śrīla Haladhara Swāmī Guru Mahārāja — read his biography">
            <span className="block size-24 overflow-hidden rounded-full shadow-[0_14px_28px_-14px_rgba(90,40,5,.65)] ring-[3px] ring-white sm:size-28">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/haladhara.webp" alt="Śrīla Haladhara Swāmī Guru Mahārāja" className="h-full w-full origin-[50%_8%] scale-[1.22] object-cover transition duration-700 group-hover:scale-[1.28]" loading="lazy" />
            </span>
          </Link>
          <h2 className="font-display text-[21px] font-semibold leading-tight tracking-[-0.02em] text-[#2b1a10] sm:self-end sm:text-[23px]">How Taptajīvanam began</h2>
          <p className="col-span-2 mt-3 max-w-[820px] text-pretty text-[13.5px] leading-[1.55] text-[#525252] sm:col-span-1 sm:col-start-2 sm:mt-1 sm:self-start">Śrīla Haladhara Swāmī Guru Mahārāja, ISKCON Guru and Sannyāsī, travels and preaches Kṛṣṇa consciousness all around the world, sharing the teachings of Śrīla Prabhupāda and Śrī Śrīmad Gour Govinda Swāmī Gurudeva.</p>
          <Link href="/about/founder" className="group col-span-2 mt-2 inline-flex items-center gap-1 justify-self-start whitespace-nowrap text-[13px] font-medium text-[#853500] sm:col-span-1 sm:col-start-2 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:mt-0">Read his biography<ArrowRight size={14} className="transition group-hover:translate-x-0.5" /></Link>
        </div>
        <Across />
        <ol className={`${s.winding} ${s.card}`}>{FOUNDER_STEPS.map((step, i) => <Stop key={step[0]} step={step} i={i} last={i === FOUNDER_STEPS.length - 1} />)}</ol>
      </div>
    </section>
  );
}
