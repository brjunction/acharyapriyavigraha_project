"use client";
/* His life. On a laptop the year stands still at the side and turns as the reader comes to it; on a phone a line runs down beside the words. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./about.module.css";

export function FounderLife({ chapters }: { chapters: { year: string; title: string; body: ReactNode; wish?: boolean }[] }) {
  const [at, setAt] = useState(0); const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = [...(box.current?.querySelectorAll<HTMLElement>("[data-chapter]") || [])]; let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const line = window.innerHeight * 0.42; let k = 0; els.forEach((e, i) => { if (e.getBoundingClientRect().top < line) k = i; }); setAt(k); }); };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return (
    <div ref={box} className={s.life}>
      <div className={s.rail}>
        <div className={s.roll} aria-hidden>{chapters.map((c, i) => <b key={c.year} data-at={i === at ? "now" : i < at ? "past" : "next"}>{c.year}</b>)}</div>
        <nav aria-label="Years of his life" className={s.steps} style={{ "--far": at / (chapters.length - 1) } as CSSProperties}>
          {chapters.map((c, i) => <a key={c.year} href={`#y${c.year}`} aria-current={i === at ? "step" : undefined} data-lit={i <= at ? "" : undefined}>{c.title}</a>)}
        </nav>
      </div>
      <div>
        {chapters.map((c) => (
          <section key={c.year} id={`y${c.year}`} data-chapter className={s.chapter} aria-label={`${c.year}: ${c.title}`}>
            <p className={s.chapterYear}>{c.year}</p>
            {c.wish ? c.body : <><h3 className="mt-0.5 text-[20px] leading-snug text-ink sm:text-[23px]">{c.title}</h3>{c.body}</>}
          </section>))}
      </div>
    </div>
  );
}
