"use client";
/* The radio in the bar at the foot of every page, so it goes on while the visitor reads. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Play, Pause, X, FileText, ChevronDown } from "lucide-react";
import { usePlayer } from "@/components/providers";
import { Btn, Volume, SleepMenu } from "@/components/player/player";
import { hhmm } from "./time";
import css from "./radio.module.css";

export function RadioBar({ transcript }: { transcript: React.ReactNode }) {
  const p = usePlayer(); const here = usePathname() === "/teachings/radio"; const [past, setPast] = useState(false);
  // on the radio's own page the large player is enough; the bar comes when it has been scrolled away
  useEffect(() => { if (!here) return; const f = () => setPast(window.scrollY > 520); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, [here]);
  const x = p.slot; if (!x || (here && !past)) return null;
  const share = Math.min(1, p.time / Math.max(1, x.from + x.e - x.s));
  return (<>
    {p.text && x.text && !here && <div className="fixed inset-x-0 bottom-[68px] z-[74] mx-auto flex h-[46vh] max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-b-0 border-line bg-white shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.25)]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2"><FileText size={14} className="text-ink-3" /><p className="flex-1 truncate text-[12.5px] font-medium text-ink">Transcription · {x.title}</p><Btn onClick={() => p.setText(false)} title="Hide (T)"><ChevronDown size={16} /></Btn></div>
      {transcript}
    </div>}
    <div className="fixed inset-x-0 bottom-0 z-[75] border-t border-line bg-white/95 backdrop-blur-xl">
      <span aria-hidden className="absolute -top-px left-0 h-[2px] bg-saffron transition-[width] duration-1000 ease-linear" style={{ width: `${share * 100}%` }} />
      <div className="mx-auto flex h-[68px] max-w-[1400px] items-center gap-3 px-3 sm:gap-4 sm:px-5">
        <button onClick={p.toggle} aria-label={p.playing ? "Pause the radio" : "Listen to the radio"} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:scale-[1.04] active:scale-95">{p.playing ? <Pause size={16} fill="currentColor" strokeWidth={0} /> : <Play size={16} className="ml-[2px]" fill="currentColor" strokeWidth={0} />}</button>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-2"><span className={`${css.dot} ${p.playing ? css.live : ""} !bg-saffron`} /><Link href="/teachings/radio" className="truncate text-[13.5px] font-medium text-ink hover:underline">{x.title}</Link></p>
          <p className="truncate text-[12px] text-ink-3">{p.playing ? "24-hour Radio" : "Radio paused"} · {x.sub}</p>
        </div>
        {p.next && <p className="hidden max-w-[320px] truncate text-[12px] text-ink-3 lg:block">Next at {hhmm(p.next.s)} · {p.next.title}</p>}
        <div className="flex items-center gap-0.5">
          <div className="hidden lg:block"><Volume /></div>
          <div className="hidden sm:block"><SleepMenu /></div>
          {x.text && !here && <Btn onClick={() => p.setText(!p.text)} title="Transcription (T)" on={p.text}><FileText size={15} /></Btn>}
          <Btn onClick={p.close} title="Turn the radio off"><X size={15} /></Btn>
        </div>
      </div>
    </div>
    <div aria-hidden className="h-[68px]" />
  </>);
}
