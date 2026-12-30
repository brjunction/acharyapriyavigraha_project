"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Download, ListMusic, Pause, Play, Search, Shuffle, SkipBack, SkipForward, TableProperties, X } from "lucide-react";
import { OptionList } from "@/components/ui/option-list";
import { usePlayer, type Track } from "@/components/providers";
import { VoiceLine } from "@/components/radio/voice-line";
import dynamic from "next/dynamic";
import type { MediaItem } from "@/components/media/library";
import { Tiles } from "@/components/media/cards";
import { warm, cool } from "@/lib/audio-warm";
import { plain, songsOf, type Song } from "@/lib/songs";
import type { Lecture } from "@/lib/data";
import type { VCard } from "@/lib/video-home";
import css from "./songs.module.css";

// the full table is loaded only when somebody opens it
const MediaLibrary = dynamic(() => import("@/components/media/library").then((m) => m.MediaLibrary));

const clock = (s: number) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
const track = (l: Lecture, s?: Song): Track => ({ slug: l.slug, title: l.title, subtitle: s?.poet || "Sung by Śrīla Gurudeva", duration: l.duration, url: l.url, href: l.href, transcript: l.transcribed });
const mix = <X,>(xs: X[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ORDERS = [["az", "A to Z"], ["short", "Shortest first"], ["long", "Longest first"]] as const;

export function SongsPage({ items, turn, films }: { items: MediaItem[]; turn: number; films: VCard[] }) {
  const p = usePlayer(); const songs = useMemo(() => songsOf(items), [items]); const by = useMemo(() => new Map(songs.flatMap((s) => s.takes.map((t) => [t.l.slug, { s, l: t.l }] as const))), [songs]);
  const [pick, setPick] = useState(turn); const [q, setQ] = useState(""); const [f, setF] = useState(""); const [o, setO] = useState<(typeof ORDERS)[number][0]>("az"); const [table, setTable] = useState(false);
  // an address with a filter in it was made in the full table
  useEffect(() => { if ([...new URLSearchParams(location.search).keys()].some((k) => k !== "page")) setTable(true); }, []);
  const mine = p.track && !p.radio ? by.get(p.track.slug) : undefined;
  // the song offered: a step that shares no divisor with the number of songs, so every song comes once before any comes again
  const step = [7, 11, 13, 17, 19, 1].find((n) => songs.length % n) || 1; const offer = songs.length ? songs[(pick * step) % songs.length] : undefined;
  const s = mine?.s || offer; const l = mine?.l || offer?.takes[0].l; const on = !!mine && p.playing;
  const poets = useMemo(() => { const m = new Map<string, number>(); songs.forEach((x) => x.poet && m.set(x.poet, (m.get(x.poet) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); }, [songs]);
  const kinds: [string, string, number][] = [["", "All songs", songs.length], ...poets.map(([n, c]) => [`p:${n}`, n, c] as [string, string, number]), ["sa", "Sanskrit prayers", songs.filter((x) => x.language === "Sanskrit").length], ["pu", "With purport", songs.filter((x) => x.purport).length]];
  const list = useMemo(() => songs.filter((x) => (!q || plain(`${x.title} ${x.poet}`).includes(plain(q))) && (!f || (f === "sa" ? x.language === "Sanskrit" : f === "pu" ? x.purport : x.poet === f.slice(2)))).sort((a, b) => o === "az" ? 0 : (a.seconds - b.seconds) * (o === "short" ? 1 : -1)), [songs, q, f, o]);
  const tracks = (xs: Song[]) => xs.flatMap((x) => x.takes.map((t) => track(t.l, x)));
  const start = (l0: Lecture) => { if (p.track?.slug === l0.slug && !p.radio) { p.toggle(); return; } const t = tracks(list.some((x) => x.takes.some((y) => y.l.slug === l0.slug)) ? list : songs); p.playList(t, Math.max(0, t.findIndex((x) => x.slug === l0.slug))); };
  const at = mine ? p.time : 0; const whole = (mine && p.track?.duration) || l?.duration || 1;
  const after = mine && p.queue ? p.queue[p.queue.findIndex((x) => x.slug === mine.l.slug) + 1] : null;
  if (!s || !l) return <p className="py-24 text-center text-[14px] text-ink-3">The songs are being added.</p>;
  const total = songs.reduce((n, x) => n + x.seconds, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-3 pb-20 sm:px-6 sm:pt-4">
      <section className={css.stage} aria-label="Kīrtanas and bhajanas">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/kirtana.webp" srcSet="/photos/kirtana-sm.webp 900w, /photos/kirtana.webp 1800w" sizes="(max-width: 640px) 60vw, 900px" width={1800} height={1209} alt="Śrīla Gurudeva leading kīrtana among villagers, with karatālas in his hands" className={css.photo} fetchPriority="high" />
        <span aria-hidden className={css.warm} /><span aria-hidden className={css.lamp} />
        <div className="flex flex-col justify-end px-5 pb-7 pt-[250px] sm:min-h-[clamp(420px,calc(100svh-190px),600px)] sm:w-[58%] sm:justify-center sm:px-9 sm:py-9 lg:w-[50%] lg:px-14">
          <h1 className="flex flex-wrap items-baseline gap-x-2.5 text-[15px] !font-semibold !tracking-[-0.01em] !text-[#fff4e6]">Kīrtanas & bhajanas<span className="text-[13px] font-normal text-[#fff4e6]/75">{items.length} recordings</span></h1>
          <div key={l.slug} className={css.in}>
            <p className="mt-4 text-[13px] text-[#ffc894] sm:mt-6">{mine ? (on ? "Now singing" : "Paused") : "A song for this hour"}</p>
            <h2 className="mt-1.5 text-[27px] font-semibold leading-[1.16] tracking-[-0.024em] text-balance !text-[#fff4e6] sm:text-[34px] lg:text-[40px]"><Link href={l.href || "#"} className="hover:underline hover:decoration-1 hover:underline-offset-[6px]">{(mine ? l.title : s.title).replace(/ · /g, "\u00a0· ")}</Link></h2>
            <p className="mt-2.5 text-[14px] text-[#fff4e6]/80 sm:text-[15px]">{s.poet ? `By ${s.poet}, sung by Śrīla Gurudeva` : "Sung by Śrīla Gurudeva"}</p>
          </div>
          <div className="mt-5 max-w-[480px]"><VoiceLine share={at / whole} playing={on} /><p className="mt-0.5 flex justify-between gap-4 text-[12px] tabular-nums text-[#fff4e6]/65"><span>{clock(at)}</span>{after && <span className="min-w-0 truncate">Next: {after.title}</span>}<span>{clock(whole)}</span></p></div>
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-3">
            {mine && p.queue && <button onClick={() => p.step(-1)} aria-label="Previous song" className={css.round}><SkipBack size={18} fill="currentColor" /></button>}
            <button onClick={() => start(l)} aria-label={on ? "Pause" : `Play ${l.title}`} className={css.play}>{on ? <Pause size={23} fill="currentColor" strokeWidth={0} /> : <Play size={23} fill="currentColor" strokeWidth={0} className="ml-[3px]" />}</button>
            {mine && p.queue && <button onClick={() => p.step(1)} aria-label="Next song" className={css.round}><SkipForward size={18} fill="currentColor" /></button>}
            <span className="w-1" />
            <button onClick={() => p.playList(mix(tracks(songs)))} className={css.quiet}><Shuffle size={14} />Shuffle all</button>
            {!mine && <button onClick={() => setPick((x) => x + 1)} className={css.quiet}>Another song</button>}
          </div>
        </div>
      </section>

      {table ? <div className="mt-8"><div className="flex items-center justify-between gap-3"><h2 className="text-[19px] font-semibold tracking-[-0.018em] sm:text-[21px]">Every recording</h2><button onClick={() => { setTable(false); history.replaceState(null, "", location.pathname); }} className="flex h-9 items-center gap-2 rounded-full px-3 text-[13px] font-medium text-ink-2 hover:bg-band hover:text-ink"><ListMusic size={15} />Back to the songs</button></div><div className="-mx-3 sm:-mx-6"><MediaLibrary items={items} mode="kirtan" /></div></div> : <section className="mt-9 sm:mt-11">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          <h2 className="mr-auto text-[19px] font-semibold tracking-[-0.018em] text-ink sm:text-[21px]">{songs.length} songs<span className="ml-2.5 text-[13px] font-normal tracking-normal text-ink-3">{Math.round(total / 3600)} hours of singing</span></h2>
          <label className="relative max-sm:order-3 max-sm:flex-1"><Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a song" aria-label="Find a song" className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-9 text-[13.5px] outline-none focus:border-saffron sm:w-56" />{q && <button onClick={() => setQ("")} aria-label="Clear" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-ink-3"><X size={14} /></button>}</label>
          <OptionList label="Order" value={o} onChange={(v) => setO(v as typeof o)} options={ORDERS.map(([value, label]) => ({ value, label }))} className="h-10 rounded-full border border-line bg-white px-4 text-[13.5px] text-ink-2 hover:border-line-strong max-sm:order-4" />
          <button onClick={() => setTable(true)} title="A table with every filter" className="flex h-10 items-center gap-2 rounded-full px-3 text-[13px] font-medium text-ink-2 hover:bg-band hover:text-ink"><TableProperties size={15} />All filters</button>
        </div>
        <div className="-mx-3 mt-4 flex gap-1.5 overflow-x-auto px-3 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">{kinds.filter(([, , n]) => n).map(([k, n, c]) => <button key={k} onClick={() => setF(k)} aria-pressed={f === k} className={`h-9 shrink-0 rounded-full px-4 text-[13.5px] font-medium transition ${f === k ? "bg-saffron text-white" : "bg-saffron-tint text-ink hover:bg-saffron-soft"}`}>{n}<span className={`ml-2 text-[12.5px] font-normal tabular-nums ${f === k ? "text-white/80" : "text-ink-3"}`}>{c}</span></button>)}</div>
        {!list.length && <p className="py-16 text-center text-[14px] text-ink-3">No song found. Try another spelling, without the marks: “gauranga” finds Gaurāṅga.</p>}
        <ol className="-mx-2.5 mt-4 gap-x-10 lg:columns-2">{list.map((x) => { const cur = x.takes.find((t) => t.l.slug === mine?.l.slug); const lead = (cur || x.takes[0]).l; const going = !!cur && p.playing; return (
          <li key={x.key} className="break-inside-avoid"><div className={`${css.row} ${cur ? css.on : ""}`}>
            <button onClick={() => start(lead)} onPointerEnter={() => !cur && warm(lead.url)} onPointerLeave={cool} aria-label={going ? "Pause" : `Play ${x.title}`} className={`flex size-[42px] shrink-0 items-center justify-center rounded-full transition ${cur ? "bg-saffron text-white" : "bg-saffron-soft text-saffron hover:bg-saffron hover:text-white"}`}>{going ? <span className="eq flex h-[15px] items-end gap-[2px]"><span style={{ animationDelay: "0s" }} /><span style={{ animationDelay: ".2s" }} /><span style={{ animationDelay: ".4s" }} /></span> : <Play size={15} fill="currentColor" strokeWidth={0} className="ml-0.5" />}</button>
            <div className="min-w-0 flex-1"><Link href={lead.href || "#"} className="line-clamp-2 text-[15px] font-medium leading-snug text-ink hover:text-saffron">{x.title}</Link>
              <p className="mt-0.5 truncate text-[13px] text-ink-3">{[x.poet || (x.language === "Sanskrit" ? "Sanskrit prayer" : ""), x.purport && x.takes.length === 1 ? "with purport" : ""].filter(Boolean).join(", ") || x.language}</p></div>
            {x.takes.length > 1 && <span className="flex shrink-0 gap-1">{x.takes.map((t, i) => <button key={t.l.slug} onClick={() => start(t.l)} title={`${t.label}, ${clock(t.l.duration)}`} aria-label={`Play ${x.title}, ${t.label}`} className={`flex size-8 items-center justify-center rounded-full text-[12.5px] font-medium tabular-nums transition ${t.l.slug === mine?.l.slug ? "bg-saffron text-white" : "border border-line-strong bg-white text-ink-2 hover:border-saffron hover:text-saffron"}`}>{i + 1}</button>)}</span>}
            <a href={`/api/audio/${lead.slug}/download`} download title="Download MP3" aria-label={`Download ${x.title}`} className={`${css.dl} flex size-8 shrink-0 items-center justify-center rounded-full text-ink-3 hover:bg-white hover:text-saffron max-sm:!hidden`}><Download size={15} /></a>
            <span className="w-11 shrink-0 text-right text-[13px] tabular-nums text-ink-3">{clock(lead.duration)}</span>
            {cur && <span className={css.line} style={{ transform: `scaleX(${Math.min(1, at / whole)})` }} />}
          </div></li>); })}</ol>
      </section>}

      {films.length > 1 && <section className="mt-14"><h2 className="mb-4 text-[19px] font-semibold tracking-[-0.018em] text-ink sm:text-[21px]">Films about kīrtana and bhajana</h2><Tiles items={films} mobileMax={4} /></section>}
    </div>
  );
}
