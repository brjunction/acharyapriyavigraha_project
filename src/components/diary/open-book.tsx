"use client";
import { useEffect, useRef, useState } from "react";

/** The diary as a book that opens when you come to it: closed until it is in view, then the cover turns once.
    Without scripts, or when less motion is asked for, it simply lies open. */
export function OpenBook({ cover, children }: { cover: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null); const [state, setState] = useState<"open" | "closed" | "turning">("open");
  useEffect(() => {
    const el = ref.current; if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight * 0.75) return;
    setState("closed"); let t: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setState("turning"); t = setTimeout(() => setState("open"), 2100); } }, { rootMargin: "0px 0px -38% 0px" });
    io.observe(el); return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div ref={ref} data-book={state} className="dbw mx-auto max-w-[1020px]">
      <div className="db"><div className="db-in px-6 pb-7 pt-8 sm:px-10 md:px-12 md:pt-11">{children}</div></div>
      {state !== "open" && <div aria-hidden className="db-stage"><div className="db-cover"><span className="db-front"><span className="flex h-full flex-col items-center justify-center gap-4 border border-[#f0c88a]/50 p-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt="" className="min-h-0 max-h-[62%] max-w-[72%] object-cover" /><span className="text-[22px] font-medium text-[#ffe9c6]">Devotional Diary</span></span></span><span className="db-back" /></div></div>}
    </div>
  );
}
