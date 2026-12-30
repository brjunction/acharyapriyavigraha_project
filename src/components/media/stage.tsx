"use client";
/* The stage at the top of Videos: one film from every part of the archive. They take turns by themselves, and play right here. */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play, Shuffle } from "lucide-react";
import type { VCard } from "@/lib/video-home";
import { watchHref } from "@/lib/video-layouts";
import { usePlayer } from "@/components/providers";
import { dur, pic, useSharp, when } from "./still";
import css from "./videos.module.css";

export function Stage({ first, turn, total }: { first: VCard[]; turn: number; total: number }) {
  const [set, setSet] = useState({ turn, items: first }); const [i, setI] = useState(0); const [play, setPlay] = useState(false); const [hold, setHold] = useState(false); const [seen, setSeen] = useState(true); const [busy, setBusy] = useState(false);
  const box = useRef<HTMLElement>(null); const row = useRef<HTMLDivElement>(null); const audio = usePlayer();
  const v = set.items[i] || set.items[0]; const src = useSharp(v?.yt); const last = useRef(v?.yt); const [glow, setGlow] = useState<string[]>([v?.yt]);
  useEffect(() => { if (!v || last.current === v.yt) return; setGlow([last.current!, v.yt]); last.current = v.yt; }, [v]);
  const others = useCallback(async () => {
    setBusy(true);
    try { const r = await fetch(`/api/videos/turn?turn=${set.turn + 1}`); if (!r.ok) throw 0; const d = await r.json(); if (d.items?.length) { setSet({ turn: d.turn, items: d.items }); setPlay(false); } } catch {}
    setI(0); setBusy(false);
  }, [set.turn]);
  // it rests when nobody is looking
  useEffect(() => { const el = box.current; if (!el) return; let inView = true; const say = () => setSeen(inView && !document.hidden); const io = new IntersectionObserver(([e]) => { inView = e.intersectionRatio > 0.35; say(); }, { threshold: [0, 0.35, 0.6] }); io.observe(el); document.addEventListener("visibilitychange", say); return () => { io.disconnect(); document.removeEventListener("visibilitychange", say); }; }, []);
  // on a phone the small pictures follow the film (only sideways: the page itself does not move)
  useEffect(() => { const r = row.current, el = r?.children[i] as HTMLElement | undefined; if (r && el && r.scrollWidth > r.clientWidth) r.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" }); }, [i]);
  if (!v) return null;
  const next = () => { if (i + 1 < set.items.length) setI(i + 1); else others(); };
  // the picture before stays underneath while the new one comes, and the next one is already waiting: never a black moment
  const [under, setUnder] = useState(""); useEffect(() => { const t = setTimeout(() => setUnder(src), 900); return () => clearTimeout(t); }, [src]);
  useSharp(seen && !play ? set.items[(i + 1) % set.items.length]?.yt : undefined);
  const start = (k: number) => { setI(k); setPlay(true); if (audio.playing) audio.toggle(); };
  const q = v.from?.q;
  return (
    <section ref={box} aria-label="Videos" className={css.stage} onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)} onPointerLeave={() => setHold(false)}>
      <div aria-hidden className={css.light}>{glow.map((g, n) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={g} src={pic(g)} alt="" className={n === glow.length - 1 ? css.on : ""} />)}</div>
      <div className="p-4 sm:p-5">
        <div className="mb-3.5 flex items-center justify-between gap-4 px-0.5">
          <h1 className="flex items-baseline gap-2.5 text-[20px] font-semibold tracking-[-0.02em] !text-white sm:text-[22px]">Videos<span className="text-[13px] font-normal tracking-normal text-white/65">{total.toLocaleString()} to watch</span></h1>
          <button onClick={others} disabled={busy} className="flex h-9 items-center gap-2 rounded-full border border-white/20 bg-white/[0.07] px-4 text-[13px] font-medium transition hover:bg-white/15 disabled:opacity-60"><Shuffle key={set.turn} size={14} className={css.spin} />Show others</button>
        </div>
        <div className={css.cols}>
          <div className="min-w-0">
            <div className={css.frame}>
              {under && !play && /* eslint-disable-next-line @next/next/no-img-element */ <img src={under} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />}
              {play ? <iframe key={v.yt} src={`https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&rel=0`} title={v.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                : <button key={v.yt} onClick={() => start(i)} aria-label={`Play ${v.title}`} className={`${css.show} absolute inset-0 block text-left`}>
                  {/* nothing lies over the picture: many films carry subtitles there. eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" fetchPriority="high" className="h-full w-full object-cover" />
                  <span className={`${css.go} absolute bottom-4 left-4`}><Play size={22} fill="currentColor" strokeWidth={0} className="ml-[3px]" /></span>
                </button>}
            </div>
            <div key={v.yt} className={`${css.words} mt-3 px-0.5`}><p className="text-[12.5px] text-white/65 sm:text-[13px]">{[v.from?.name, dur(v.seconds)].filter(Boolean).join(", ")}</p><p className="mt-0.5 line-clamp-2 min-h-[44px] text-[16.5px] font-semibold leading-snug tracking-[-0.012em] sm:line-clamp-1 sm:min-h-0 sm:text-[20px] lg:text-[22px]" title={v.title}>{v.title}</p></div>
          </div>
          <div className={`flex min-w-0 flex-col ${hold || play || !seen ? css.still : ""}`}>
            <div ref={row} className="flex flex-1 gap-2.5 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-1 max-lg:[scrollbar-width:none] lg:flex-col lg:justify-between lg:gap-0.5">
              {set.items.map((x, k) => (
                <button key={x.yt} onClick={() => start(k)} aria-current={k === i || undefined} className={`${css.item} ${k === i ? css.on : ""} max-lg:!w-[148px] max-lg:shrink-0 max-lg:!flex-col max-lg:!items-start max-lg:!gap-2`}>
                  <span className="relative block w-[112px] shrink-0 overflow-hidden rounded-lg bg-black max-lg:w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pic(x.yt)} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                    {k === i && !play && <span className={css.wait}><span key={`${set.turn}-${k}`} onAnimationEnd={next} /></span>}
                  </span>
                  <span className="w-full min-w-0"><span className="block truncate text-[12px] text-white/60">{x.from?.name}</span><span className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug text-white/95">{x.title}</span></span>
                </button>))}
            </div>
            <Link href={watchHref(v, q)} className="mt-2.5 flex items-center justify-between rounded-xl px-2.5 py-2 text-[13px] text-white/75 transition hover:bg-white/[0.07] hover:text-white"><span>Open this video on its own page{v.date ? <span className="text-white/45 max-xl:hidden">, {when(v.date)}</span> : null}</span><ArrowUpRight size={15} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
