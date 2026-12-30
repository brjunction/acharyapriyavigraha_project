"use client";
/* Home page: his words for today, and those of the six days before. */
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import type { DayWords } from "@/lib/content/quotes";
import { slugify } from "@/lib/content/text";
import { QuoteActions, QuoteSource } from "@/components/tattva/quote-card";
import s from "./words-for-today.module.css";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2621d]";
const say = (day: string, o: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
/** Where a bead hangs on the thread: the lowest in the middle. */
const y = (i: number, n: number) => 13 + 28 * (1 - (((i + 0.5) / n) * 2 - 1) ** 2);

export function WordsForToday({ days }: { days: DayWords[] }) {
  const all = days.filter((d) => d.quote); const [at, setAt] = useState(all.length - 1); const row = useRef<HTMLDivElement>(null);
  const cur = all[at]; if (!cur?.quote) return null;
  const q = cur.quote, today = at === all.length - 1, n = q.text.length;
  const key = (e: React.KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); const k = Math.min(all.length - 1, Math.max(0, at + d)); setAt(k); row.current?.querySelectorAll<HTMLElement>("[role=tab]")[k]?.focus(); };
  return (
    <section aria-labelledby="words-for-today" className={`${s.ground} py-16 sm:py-20`}>
      <div className="reveal mx-auto w-full max-w-[1100px] px-5 sm:px-8">
        <div className="grid gap-x-14 gap-y-8 md:grid-cols-[250px_minmax(0,1fr)]">
          <div className="flex flex-wrap items-end gap-x-5 gap-y-4 md:block">
            <h2 id="words-for-today" className="w-full text-[24px] font-semibold leading-tight tracking-[-0.025em] text-[#1a1a1a] sm:text-[30px]">{today ? "Words for today" : say(cur.day, { weekday: "long" }) + "’s words"}</h2>
            <p className="flex items-end gap-3.5 md:mt-7"><span key={cur.day} className={`${s.num} ${s.leaf}`}>{say(cur.day, { day: "numeric" })}</span><span className="pb-0.5 text-[14px] leading-[1.4] text-[#6b5a4c]"><span className="block font-semibold text-[#1a1a1a]">{say(cur.day, { month: "long" })}</span>{say(cur.day, { weekday: "long" })}</span></p>
          </div>
          <div id="day-words" role="tabpanel" aria-live="polite" className="flex min-h-[228px] flex-col md:min-h-[212px] md:border-l md:border-[#eccfa6] md:pl-14">
            <figure key={cur.day} className={`${s.leaf} my-auto`}>
              <blockquote className={`${s.words} ${n < 110 ? "text-[25px] leading-[1.4] sm:text-[31px]" : n < 180 ? "text-[22px] leading-[1.44] sm:text-[27px]" : "text-[20px] leading-[1.48] sm:text-[24px]"}`}>{q.slug ? <Link href={`/teachings/quotes/${q.slug}`} className={`transition hover:text-[#853500] ${FOCUS}`}>{q.text}</Link> : q.text}</blockquote>
              <figcaption className="mt-5 flex items-center justify-between gap-4"><div className="min-w-0"><p className="mb-1 text-[13px] font-semibold text-[#1a1a1a]">Śrī Śrīmad Gour Govinda Swāmī</p><QuoteSource q={q} /></div><QuoteActions q={q} light /></figcaption>
            </figure>
          </div>
        </div>
        <div ref={row} role="tablist" aria-label="The last seven days" onKeyDown={key} className={`${s.week} mt-9 sm:mt-11`}>
          <svg className={s.thread} viewBox="0 0 700 56" preserveAspectRatio="none" aria-hidden><defs><linearGradient id="thread-gold"><stop offset="0" stopColor="#d9963f" stopOpacity="0" /><stop offset=".12" stopColor="#d9963f" /><stop offset=".88" stopColor="#d9963f" /><stop offset="1" stopColor="#d9963f" stopOpacity="0" /></linearGradient></defs><path d="M0 13 Q350 69 700 13" /></svg>
          <span aria-hidden className={s.now} style={{ left: `${((at + 0.5) / all.length) * 100}%`, top: y(at, all.length) }} />
          {all.map((d, i) => <button key={d.day} type="button" role="tab" aria-selected={i === at} aria-controls="day-words" tabIndex={i === at ? 0 : -1} aria-label={say(d.day, { weekday: "long", day: "numeric", month: "long" })} onClick={() => setAt(i)} className={`${s.day} ${FOCUS}`} style={{ left: `${((i + 0.5) / all.length) * 100}%`, "--y": `${y(i, all.length)}px` } as CSSProperties}><span><b>{i === all.length - 1 ? "Today" : say(d.day, { weekday: "short" })}</b>{say(d.day, { day: "numeric", month: "short" })}</span></button>)}
        </div>
        <p className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-1 text-[13.5px] font-semibold text-[#853500]">{q.topics[0] && <Link href={`/tattva/${slugify(q.topics[0])}`} className={`group inline-flex min-h-11 items-center gap-1.5 ${FOCUS}`}>More on {q.topics[0]}<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link>}<Link href="/teachings/quotes" className={`group inline-flex min-h-11 items-center gap-1.5 ${FOCUS}`}>All quotes<ArrowRight size={15} className="transition group-hover:translate-x-1" /></Link></p>
      </div>
    </section>);
}
