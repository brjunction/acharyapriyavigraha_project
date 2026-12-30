"use client";
/* Home page: the Thank List. Six kinds of service as the petals of one lotus; the heart of the flower tells what each one gave. */
import { useEffect, useRef, useState } from "react";
import { Lotus as LotusSign } from "@/components/lotus-icon";
import { SwanMark } from "@/components/logo";
import { THANKS } from "@/components/home/home-data";
import { FOCUS, Go, Title, W } from "./ui";
import s from "./parts.module.css";

const PETAL = "M0 -92C44 -112 88 -152 82 -196C78 -232 30 -262 0 -286C-30 -262 -78 -232 -82 -196C-88 -152 -44 -112 0 -92Z";
const BACK = "M0 -84C34 -118 74 -168 66 -214C60 -250 22 -276 0 -300C-22 -276 -60 -250 -66 -214C-74 -168 -34 -118 0 -84Z";

export function ThanksHome() {
  const [at, setAt] = useState(0), [held, setHeld] = useState(false), [seen, setSeen] = useState(false); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = box.current; if (!el) return; const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 }); io.observe(el); return () => io.disconnect(); }, []);
  useEffect(() => { if (!seen || held || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(() => setAt((x) => (x + 1) % THANKS.length), 3600); return () => clearInterval(t); }, [seen, held]);
  const [, title, text] = THANKS[at];
  return (
    <section aria-labelledby="thanks-title" className={s.sky}>
      <span aria-hidden className={s.cloud} />
      <div className={`${W} grid items-center gap-x-10 gap-y-8 py-14 sm:py-16 lg:grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)]`}>
        <div data-from="left" className="reveal">
          <LotusSign size={34} strokeWidth={1.2} className="mb-5 text-[#853500]" />
          <Title><span id="thanks-title">Our Thank List</span></Title>
          <p className="mt-4 max-w-[440px] text-[14.5px] leading-relaxed text-[#5d534b] sm:text-[16px]">This archive is built by the efforts of the disciples, grand-disciples, followers and admirers of Śrī Śrīmad Gour Govinda Swāmī Gurudeva, in many countries.</p>
          <div className="mt-8 flex flex-wrap gap-2.5"><Go href="/thank-list" look="saffron">Read the Thank List</Go><Go href="/about/contact" look="line" arrow={false}>Offer your service</Go></div>
        </div>
        <div ref={box} className="reveal" onPointerLeave={() => setHeld(false)}>
          <div className={s.flower}>
            <svg aria-hidden viewBox="-310 -310 620 620" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="pt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fffdfa" /><stop offset=".62" stopColor="#fff3e6" /><stop offset="1" stopColor="#fbd9bb" /></linearGradient>
                <linearGradient id="pt-on" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#d9762a" /><stop offset=".55" stopColor="#a8430a" /><stop offset="1" stopColor="#7a2f02" /></linearGradient>
                <linearGradient id="pt-b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fffaf4" /><stop offset=".6" stopColor="#fdebdb" /><stop offset="1" stopColor="#f7cba8" /></linearGradient>
              </defs>
              <circle r="150" fill="#fce3cd" className={s.petal} />
              {THANKS.map(([, t], i) => <g key={t} transform={`rotate(${i * 60 + 30})`}><path d={BACK} fill="url(#pt-b)" stroke="#e0a475" strokeOpacity=".45" className={s.petal} style={{ transitionDelay: `${i * 70}ms` }} /></g>)}
              {THANKS.map(([, t], i) => <g key={t} transform={`rotate(${i * 60})`}><g className={s.petal} style={{ transitionDelay: `${380 + i * 80}ms` }}>
                <path d={PETAL} fill="url(#pt)" stroke="#dca06f" strokeWidth="1.1" /><path d={PETAL} fill="url(#pt-on)" className={s.lit} data-on={i === at || undefined} /><path d="M0 -104V-262M0 -128C22 -156 40 -178 40 -206M0 -128C-22 -156 -40 -178 -40 -206" fill="none" stroke={i === at ? "#ffd9ae" : "#dca06f"} strokeOpacity=".28" /></g></g>)}
              <circle r="88" fill="#fffdf9" stroke="#e3b27f" /><circle r="80" fill="none" stroke="#e3b27f" strokeDasharray=".1 7" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            {THANKS.map(([I, t], i) => { const a = (i * 60 - 90) * Math.PI / 180, r = 31.3; return (
              <button key={t} type="button" aria-pressed={i === at} onPointerEnter={(e) => { if (e.pointerType === "mouse") { setAt(i); setHeld(true); } }} onFocus={() => setAt(i)} onClick={() => { setAt(i); setHeld(true); }} className={`${s.service} ${FOCUS}`} style={{ left: `${(50 + r * Math.cos(a)).toFixed(3)}%`, top: `${(50 + r * Math.sin(a)).toFixed(3)}%` }}><I size={20} /><span>{t}</span></button>); })}
            <div className={s.heart}><SwanMark className="w-[52%] text-[#a8430a] sm:hidden" /><p key={title} className={s.turn}>{text}</p></div>
          </div>
          <div className="mt-5 text-center sm:hidden" aria-live="polite"><p key={title} className={s.turn}><b className="block text-[16px] font-semibold text-[#1f1712]">{title}</b><span className="mx-auto mt-1 block max-w-[270px] text-[13.5px] leading-snug text-[#5d534b]">{text}</span></p></div>
        </div>
      </div>
    </section>
  );
}
