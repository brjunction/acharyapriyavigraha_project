"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, FileText, RotateCcw, X, Headphones, Music2, ChevronDown, Users, Shuffle, Sprout } from "lucide-react";
import { usePlayer, type Track } from "@/components/providers";
import { Transcript, SleepMenu, useInfo } from "@/components/player/player";
import { indexAt, type Slot } from "@/lib/radio/schedule";
import { VoiceLine } from "./voice-line";
import { Day } from "./day";
import { hhmm, midnight, length } from "./time";
import css from "./radio.module.css";

const track = (x: Slot): Track => ({ slug: x.slug, title: x.title, subtitle: x.sub, duration: 0, url: x.url, href: x.href, transcript: x.text });

export function RadioPage() {
  const p = usePlayer(); const { programme, loadProgramme, stationTime } = p;
  const [now, setNow] = useState(0); const [read, setRead] = useState<Slot | null>(null); const [tab, setTab] = useState<"next" | "past">("next"); const [all, setAll] = useState(false);
  const [failed, setFailed] = useState(false); const readRef = useRef<HTMLDivElement>(null);
  useEffect(() => { let on = true; loadProgramme().then((x) => { if (on) { setNow(stationTime()); setFailed(!x?.slots.length); } }); const t = setInterval(() => setNow(stationTime()), 1000); return () => { on = false; clearInterval(t); }; }, [loadProgramme, stationTime]);
  // on a phone, bring this page's own tab into view
  useEffect(() => { const t = document.querySelector<HTMLElement>('main a[aria-current="page"][href="/teachings/radio"]'); if (t?.parentElement) t.parentElement.scrollLeft = t.offsetLeft - 40; }, []);
  // not reached: try again quietly every twenty seconds
  useEffect(() => { if (!failed) return; const t = setInterval(() => loadProgramme().then((x) => { if (x?.slots.length) setFailed(false); }), 20000); return () => clearInterval(t); }, [failed, loadProgramme]);
  const slots = programme?.slots || []; const i = now ? indexAt(slots, now) : -1;
  useEffect(() => { if (programme && now && i > slots.length - 8) loadProgramme(); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const live = p.radio && p.slot ? p.slot : slots[i] || null; // what this visitor hears, or what is on the air
  const at = live ? (p.radio && p.playing ? p.time : now - live.s + live.from) : 0; const whole = live ? live.e - live.s + live.from : 1;
  const k = live ? slots.findIndex((y) => y.s === live.s) : -1; const next = slots[k + 1];
  const on = p.radio && p.playing;
  const { info, busy } = useInfo(read?.slug);
  // the open transcription follows the radio when the next recording has one too
  useEffect(() => { if (read && on && live && live.s !== read.s) setRead(live.text ? live : null); }, [live?.s]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = (x: Slot) => { if (read?.s === x.s) { setRead(null); return; } setRead(x); setTimeout(() => readRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); };
  const hear = (x: Slot) => p.play(track(x), 0);
  const list = tab === "next" ? slots.slice(i + 1).filter((x) => x.s < now + 86400) : slots.slice(0, Math.max(0, i)).reverse(); const shown = all ? list : list.slice(0, 8);

  return (
    <div className="mx-auto max-w-[1400px] px-3 pb-20 pt-3 sm:px-6">
      <section className={css.stage} aria-label="24-hour Radio">
        <div className={`${css.room} flex min-h-[600px] flex-col sm:min-h-[clamp(390px,calc(100svh-290px),560px)]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/radio-studio.webp" srcSet="/photos/radio-studio-sm.webp 760w, /photos/radio-studio.webp 1390w" sizes="(max-width: 640px) 100vw, 620px" width={1390} height={1525} alt="Śrīla Gurudeva seated before an open book, a microphone at his side" className={`${css.photo} max-sm:!h-auto max-sm:!w-full max-sm:!top-9`} />
          <div className="flex flex-1 flex-col justify-end px-5 pb-6 pt-[330px] max-sm:bg-[linear-gradient(180deg,transparent_225px,rgba(27,14,23,.82)_330px,#1b0e17_400px)] sm:w-[58%] sm:justify-center sm:px-9 sm:py-8 lg:w-[54%] lg:px-14">
            <h1 className="flex items-center gap-2.5 text-[13px] !font-medium !tracking-normal text-[#fbefe1]/85 max-sm:absolute max-sm:left-5 max-sm:top-5"><span className={`${css.dot} ${css.live}`} />24-hour Radio</h1>
            {live ? <div key={live.s} className={css.in}>
              <p className="mt-5 text-[12.5px] text-[#ffc58f]">{p.radio && !p.playing ? "Paused. Listen to join again" : "On air now"}</p>
              <p className="mt-1.5 line-clamp-3 text-[24px] font-semibold leading-[1.18] tracking-[-0.022em] text-balance sm:text-[30px] lg:text-[36px]">{live.title}</p>
              <p className="mt-2 text-[13.5px] text-[#fbefe1]/75 sm:text-[14.5px]">{live.sub}</p>
              <div className="mt-5 max-w-[540px]"><VoiceLine share={at / whole} playing={on} />
                {/* when a recording could not be reached, the next ones are played early: their times are then left out */}
                <p className={`mt-0.5 flex justify-between text-[11.5px] tabular-nums text-[#fbefe1]/60 ${live.s > now + 5 ? "invisible" : ""}`}><span>Began {hhmm(live.s - live.from)}</span><span>Until {hhmm(live.e)}</span></p></div>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-3">
                <button onClick={() => (p.radio ? p.toggle() : p.tuneIn())} className={css.play} aria-label={on ? "Pause the radio" : "Listen live"}>{on ? <Pause size={23} fill="currentColor" strokeWidth={0} /> : <Play size={23} className="ml-[3px]" fill="currentColor" strokeWidth={0} />}</button>
                <span className="mr-2 text-[14px] font-medium">{on ? "Listening live" : "Listen live"}</span>
                {live.text && <button onClick={() => open(live)} aria-expanded={read?.s === live.s} className={css.quiet}><FileText size={14} />Transcription</button>}
                <button onClick={() => hear(live)} className={css.quiet}><RotateCcw size={14} />From the beginning</button>
              </div>
            </div> : failed ? <p className={`${css.in} mt-6 max-w-[420px] text-[15px] leading-relaxed text-[#fbefe1]/80`}>The radio could not be reached just now. Please open this page again in a little while, or choose a recording in <Link href="/teachings/audio" className="underline underline-offset-4">Audio lectures</Link>.</p>
              : <div aria-busy className="mt-5 h-[262px]" />}
          </div>
        </div>
        <Day slots={slots} from={now ? midnight(now) : 0} now={now} onHear={hear} />
      </section>

      {read && <section ref={readRef} className={`${css.in} mx-auto mt-6 flex max-h-[70vh] max-w-[860px] scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-line bg-white`}>
        <div className="flex items-center gap-3 border-b border-line px-5 py-3"><FileText size={15} className="text-ink-3" /><p className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{read.title}</p><button onClick={() => setRead(null)} aria-label="Close the transcription" className="flex size-8 items-center justify-center rounded-md text-ink-2 hover:bg-band"><X size={15} /></button></div>
        <Transcript info={info} busy={busy} />
      </section>}

      {slots.length > 0 && now > 0 && <div className="mx-auto mt-10 grid max-w-[1180px] grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section>
          <div className="flex items-end justify-between border-b border-line">
            <div role="tablist" className="flex gap-6">{([["next", "Coming up"], ["past", "Played earlier"]] as const).map(([key, l]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => { setTab(key); setAll(false); }} className={`-mb-px border-b-2 pb-2.5 text-[15px] font-semibold tracking-[-0.01em] transition ${tab === key ? "border-ink text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>{l}</button>)}</div>
            <p className="pb-2.5 text-[12px] text-ink-3 max-sm:hidden">In your own time</p>
          </div>
          <ul>{shown.map((x) => <li key={x.s} className="group flex items-center gap-3 border-b border-line py-3 sm:gap-5">
            <span className="w-[66px] shrink-0 text-[12.5px] tabular-nums text-ink-3">{hhmm(x.s)}</span>
            <span className="min-w-0 flex-1"><Link href={x.href} className="block truncate text-[14px] font-medium text-ink hover:text-saffron">{x.title}</Link>
              <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-3">{x.kind === "bhajan" ? <Music2 size={12} className="shrink-0 text-saffron" /> : <Headphones size={12} className="shrink-0" />}<span className="truncate">{x.sub}</span></span></span>
            <span className="shrink-0 text-[12.5px] tabular-nums text-ink-3 max-sm:hidden">{length(x.e - x.s)}</span>
            {x.text && <button onClick={() => open(x)} title="Read the transcription" aria-label={`Read the transcription of ${x.title}`} className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-band"><FileText size={15} /></button>}
            <button onClick={() => hear(x)} title="Hear it now, from the beginning" aria-label={`Hear ${x.title} now`} className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition group-hover:border-ink group-hover:bg-ink group-hover:text-white"><Play size={13} className="ml-px" fill="currentColor" strokeWidth={0} /></button>
          </li>)}</ul>
          {!list.length && <p className="py-8 text-[13.5px] text-ink-3">Nothing here yet.</p>}
          {list.length > 8 && <button onClick={() => setAll(!all)} className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2 hover:text-ink">{all ? "Show less" : tab === "next" ? "Show the next 24 hours" : "Show the last 24 hours"}<ChevronDown size={14} className={all ? "rotate-180" : ""} /></button>}
        </section>
        <aside className="lg:pt-1">
          <h2 className="text-[15px]">How the radio works</h2>
          <ul className="mt-4 space-y-5 text-[13.5px] leading-relaxed text-ink-2">{([[Users, "Everyone listens together. Whoever opens it, anywhere in the world, hears the same moment."], [Shuffle, "The recordings are shuffled, with a bhajana after each lecture. Every lecture is heard once before any comes again."], [Sprout, "It never closes, and a recording newly added to the archive joins it the next day."]] as const).map(([I, t]) => <li key={t} className="flex gap-3.5"><I size={17} strokeWidth={1.7} className="mt-0.5 shrink-0 text-saffron" />{t}</li>)}</ul>
          {p.radio && <div className="mt-6 flex items-center justify-between rounded-xl border border-line py-1.5 pl-4 pr-2 text-[13px]"><span>Sleep timer</span><SleepMenu /></div>}
        </aside>
      </div>}
    </div>
  );
}
