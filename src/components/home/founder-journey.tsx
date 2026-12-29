"use client";
/* How Taptajīvanam began — one golden line through the years.
   Laptop: the line flows across a translucent card, years standing above and hanging below it. Phone and tablet: the same line
   winds down the page. It draws itself once as it comes into view, each year lights as the line reaches it, and then a small
   glint travels along it. Every step's words are always shown in full; 2019, the wish this site fulfils, stands open. */
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { FOUNDER_STEPS } from "@/components/home/home-data";
import { VMask } from "@/components/motifs";
import s from "./founder-journey.module.css";

const WISH = "2019";

/** Laptop: where each year sits on the line (x, % of the card) and where its words begin and end. Even steps stand above. */
const PLACES = [{ x: 5, from: 5, to: 31 }, { x: 18, from: 18, to: 42 }, { x: 36, from: 36, to: 62 }, { x: 53, from: 45, to: 77 }, { x: 67, from: 67, to: 97 }, { x: 81, from: 81, to: 98 }];
const H = 120, CREST = 26, TROUGH = 94, DRAW = 2.8;
const isUp = (i: number) => i % 2 === 0;
const CURVE = (() => {
  const p = [[0, 70], ...PLACES.map((q, i) => [q.x * 10, isUp(i) ? CREST : TROUGH]), [1000, 56]];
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

/** 2019 — the saffron panel, a mandala turning very slowly at its corner. */
function Wish({ year, title, text }: { year: string; title: string; text: string }) {
  return (
    <div className={s.wish}>
      <VMask name="mandala-saffron" className={s.mandala} />
      <span aria-hidden className={s.sheen} />
      <p className="relative font-display text-[34px] font-bold leading-none tabular-nums text-[#ffd98a] sm:text-[40px]">{year}</p>
      <h3 className="relative mt-3 text-[21px] font-semibold leading-[1.25] tracking-[-0.01em] text-white sm:text-[23px]">{title}</h3>
      <p className="relative mt-2 text-[16px] leading-[1.6] text-[#fdeeda]">{text}</p>
    </div>
  );
}
function Step({ year, title, text }: { year: string; title: string; text: string }) {
  return (
    <>
      <p className={`${s.year} font-display text-[24px] font-bold leading-none tabular-nums`}>{year}</p>
      <h3 className="mt-2 text-[17px] font-semibold leading-snug text-[#1a1a1a]">{title}</h3>
      <p className="mt-1 text-[15.5px] leading-[1.55] text-[#525252]">{text}</p>
    </>
  );
}

function Across() {
  const [ref, on] = useSeen<HTMLDivElement>("-25%");
  return (
    <div ref={ref} data-on={on} className={`${s.across} ${s.card}`} style={{ "--draw": `${DRAW}s` } as CSSProperties}>
      <div className={s.lineBox} style={{ height: H }} aria-hidden>
        <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <Gold id="fj-across" />
          <path d={CURVE} fill="none" stroke="#ecd0a8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <g className={s.drawn}><path d={CURVE} fill="none" stroke="url(#fj-across)" strokeWidth="3" vectorEffect="non-scaling-stroke" /></g>
          <path d={CURVE} pathLength={100} fill="none" stroke="#ffc34d" strokeWidth="5" strokeLinecap="round" className={s.glint} />
        </svg>
      </div>
      <ol className="contents">
        {FOUNDER_STEPS.map(([y, t, d], i) => {
          const p = PLACES[i]; const up = isUp(i); const wish = y === WISH;
          return (
            <li key={y} className={`${s.item} ${up ? s.up : s.down}`} style={{ gridColumn: `${p.from + 1} / ${p.to + 1}`, "--at": `${(p.x / 100) * DRAW}s`, "--node": `${((p.x - p.from) / (p.to - p.from)) * 100}%`, "--gapY": `${up ? CREST : H - TROUGH}px` } as CSSProperties}>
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
  const wish = y === WISH; const a = i % 2 ? 25 : 7, b = i % 2 ? 7 : 25;
  const path = `M${a},0 C${a},45 ${b},55 ${b},100`;
  return (
    <li ref={ref} data-on={on} className={`${s.stop} ${wish ? s.stopWish : ""}`} style={{ "--node": `${a}px` } as CSSProperties}>
      {!last && (
        <svg aria-hidden viewBox="0 0 32 100" preserveAspectRatio="none" className={s.stretch}>
          <path d={path} fill="none" stroke="#ecd0a8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <g className={s.drawnDown}><path d={path} fill="none" stroke={["#e9b059", "#d9903f", "#c97027", "#b85a19", "#9d4509"][i]} strokeWidth="3" vectorEffect="non-scaling-stroke" /></g>
        </svg>)}
      <Dot wish={wish} />
      {wish ? <Wish year={y} title={t} text={d} /> : <div className={s.words}><Step year={y} title={t} text={d} /></div>}
    </li>
  );
}

export function FounderJourney() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fdf1e2_0%,#fbe6cc_100%)] py-12 sm:py-16">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_15%_10%,rgba(255,255,255,.7),transparent_70%)]" />
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:gap-7 sm:text-left">
          <Link href="/about/founder" className="group shrink-0" aria-label="Śrīla Haladhara Swāmī Guru Mahārāja — read his biography">
            <span className="block size-28 overflow-hidden rounded-full shadow-[0_18px_36px_-18px_rgba(90,40,5,.6)] ring-4 ring-white sm:size-36">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/photos/haladhara.webp" alt="Śrīla Haladhara Swāmī Guru Mahārāja" className="h-full w-full object-cover object-[50%_20%] transition duration-700 group-hover:scale-[1.04]" loading="lazy" />
            </span>
          </Link>
          <div className="min-w-0">
            <h2 className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#2b1a10] sm:text-[36px]">How Taptajīvanam began</h2>
            <p className="mt-2 max-w-[720px] text-[16px] leading-relaxed text-[#525252]">Śrīla Haladhara Swāmī Guru Mahārāja, ISKCON Guru and Sannyāsī, travels and preaches Kṛṣṇa consciousness all around the world, sharing the teachings of Śrīla Prabhupāda and Śrī Śrīmad Gour Govinda Swāmī Gurudeva.</p>
            <Link href="/about/founder" className="group mt-2 inline-flex items-center gap-1 text-[16px] font-medium text-[#853500]">Read his biography<ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></Link>
          </div>
        </div>
        <Across />
        <ol className={`${s.winding} ${s.card}`}>{FOUNDER_STEPS.map((step, i) => <Stop key={step[0]} step={step} i={i} last={i === FOUNDER_STEPS.length - 1} />)}</ol>
      </div>
    </section>
  );
}
