"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Img } from "@/lib/archive/config";
import { Portal } from "@/components/ui/portal";

type About = { place?: string | null; year?: string | number | null; occasion?: string | null };

/** Photos as a grid; click one to view it large, with its specifications (place, year, occasion) beside it, arrows,
    swipe and keyboard. A photo without its own place or year takes them from its album. */
export function Gallery({ images, masonry, about }: { images: Img[]; masonry?: boolean; about?: About }) {
  const [at, setAt] = useState<number | null>(null); const x0 = useRef<number | null>(null); const n = images.length;
  const go = (d: number) => setAt((a) => (a === null ? a : (a + d + n) % n));
  const open = at !== null;
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setAt(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const m = at !== null ? images[at] : null;
  const spec: [string, string][] = m ? [["Place", m.place || about?.place || ""], ["Year", m.year || m.date || String(about?.year || "")], ["Occasion", m.occasion || about?.occasion || ""]] : [];
  const missing = spec.some(([, v]) => !v);
  return (
    <>
      <div className={masonry ? "columns-2 gap-3 sm:columns-3 lg:columns-4 [&>button]:mb-3" : "grid grid-cols-2 gap-2 sm:grid-cols-3"}>
        {images.map((x, i) => (
          <button key={x.url + i} onClick={() => setAt(i)} aria-label={`Open photo ${i + 1}${x.caption ? `: ${x.caption}` : ""}`} className="group block w-full break-inside-avoid overflow-hidden rounded-lg bg-band text-left">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={x.url} alt={x.caption || ""} loading="lazy" className={`w-full transition duration-300 group-hover:opacity-90 ${masonry ? "h-auto min-h-24" : "aspect-square object-cover"}`} />
            {masonry && x.caption && <span className="block px-2 py-1.5 text-[16px] leading-snug text-ink-2">{x.caption}</span>}
          </button>))}
      </div>
      {m && <Portal><div role="dialog" aria-modal="true" aria-label="Photograph" className="fixed inset-0 z-[140] flex flex-col bg-[#140b06]/[0.97] lg:flex-row" onClick={() => setAt(null)}>
        <button aria-label="Close" onClick={() => setAt(null)} className="absolute right-3 top-3 z-10 rounded-full bg-black/40 p-2.5 text-white transition hover:bg-white/15"><X size={22} /></button>
        <div className="relative flex min-h-0 flex-1 items-center justify-center p-3 sm:p-8 sm:px-16" onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (x0.current === null || n < 2) return; const d = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={m.url} src={m.url} alt={m.caption || ""} className="max-h-full max-w-full rounded-[3px] object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]" />
          {n > 1 && <><button onClick={() => go(-1)} className="absolute left-2 rounded-full bg-black/45 p-2.5 text-white transition hover:bg-white/20 sm:left-3" aria-label="Previous"><ChevronLeft size={22} /></button>
            <button onClick={() => go(1)} className="absolute right-2 rounded-full bg-black/45 p-2.5 text-white transition hover:bg-white/20 sm:right-3" aria-label="Next"><ChevronRight size={22} /></button></>}
        </div>
        <aside onClick={(e) => e.stopPropagation()} className="max-h-[42svh] shrink-0 overflow-y-auto border-t border-[#e8c766]/25 bg-[#fffaf2] px-5 py-4 text-ink lg:flex lg:max-h-none lg:w-[340px] lg:flex-col lg:justify-center lg:border-l lg:border-t-0 lg:px-8 lg:py-16">
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-[20px] font-bold text-[#853500] lg:text-[24px]">Specifications</h2><span className="text-[15px] tabular-nums text-ink-3">{at! + 1} of {n}</span></div>
          {m.caption && <p className="mt-1.5 text-[18px] leading-snug text-ink-2 lg:mt-3">{m.caption}</p>}
          <dl className="mt-3 grid grid-cols-3 gap-x-4 lg:mt-6 lg:block lg:divide-y lg:divide-[#eadcc0] lg:border-y lg:border-[#eadcc0]">
            {spec.map(([l, v]) => <div key={l} className="min-w-0 lg:py-3.5"><dt className="text-[15px] text-ink-3">{l}</dt><dd className={`break-words text-[17px] leading-snug lg:text-[20px] ${v ? "font-bold" : "italic text-ink-3"}`}>{v || "Not yet recorded"}</dd></div>)}
          </dl>
          {missing && <p className="mt-3 text-[16px] leading-snug text-ink-2 lg:mt-5">Do you know more about this photograph? <a href="/about/contact" className="text-[#853500] underline underline-offset-2">Tell us</a></p>}
        </aside>
      </div></Portal>}
    </>
  );
}
