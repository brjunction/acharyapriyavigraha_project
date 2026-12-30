"use client";
/* The picture of a video. Under the mouse it shows three moments from the film itself, one after another. */
import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { VCard } from "@/lib/video-home";

export const dur = (s: number) => (!s ? "" : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const when = (d: string) => { if (!d) return ""; const [y, m, dd] = d.split("-").map(Number); return dd ? `${dd} ${MON[m - 1]} ${y}` : String(y); };
export const pic = (id: string, q: string = "mqdefault") => `https://i.ytimg.com/vi/${id}/${q}.jpg`;

/** Loads a picture; YouTube answers a missing one with a tiny grey picture, which does not count. */
const load = (src: string) => new Promise<boolean>((ok) => { const i = new Image(); i.onload = () => ok(i.naturalWidth > 200); i.onerror = () => ok(false); i.src = src; });

/** The sharp large picture where YouTube has one. The small one comes first and always shows the whole width and height, so nobody's head is cut. */
export function useSharp(id: string | undefined, big = true) {
  const [s, set] = useState<{ id: string; src: string } | null>(null);
  useEffect(() => { if (!big || !id) return; let on = true; const src = pic(id, "hq720"); load(src).then((ok) => { if (ok && on) set({ id, src }); }); return () => { on = false; }; }, [id, big]);
  return id ? (s?.id === id ? s.src : pic(id)) : "";
}

export function Still({ v, big = false, eager = false, className = "", children }: { v: VCard; big?: boolean; eager?: boolean; className?: string; children?: React.ReactNode }) {
  const box = useRef<HTMLSpanElement>(null); const [near, setNear] = useState(false); const src = useSharp(v.yt, big && near); const [k, setK] = useState(-1); const run = useRef<{ on: boolean; t?: ReturnType<typeof setInterval> }>({ on: false });
  const stop = () => { run.current.on = false; clearInterval(run.current.t); setK(-1); };
  useEffect(() => { const r = run.current; return () => { r.on = false; clearInterval(r.t); }; }, []);
  // the sharp picture is fetched only when its place comes near the screen
  useEffect(() => { const el = box.current; if (!big || !el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); o.disconnect(); } }, { rootMargin: "300px" }); o.observe(el); return () => o.disconnect(); }, [big]);
  const start = async (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const r = run.current; r.on = true;
    await new Promise((x) => setTimeout(x, 260)); if (!r.on) return;
    const ok = await Promise.all([1, 2, 3].map((n) => load(pic(v.yt, `mq${n}`)))); if (!r.on || ok.includes(false)) return;
    let n = 0; setK(0); clearInterval(r.t); r.t = setInterval(() => { n = (n + 1) % 3; setK(n); }, 850);
  };
  return (
    <span ref={box} onPointerEnter={start} onPointerLeave={stop} className={`relative block overflow-hidden rounded-xl bg-[#1a1412] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" className="aspect-video w-full object-cover" />
      {k >= 0 && [1, 2, 3].map((n) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={n} src={pic(v.yt, `mq${n}`)} alt="" className={`absolute inset-0 aspect-video w-full object-cover transition-opacity duration-500 ${n - 1 === k ? "opacity-100" : "opacity-0"}`} />)}
      {v.fresh && <span className="absolute left-2 top-2 rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[#7a3305]">New</span>}
      <span aria-hidden className={`absolute bottom-2 left-2 flex items-center justify-center rounded-full bg-white text-[#1b110c] opacity-0 shadow-lg transition duration-300 group-hover:opacity-100 ${big ? "size-11" : "size-8"}`}><Play size={big ? 18 : 13} fill="currentColor" className="ml-0.5" /></span>
      {v.seconds > 0 && <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] tabular-nums text-white">{dur(v.seconds)}</span>}
      {children}
    </span>
  );
}
