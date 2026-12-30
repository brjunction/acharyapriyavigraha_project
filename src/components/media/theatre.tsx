"use client";
/* The player on a video's own page: the film, what follows it, and the room lit by its picture.
   The film is always React's own iframe; YouTube's script only listens to it (how far it has come, and when it ends).
   If that script cannot be loaded, the film plays as usual. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ListVideo, Play, X } from "lucide-react";
import type { VCard } from "@/lib/video-home";
import { watchHref } from "@/lib/video-layouts";
import { usePlayer } from "@/components/providers";
import { dur, pic } from "./still";
import { readWatched, saveWatched } from "./watched";
import css from "./videos.module.css";

export type Queue = { name: string; href: string; param: string; total: number; at: number; items: VCard[]; from: number };
const API = "https://www.youtube.com/iframe_api";

export function Theatre({ v, queue }: { v: VCard; queue: Queue | null }) {
  const router = useRouter(); const frame = useRef<HTMLIFrameElement>(null); const list = useRef<HTMLOListElement>(null); const player = useRef<any>(null);
  const audio = usePlayer(); const quiet = useRef(() => {}); quiet.current = () => { if (audio.playing) audio.toggle(); };
  const [left, setLeft] = useState(0); const [after, setAfter] = useState(false);
  const next = queue?.items[queue.at - queue.from + 1]; const nextHref = next && queue ? watchHref(next, queue.param) : ""; const q = queue?.param;
  const go = useCallback(() => { if (nextHref) router.push(nextHref); }, [nextHref, router]);
  useEffect(() => { if (nextHref) router.prefetch(nextHref); }, [nextHref, router]);
  // the one that is playing stands in the middle of the list; only the list moves
  useEffect(() => { const l = list.current, el = l?.querySelector<HTMLElement>("[aria-current]"); if (l && el) l.scrollTop = el.offsetTop - l.clientHeight / 2 + el.clientHeight / 2; }, [v.yt]);
  useEffect(() => {
    setAfter(false); const was = readWatched().find((x) => x.slug === v.slug); setLeft(was && was.at > 30 ? was.at : 0);
    let stop = false; let t: ReturnType<typeof setInterval> | undefined; let first = true;
    const keep = () => { try { const p = player.current; const at = Math.floor(p?.getCurrentTime?.() || 0); if (at > 5) saveWatched({ slug: v.slug, title: v.title, yt: v.yt, date: v.date, seconds: v.seconds || Math.floor(p.getDuration?.() || 0), at, q }); } catch {} };
    const attach = () => { try {
      const YT = (window as any).YT; if (stop || !YT?.Player || !frame.current) return;
      player.current = new YT.Player(frame.current, { events: { onStateChange: (e: any) => {
        if (stop) return; clearInterval(t);
        if (e?.data === 1) { quiet.current(); setAfter(false); if (first) { first = false; setTimeout(() => !stop && setLeft(0), 12000); } t = setInterval(keep, 5000); }
        if (e?.data === 2) keep(); if (e?.data === 0) { keep(); setAfter(true); }
      } } });
    } catch {} };
    if ((window as any).YT?.Player) attach(); else {
      const prev = (window as any).onYouTubeIframeAPIReady; (window as any).onYouTubeIframeAPIReady = () => { try { prev?.(); } catch {} attach(); };
      if (!document.querySelector(`script[src="${API}"]`)) { const sc = document.createElement("script"); sc.src = API; sc.async = true; document.head.appendChild(sc); }
    }
    return () => { stop = true; clearInterval(t); keep(); player.current = null; };
  }, [v.yt, v.slug, v.title, v.date, v.seconds, q]);
  const resume = () => { try { player.current?.seekTo?.(left, true); player.current?.playVideo?.(); } catch {} setLeft(0); };

  return (
    <section className={css.stage} aria-label={v.title}>
      <div aria-hidden className={css.light}>{/* eslint-disable-next-line @next/next/no-img-element */}<img key={v.yt} src={pic(v.yt)} alt="" className={css.on} /></div>
      <div className="max-sm:pb-3 sm:p-5">
        <div className={css.cols}>
          <div className={`${css.frame} max-sm:!rounded-none`}>
            <iframe key={v.yt} ref={frame} src={`https://www.youtube-nocookie.com/embed/${v.yt}?rel=0&enablejsapi=1${q ? "&autoplay=1" : ""}`} title={v.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen style={{ background: `#000 url(${pic(v.yt)}) center / cover` }} />
            {left > 0 && !after && <div className={`${css.words} absolute bottom-14 left-3 flex items-center rounded-full bg-white pl-4 text-[13px] font-medium text-[#1b110c] shadow-xl sm:left-4`}><button onClick={resume} className="h-10">Go on from {dur(left)}</button><button onClick={() => setLeft(0)} aria-label="Close" className="ml-1 flex size-10 items-center justify-center text-black/45 hover:text-black"><X size={14} /></button></div>}
            {after && next && <div className={`${css.show} absolute inset-0 flex items-center justify-center bg-[#15100e]/95 p-5`}>
              <div className="flex max-w-[560px] items-center gap-5">
                <button onClick={go} aria-label={`Play ${next.title}`} className="relative flex size-[68px] shrink-0 items-center justify-center rounded-full"><svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90"><circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="1.6" /><circle cx="18" cy="18" r="16" fill="none" stroke="#fff" strokeWidth="1.6" pathLength={100} className={css.ring} onAnimationEnd={go} /></svg><Play size={22} fill="currentColor" strokeWidth={0} className="ml-0.5" /></button>
                <div className="min-w-0"><p className="text-[13px] text-white/65">Next</p><p className="mt-0.5 line-clamp-2 text-[17px] font-semibold leading-snug sm:text-[20px]">{next.title}</p><button onClick={() => setAfter(false)} className="mt-2 text-[13px] text-white/75 underline underline-offset-4 hover:text-white">Stay here</button></div>
              </div></div>}
          </div>
          {queue && <div className="relative min-h-0 min-w-0 max-lg:px-3">
            <div className="flex h-full flex-col overflow-hidden lg:absolute lg:inset-0">
              <Link href={queue.href} className="flex items-center gap-2.5 px-2 pb-2.5 pt-0.5 text-white/90 hover:text-white"><ListVideo size={16} className="shrink-0 text-white/60" /><span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">{queue.name}</span><span className="text-[12.5px] tabular-nums text-white/60">{queue.at + 1} of {queue.total.toLocaleString()}</span></Link>
              <ol ref={list} className="relative min-h-0 flex-1 overflow-y-auto max-lg:max-h-[264px] [scrollbar-color:rgba(255,255,255,.25)_transparent] [scrollbar-width:thin]">{queue.items.map((x, k) => { const on = x.slug === v.slug; return (
                <li key={x.slug}><Link href={watchHref(x, queue.param)} aria-current={on || undefined} className={`${css.item} ${on ? css.on : ""}`}>
                  <span className="w-5 shrink-0 text-center text-[11.5px] tabular-nums text-white/50">{on ? <Play size={11} fill="currentColor" className="mx-auto text-white" /> : queue.from + k + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pic(x.yt)} alt="" loading="lazy" className="aspect-video w-[96px] shrink-0 rounded-lg object-cover" />
                  <span className={`line-clamp-2 text-[13px] leading-snug ${on ? "font-medium text-white" : "text-white/80"}`}>{x.title}</span></Link></li>); })}
                {queue.from + queue.items.length < queue.total && <li><Link href={queue.href} className="block px-3 py-3 text-[13px] text-white/70 hover:text-white">See all {queue.total.toLocaleString()}</Link></li>}
              </ol>
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}
