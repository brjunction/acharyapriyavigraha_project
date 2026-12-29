"use client";
/* The whole day of the radio on one line, midnight to midnight: tall bars are lectures, saffron ones bhajanas. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { Slot } from "@/lib/radio/schedule";
import { hhmm, length } from "./time";
import css from "./radio.module.css";

const H = 56;
const rnd = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };

export function Day({ slots, from, now, onHear }: { slots: Slot[]; from: number; now: number; onHear: (x: Slot) => void }) {
  const box = useRef<HTMLDivElement>(null); const [w, setW] = useState(0);
  const [hot, setHot] = useState<number | null>(null); const [pin, setPin] = useState<number | null>(null);
  useEffect(() => { const el = box.current!; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  useEffect(() => { if (pin === null) return; const h = (e: Event) => { if (!box.current?.contains(e.target as Node)) setPin(null); }; const k = (e: KeyboardEvent) => { if (e.key === "Escape") setPin(null); }; document.addEventListener("pointerdown", h); document.addEventListener("keydown", k); return () => { document.removeEventListener("pointerdown", h); document.removeEventListener("keydown", k); }; }, [pin]);
  const to = from + 86400; const X = (t: number) => ((t - from) / 86400) * w;
  const today = useMemo(() => slots.filter((x) => x.e > from && x.s < to), [slots, from, to]);
  const bars = useMemo(() => (w ? today.map((x) => {
    const a = Math.max(0, X(x.s)), b = Math.min(w, X(x.e)), n = Math.max(1, Math.round((b - a) / 4.6)), step = (b - a) / n;
    return Array.from({ length: n }, (_, i) => { const u = n < 3 ? 0.5 : (i + 0.5) / n; // each recording swells and comes to rest, so one can be told from the next
      const env = x.kind === "bhajan" ? 0.62 : 0.2 + 0.8 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.6); const hh = Math.max(4, H * env * (0.42 + 0.58 * rnd(x.s % 9973, i))); return { x: a + step * i + (step - Math.min(2.4, step * 0.6)) / 2, w: Math.min(2.4, step * 0.6), h: hh }; });
  }) : []), [today, w, from]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (cx: number) => { const r = box.current!.getBoundingClientRect(); const t = from + ((cx - r.left) / r.width) * 86400; const i = today.findIndex((x) => t >= x.s && t < x.e); return i < 0 ? null : i; };
  const shown = pin ?? hot; const x = shown === null ? null : today[shown];
  const hours = w > 700 ? 3 : 6;
  return (
    <div className={`${css.day} px-5 pb-3 pt-4 sm:px-9 lg:px-14`}>
      <div className="flex items-baseline justify-between text-[11.5px] text-[#fbefe1]/60">
        <p className="font-medium text-[#fbefe1]/85">Today on the radio</p>
        <p className="flex items-center gap-3"><span className="flex items-center gap-1.5"><i className="h-2.5 w-[3px] rounded-full bg-[#fbefe1]" />Lecture</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-[3px] rounded-full bg-[#ffa964]" />Bhajana</span></p>
      </div>
      <div ref={box} className="relative mt-2.5" style={{ height: H }}>
        {w > 0 && <svg aria-hidden className={css.bars} width={w} height={H} onPointerMove={(e) => e.pointerType === "mouse" && setHot(pick(e.clientX))} onPointerLeave={() => setHot(null)} onClick={(e) => { const i = pick(e.clientX); setPin(i === pin ? null : i); }}>
          <rect width={w} height={H} fill="transparent" />
          {today.map((s, i) => <g key={s.s} className={[s.kind === "bhajan" ? css.song : "", s.e <= now ? css.past : s.s <= now ? css.on : "", i === shown ? css.hot : ""].join(" ")}>
            {bars[i]?.map((b, k) => <rect key={k} x={b.x} y={(H - b.h) / 2} width={b.w} height={b.h} rx={b.w / 2} style={{ animationDelay: `${Math.round((b.x / w) * 900)}ms` }} />)}</g>)}
        </svg>}
        {w > 0 && now > from && now < to && <span aria-hidden className={css.now} style={{ left: X(now) }} />}
        {x && <div className={css.tip} style={{ left: Math.max(0, Math.min(w - 270, X((x.s + x.e) / 2) - 135)), pointerEvents: pin === null ? "none" : undefined }}>
          <p className="text-[11.5px] tabular-nums text-ink-3">{hhmm(x.s)} to {hhmm(x.e)} · {length(x.e - x.s)}{x.s <= now && x.e > now ? " · on air now" : ""}</p>
          <p className="mt-0.5 text-[13.5px] font-semibold leading-snug">{x.title}</p><p className="mt-0.5 text-[12px] text-ink-3">{x.sub}</p>
          {pin !== null && <button onClick={() => { onHear(x); setPin(null); }} className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-[12px] font-medium text-white hover:bg-saffron"><Play size={11} fill="currentColor" strokeWidth={0} />Hear it from the beginning</button>}
        </div>}
      </div>
      <div className="mt-1.5 flex justify-between text-[10.5px] tabular-nums text-[#fbefe1]/50">{Array.from({ length: 24 / hours + 1 }, (_, i) => { const h = (i * hours) % 24; return <span key={i} className="w-0"><span className={`block w-10 ${i === 0 ? "" : i * hours === 24 ? "-translate-x-full text-right" : "-translate-x-1/2 text-center"}`}>{h % 12 || 12} {h < 12 ? "AM" : "PM"}</span></span>; })}</div>
    </div>
  );
}
