"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { usePlayer } from "@/components/providers";
import type { Row, Thing } from "./model";
import { isRelic } from "./relics";

/** Plays in the site's own player when there is a recording, and is a plain link otherwise. */
export function PlayRow({ r, className = "" }: { r: Row; className?: string }) {
  const { play, track, playing, toggle } = usePlayer(); const on = track?.slug === r.track?.slug && !!r.track;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {r.track && <button onClick={() => (on ? toggle() : play(r.track!))} aria-label={`${on && playing ? "Pause" : "Play"} ${r.title}`} className={`flex size-10 shrink-0 items-center justify-center rounded-full transition ${on && playing ? "bg-saffron text-white" : "bg-[#f6eadb] text-saffron hover:bg-saffron hover:text-white"}`}>{on && playing ? <span className="flex gap-[3px]"><i className="block h-3.5 w-[3px] rounded-sm bg-current" /><i className="block h-3.5 w-[3px] rounded-sm bg-current" /></span> : <Play size={15} fill="currentColor" className="ml-0.5" />}</button>}
      <Link href={r.href} className="group min-w-0 flex-1 py-1"><span className="block truncate text-[14.5px] text-ink group-hover:text-saffron">{r.title}</span>{r.sub && <span className="block truncate text-[12.5px] text-ink-3">{r.sub}</span>}</Link>
    </div>
  );
}

/** What opens when something in the house is touched: the whole picture, its words, and the way to its page. */
export function Panel({ thing, list, onOpen }: { thing: Thing | null; list: Thing[]; onOpen: (id: string | null) => void }) {
  const box = useRef<HTMLDivElement>(null); const from = useRef<Element | null>(null); const last = useRef<Thing | null>(null); if (thing) last.current = thing; const t = last.current;
  const i = thing ? list.findIndex((x) => x.id === thing.id) : -1; const step = (d: number) => list.length && onOpen(list[(i + d + list.length) % list.length].id); const shown = !!thing;
  useEffect(() => { if (shown) { from.current = document.activeElement; box.current?.focus({ preventScroll: true }); } else if (from.current instanceof HTMLElement) { from.current.focus({ preventScroll: true }); from.current = null; } }, [shown]);
  useEffect(() => { if (!shown) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") onOpen(null); if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  const pic = t && (t.full || (t.kind === "belonging" && t.img)); const ic = "flex size-11 items-center justify-center rounded-full text-ink-2 transition hover:bg-[#f6eadb] hover:text-saffron";
  return (
    <div ref={box} role="dialog" aria-label={t?.title} tabIndex={-1} inert={!shown} className={`bh-panel ${shown ? "is-open" : ""}`}>
      {t && <>
        <div className="flex shrink-0 items-center justify-between border-b border-line px-2 py-1.5"><div className="flex items-center">{list.length > 1 && <><button className={ic} onClick={() => step(-1)} aria-label="Previous"><ChevronLeft size={19} /></button><span className="min-w-[52px] text-center text-[12.5px] tabular-nums text-ink-3">{Math.max(1, i + 1)} of {list.length}</span><button className={ic} onClick={() => step(1)} aria-label="Next"><ChevronRight size={19} /></button></>}</div><button className={ic} onClick={() => onOpen(null)} aria-label="Close"><X size={19} /></button></div>
        <div key={t.id} className="bh-panel-in min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {t.film && <div className="aspect-video w-full bg-black"><iframe src={`https://www.youtube-nocookie.com/embed/${t.film}?rel=0`} title={t.title} className="h-full w-full" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>}
          {pic && <div className={isRelic(pic) ? "bh-relic-bg flex justify-center px-10 py-8" : "flex justify-center bg-[#f7f0e4] p-4 sm:p-5"}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={pic} alt={t.title} className={isRelic(pic) ? "h-[190px] w-auto object-contain" : "max-h-[44vh] w-auto max-w-full rounded-[3px] object-contain shadow-[0_10px_30px_-14px_rgba(60,25,0,.5)] sm:max-h-[52vh]"} /></div>}
          <div className="px-5 pb-8 pt-5 sm:px-6">
            {t.sub && <p className="text-[13px] text-ink-3">{t.sub}</p>}
            <h2 className="mt-1 text-[20px] font-semibold leading-snug text-ink">{t.title}</h2>
            {t.example && <p className="mt-3 rounded-lg bg-[#fbf3e4] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#6b4413]">An example for now, with a drawn picture, not the article itself.</p>}
            {t.text && <p className={`mt-3 leading-[1.7] text-ink-2 ${t.kind === "memory" ? "text-[16px] text-ink" : "text-[14.5px]"}`}>{t.text}</p>}
            {t.paras && <div className="mt-4 space-y-3 text-[15px] leading-[1.75] text-ink">{t.paras.map((x) => <p key={x}>{x}</p>)}</div>}
            {t.rows && <div className="mt-3 divide-y divide-line border-y border-line">{t.rows.map((r) => <PlayRow key={r.href + r.title} r={r} className="py-2" />)}</div>}
            {t.names && <><ul className="mt-4 columns-1 gap-x-6 text-[13.5px] leading-[1.95] text-ink-2 sm:columns-2">{t.names.map((x) => <li key={x} className="break-inside-avoid">{x}</li>)}</ul><p className="mt-4 text-[12px] text-ink-3">Names from Ananda Sambada, gourgovindaswami.org</p></>}
            <Link href={t.href} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-saffron px-5 py-2.5 text-[14px] font-medium text-white transition hover:brightness-110">{t.cta}<ArrowRight size={15} /></Link>
          </div>
        </div>
      </>}
    </div>
  );
}
