"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Expand, Info, MapPin, Shrink, Sparkles, X, ZoomIn, ZoomOut } from "lucide-react";
import { thumb, type Img } from "@/lib/archive/config";
import { Portal } from "@/components/ui/portal";

type About = { title?: string | null; place?: string | null; year?: string | number | null; occasion?: string | null };

/** Photos as a grid; one opens in the viewer: the photograph large on a quiet dark ground, with its place, year and
    occasion beside it, a strip of all photographs below, and zoom, keyboard and swipe. What a photo does not say of
    itself it takes from its album. Everything shown is written in the Studio (Gallery). */
export function Gallery({ images, masonry, about }: { images: Img[]; masonry?: boolean; about?: About }) {
  const [at, setAt] = useState<number | null>(null);
  return (
    <>
      <div className={masonry ? "columns-2 gap-3 sm:columns-3 lg:columns-4 [&>button]:mb-3" : "grid grid-cols-2 gap-2 sm:grid-cols-3"}>
        {images.map((x, i) => { const line = [x.occasion, x.place, x.year].filter(Boolean).join(" · "); return (
          <button key={x.url + i} onClick={() => setAt(i)} aria-label={`Open photo ${i + 1}${x.caption ? `: ${x.caption}` : ""}`} className="group relative block w-full break-inside-avoid overflow-hidden rounded-lg bg-band text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(x.url)!} width={x.w} height={x.h} alt={x.caption || ""} loading="lazy" className={`w-full transition duration-500 group-hover:scale-[1.025] ${masonry ? "h-auto min-h-24" : "aspect-square object-cover"}`} />
            {(x.caption || line) && <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pb-2.5 pt-10 text-white opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100"><span className="line-clamp-2 block text-[12.5px] font-medium leading-snug">{x.caption || line}</span>{x.caption && line && <span className="line-clamp-1 block text-[11.5px] text-white/75">{line}</span>}</span>}
          </button>); })}
      </div>
      {at !== null && <Viewer images={images} at={at} setAt={setAt} about={about} />}
    </>
  );
}

function Viewer({ images, at, setAt, about }: { images: Img[]; at: number; setAt: (n: number | null) => void; about?: About }) {
  const n = images.length; const m = images[at]; const box = useRef<HTMLDivElement>(null); const strip = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState(true); const [zoom, setZoom] = useState(false); const [spot, setSpot] = useState("50% 50%"); const [full, setFull] = useState(false); const x0 = useRef<number | null>(null);
  const go = useCallback((d: number) => { setZoom(false); setAt((at + d + n) % n); }, [at, n, setAt]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setAt(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); if (e.key === "i") setInfo((v) => !v); if (e.key === "z") setZoom((v) => !v); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [go, setAt]);
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = "hidden"; const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => { document.body.style.overflow = o; document.removeEventListener("fullscreenchange", f); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }; }, []);
  useEffect(() => { strip.current?.children[at]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); [1, -1].forEach((d) => { const i = new Image(); i.src = images[(at + d + n) % n].url; }); }, [at, images, n]);
  const facts = ([[MapPin, "Place", m.place || about?.place], [CalendarDays, m.date ? "Date" : "Year", m.date || m.year || about?.year], [Sparkles, "Occasion", m.occasion || about?.occasion]] as const).map(([I, l, v]) => [I, l, v ? String(v) : ""] as const);
  const missing = facts.some(([, , v]) => !v);
  const btn = "flex size-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/12 hover:text-white";
  return (
    <Portal><div ref={box} role="dialog" aria-modal="true" aria-label="Photograph" className="pv fixed inset-0 z-[140] flex flex-col bg-[#100c0a] text-white">
      <div className="flex h-14 shrink-0 items-center gap-1 px-3 sm:px-5">
        <p className="min-w-0 flex-1 truncate text-[13.5px] text-white/70">{about?.title && <span className="font-medium text-white">{about.title}</span>}<span className={`tabular-nums ${about?.title ? "ml-3" : ""}`}>{at + 1} / {n}</span></p>
        <button className={`${btn} max-sm:hidden`} onClick={() => setZoom(!zoom)} aria-label={zoom ? "Fit to screen" : "Enlarge"} title={zoom ? "Fit to screen (Z)" : "Enlarge (Z)"}>{zoom ? <ZoomOut size={19} /> : <ZoomIn size={19} />}</button>
        <button className={`${btn} max-sm:hidden`} onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())?.catch?.(() => {})} aria-label={full ? "Leave full screen" : "Full screen"} title="Full screen">{full ? <Shrink size={18} /> : <Expand size={18} />}</button>
        <button className={`${btn} ${info ? "bg-white/12 text-white" : ""}`} onClick={() => setInfo(!info)} aria-pressed={info} aria-label="About this photograph" title="About this photograph (I)"><Info size={19} /></button>
        <button className={btn} onClick={() => setAt(null)} aria-label="Close" title="Close (Esc)"><X size={21} /></button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 sm:px-20" onClick={(e) => { if (e.target === e.currentTarget) setAt(null); }}
            onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (x0.current === null || n < 2) return; const d = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={m.url} src={m.url} alt={m.caption || about?.title || "Photograph"} onClick={() => setZoom(!zoom)} onMouseMove={(e) => { if (!zoom) return; const b = e.currentTarget.parentElement!.getBoundingClientRect(); setSpot(`${((e.clientX - b.left) / b.width) * 100}% ${((e.clientY - b.top) / b.height) * 100}%`); }}
              className="pv-photo max-h-full max-w-full rounded-[2px] object-contain transition-transform duration-300" style={{ transform: zoom ? "scale(2.2)" : undefined, transformOrigin: spot, cursor: zoom ? "zoom-out" : "zoom-in" }} />
            {n > 1 && <><button onClick={() => go(-1)} aria-label="Previous" className="absolute left-4 flex size-12 items-center justify-center rounded-full bg-black/35 text-white/85 ring-1 ring-white/15 transition hover:bg-white/15 max-sm:hidden"><ChevronLeft size={24} /></button>
              <button onClick={() => go(1)} aria-label="Next" className="absolute right-4 flex size-12 items-center justify-center rounded-full bg-black/35 text-white/85 ring-1 ring-white/15 transition hover:bg-white/15 max-sm:hidden"><ChevronRight size={24} /></button></>}
          </div>
          {n > 1 && <div ref={strip} className="flex shrink-0 gap-2 overflow-x-auto px-3 py-3 [scrollbar-width:none] sm:[justify-content:safe_center] sm:px-5 sm:py-4">{images.map((x, i) => (
            <button key={x.url + i} onClick={() => { setZoom(false); setAt(i); }} aria-label={`Photo ${i + 1}`} aria-current={i === at} className={`size-12 shrink-0 overflow-hidden rounded-md transition sm:size-14 ${i === at ? "ring-2 ring-[#f0c46a] ring-offset-2 ring-offset-[#100c0a]" : "opacity-50 hover:opacity-100"}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(x.url)!} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_22%]" /></button>))}</div>}
        </div>
        {info && <aside className="shrink-0 border-t border-white/10 bg-[#191310] px-5 pb-6 pt-4 lg:w-[320px] lg:overflow-y-auto lg:border-l lg:border-t-0 lg:px-7 lg:pt-8">
          {m.caption && <p className="mb-4 text-[15px] leading-relaxed text-white lg:mb-7 lg:text-[16px]">{m.caption}</p>}
          <dl className="grid grid-cols-3 gap-3 lg:block lg:space-y-5">{facts.filter(([, , v]) => v).map(([I, l, v]) => (
            <div key={l} className="min-w-0 lg:flex lg:gap-3.5"><span className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[#f0c46a] lg:flex"><I size={16} strokeWidth={1.7} /></span><div className="min-w-0"><dt className="text-[11.5px] text-white/50">{l}</dt><dd className="break-words text-[14px] leading-snug text-white lg:text-[15px]">{v}</dd></div></div>))}</dl>
          {missing && <p className="text-[12.5px] leading-relaxed text-white/60 [dl:not(:empty)+&]:mt-4 lg:[dl:not(:empty)+&]:mt-8 lg:[dl:not(:empty)+&]:border-t lg:[dl:not(:empty)+&]:border-white/10 lg:[dl:not(:empty)+&]:pt-5">{facts.some(([, , v]) => v) ? "Do you know more about this photograph?" : "The place, year and occasion of this photograph are not known yet. Do you know them?"} <a href="/about/contact" className="text-[#f0c46a] underline-offset-4 hover:underline">Tell us</a></p>}
        </aside>}
      </div>
    </div></Portal>
  );
}
