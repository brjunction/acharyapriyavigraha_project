"use client";
import { WEBFOLIO } from "@/lib/webfolio-on";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ScrollText, ArrowRight, Search, Play, Pause, SkipForward, ChevronLeft, ChevronRight, Headphones, Quote as QuoteIcon, Copy, Check, PlayCircle, BookOpen, UserRound, NotebookPen, Image as ImageIcon, Sparkles, RadioTower, Landmark } from "lucide-react";
import { CONVERSATION, LETTER } from "@/lib/prabhupada";
import { LECTURES, fmtDate, DIARY, IMG, LANGUAGES, QUOTE_OF_DAY, TIMELINE } from "@/lib/data";
import { Img } from "./img";
import { CutOut, PortraitFrame, Orn, Padma, PaisleyField, Petals, Rosette, LogoMark, VMask, Toran } from "./motifs";
import { usePrefs, usePlayer } from "./providers";
import { Backdrop } from "./backdrop";

/* ------------------------------------------------------------------ Hero */

const HINTS = ["the holy name", "SB 1.2.6", "Gopāl Jiu", "Bhubaneswar 1993", "guru-tattva", "separation from Kṛṣṇa", "when the sun rises"];
const CHIPS = [["The Holy Name", "holy name"], ["Guru-tattva", "guru"], ["Separation", "separation"], ["Mahāprabhu", "mahaprabhu"], ["Humility", "humility"], ["Śrīla Prabhupāda", "prabhupada"]];

function useCount(to: number, on: boolean, ms = 1600) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0; const t0 = performance.now();
    const f = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [to, on, ms]);
  return v;
}
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [on, setOn] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.3 }); io.observe(el); return () => io.disconnect(); }, []);
  return [ref, on] as const;
}
export function Stat({ n, label, suffix = "" }: { n: number; label: string; suffix?: string }) {
  const [ref, on] = useInView<HTMLDivElement>(); const v = useCount(n, on);
  return <div ref={ref}><p className="text-[26px] font-bold leading-none tracking-[-0.03em] tabular text-ink">{v.toLocaleString()}{suffix}</p><p className="mt-1.5 text-[11.5px] text-ink-3">{label}</p></div>;
}

const QUICK = [["/teachings/audio", Headphones, "Audio"], ["/teachings/videos", PlayCircle, "Videos"], ["/teachings/books", BookOpen, "Books"], ["/teachings/quotes", QuoteIcon, "Quotes"], ["/gurudeva/diaries", NotebookPen, "Diary"], ["/gurudeva/gallery", ImageIcon, "Gallery"], ["/tattva", Sparkles, "Tattva"], ["/teachings/radio", RadioTower, "Radio"]] as const;

/* small stars, here and there: [x %, y %, size, twinkle s] */
const STARS: [number, number, number, number?][] = [[3, 12, 1.2, 5], [8, 38, .9], [12, 6, 1.6, 7], [17, 24, .9], [22, 9, 1.1, 4.5], [28, 52, .8], [32, 4, 1.3, 6], [37, 18, .9], [42, 8, 1.7, 5.5], [46, 31, .9, 4], [50, 14, 1.1], [54, 4, .9, 6.5], [57, 27, 1.2, 5], [59, 46, .9], [5, 70, .8], [62, 10, 1, 7.5], [68, 5, .8], [90, 7, 1.3, 4.8], [94, 19, .9], [97, 33, 1.4, 6.2], [98.5, 52, 1, 5.2], [86, 3, 1.5, 3.4], [66, 6, 1.6, 2.8], [71, 16, 1.2, 3.6], [74, 4, 1.4, 4.2], [79, 9, 1, 3], [83, 14, 1.3, 3.8], [88, 22, 1.7, 3.1], [92, 12, 1.2, 2.7], [93, 40, 1.5, 3.9], [96, 6, 1.7, 3.3], [96, 58, 1.2, 4.4], [70, 36, 1.1, 3.2], [99, 9, .8], [35, 72, .8], [53, 62, 1, 6.8]];

/** The first screen. The ācārya is likened to the bright moon, who brings light into this dark world: so a great moon stands
    behind Śrīla Gurudeva in a dark saffron night, and its light grows and fades like a breath. The words stand on clean cream. A very little cloud beneath him hides where the photograph ends. His picture itself never moves. */
export function Hero() {
  const line = "relative inline-flex h-9 items-center justify-center gap-2 rounded-full border border-[#f0d3a8] bg-[linear-gradient(180deg,#ffffff,#fffaf1)] pl-1.5 pr-5 text-[12.5px] font-semibold text-[#4a1a00] transition hover:-translate-y-0.5 hover:border-[#ffd08a] sm:justify-start";
  const word = (w: string, d: number, gold = "") => <span key={w} className="hm-word mr-[0.24em]" style={{ animationDelay: `${0.7 + d}s` }}><span className={`hm-lit ${gold}`} style={{ "--l": `${4.6 + d}s` } as React.CSSProperties}>{w}</span></span>;
  return (
    <section className="hm-ground relative isolate overflow-hidden">
      <svg aria-hidden className="hm-stars w-full" fill="#ffeccb">{STARS.map(([x, y, r, t]) => <circle key={x} cx={`${x}%`} cy={`${y}%`} r={r} opacity={0.25 + r * 0.2} className={t ? "hm-tw" : undefined} style={t ? { "--t": `${t}s`, "--l": `-${x % 7}s` } as React.CSSProperties : undefined} />)}</svg>
      <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] content-center items-center gap-16 px-7 pb-40 pt-16 min-h-0 lg:max-w-[1240px]  sm:gap-10 sm:px-10 lg:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:min-h-[min(calc(100svh-58px),900px)] lg:content-stretch lg:gap-16 lg:pb-0 lg:pt-0">
        <div className="relative z-10 order-2 hf-text text-center lg:order-1 lg:pb-[clamp(84px,16svh,160px)] lg:pt-8 lg:text-left">
          
          <span className="hf-pill hm-clear hm-rim relative inline-flex items-center gap-2.5 rounded-full border border-[#f0d3a8] bg-[linear-gradient(180deg,#ffffff,#fffaf1)] py-1 pl-2.5 pr-4 text-[11.5px] font-semibold leading-snug text-[#4a1a00] shadow-[0_10px_26px_-16px_rgba(120,60,10,.5)] sm:gap-3 sm:py-1.5 sm:pr-5 sm:text-[12px] lg:text-[12.5px]">
            <span role="img" aria-label="ISKCON" className="block h-6 w-[30px] shrink-0 bg-[#a8480f] sm:h-7 sm:w-[34px]" style={{ WebkitMask: "url(/iskcon-mask.png) center / contain no-repeat", mask: "url(/iskcon-mask.png) center / contain no-repeat" }} />
            <span aria-hidden className="h-4 w-px shrink-0 bg-[#c98a4a]/50" />
            The Authorized Archive of Śrīla Gurudeva
          </span>
          {/* His name, set after a fine gold rule */}
          <p className="hm-clear mt-7 flex items-center justify-center gap-2.5 lg:justify-start" style={{ animationDelay: ".2s" }}>
            <span aria-hidden className="hm-rule h-px w-4 shrink-0 origin-right bg-gradient-to-r from-transparent to-[#c2621d] sm:w-10" />
            <span className="text-[#a8430a] text-[10px] font-semibold uppercase tracking-[0.08em] min-[400px]:text-[11px] sm:text-[12.5px] sm:tracking-[0.16em]">Śrī Śrīmad Gour Govinda Swāmī Gurudeva</span>
            <span aria-hidden className="hm-rule h-px w-4 shrink-0 origin-left bg-gradient-to-l from-transparent to-[#c2621d] sm:w-10 lg:hidden" />
          </p>
          {/* the motto of Taptajīvanam: tapta-jīvanam, life for those who suffer */}
          <h1 className="relative mt-5 text-[26px] min-[400px]:text-[27px] font-semibold leading-[1.2] tracking-[-0.03em] text-ink sm:mt-5 sm:text-[34px] lg:text-[37px] 2xl:text-[41px] hf-title">
            {["Life", "for", "Those", "Aggrieved"].map((w, i) => word(w, i * 0.17))}<br className="max-sm:hidden" />
            {["Within", "This"].map((w, i) => word(w, 0.4 + i * 0.17))}<span className="whitespace-nowrap">{["Material", "World"].map((w, i) => word(w, 0.78 + i * 0.2, "hm-gold"))}</span>
          </h1>
          <p className="hm-clear mx-auto mt-5 max-w-[32rem] text-[13.5px] leading-[1.75] text-[#5c4030] sm:text-[14px] lg:mx-0 lg:mt-6 lg:text-[14.5px] 2xl:text-[15px]" style={{ animationDelay: "1.1s" }}>
            One digital home for the whole legacy of Śrīla Gurudeva: his words, his writings, his life and the memories of those who loved him, preserved with care for every searching heart.
          </p>
          {/* a dock of quick ways in: still by itself, an icon lifts only when pointed at, pressed or focused */}
          <nav aria-label="Quick links" style={{ animationDelay: "1.2s" }} className="hf-dock hm-clear mx-auto mt-8 grid max-w-[34rem] grid-cols-4 sm:grid-cols-8 max-sm:[&>*:nth-child(n+5)]:border-t max-sm:[&>*:nth-child(5)]:border-l-0 [&>*]:border-[#e9cfa4]/70 divide-x divide-[#e9cfa4]/70 overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#ffffff,#fffaf1)] shadow-[0_20px_40px_-26px_rgba(120,60,10,.6)] ring-1 ring-[#f0d3a8] lg:mx-0">
            {QUICK.map(([h, I, l], i) => (
              <Link key={h} href={h} style={{ "--d": `${1.35 + i * 0.08}s` } as React.CSSProperties} className="hm-dock group/d flex flex-col items-center gap-1.5 px-1 py-2.5 text-[11px] font-semibold text-[#4a1a00] transition hover:bg-[#ffe2b5]/60 hover:text-[#2e1000] sm:text-[11.5px]">
                <I size={17} strokeWidth={1.8} className="text-[#b0500f] transition duration-300 group-hover/d:-translate-y-0.5 group-hover/d:scale-110 group-focus-visible/d:-translate-y-0.5 group-active/d:scale-95" />{l}
              </Link>))}
          </nav>
          <div className="hf-ways hm-clear mx-auto mt-6 grid max-w-[36rem] grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center lg:mx-0 lg:justify-start" style={{ animationDelay: "1.45s" }}>
            <Link href="/teachings/audio" className="hm-warm group/b relative inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[linear-gradient(120deg,#c65d14,#a8430a_45%,#7a2f02)] pl-1.5 pr-5 text-[12.5px] font-semibold text-white shadow-[0_14px_30px_-12px_rgba(122,47,2,.7)] ring-1 ring-[#a8430a]/40 transition hover:-translate-y-0.5 sm:justify-start"><span className="flex size-7 items-center justify-center rounded-full bg-white/18"><Headphones size={15} /></span><span className="sm:hidden">Listen</span><span className="max-sm:hidden">Listen to His Lectures</span></Link>
            <Link href="/teachings/books" className={`hm-lift ${line}`}><span className="flex size-7 items-center justify-center rounded-full bg-[#b0500f]/12"><BookOpen size={15} /></span><span className="sm:hidden">Read</span><span className="max-sm:hidden">Read His Books</span></Link>
            <Link href="/gurudeva/smriti-bhavan" className={`hm-lift max-sm:col-span-2 ${line}`}><span className="flex size-7 items-center justify-center rounded-full bg-[#b0500f]/12"><Landmark size={15} /></span>Open Smṛti Bhavan</Link>
            {WEBFOLIO && <Link href="/webfolio" className={`${line} col-span-2`}><span className="flex size-7 items-center justify-center rounded-full bg-[#c2621d]/12"><ScrollText size={15} /></span>Digital WebFolio</Link>}
          </div>
        </div>
        {/* the whole photograph of his body, never cropped; his seat rests in the clouds */}
        <div className="order-1 flex justify-center self-end lg:order-2 lg:justify-end"><div className="relative w-fit lg:mb-[clamp(64px,11svh,110px)]">
          <span aria-hidden className="hm-light" /><span aria-hidden className="hm-moon" />
          <span aria-hidden className="hm-one hm-one-a" /><span aria-hidden className="hm-one hm-one-b" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/photos/gurudeva-harikatha-3.webp" srcSet="/photos/gurudeva-harikatha-3-sm.webp 850w, /photos/gurudeva-harikatha-3.webp 1700w" sizes="(min-width: 1024px) 520px, 70vw" alt="Śrīla Gurudeva speaking hari-kathā, his finger raised, the open book before him" width={1700} height={2295} fetchPriority="high" className="hm-him relative h-auto w-auto max-w-full max-h-[47svh] lg:max-h-[min(calc(100svh-206px),660px)]" />
          {/* the cloud he rests in hides where the photograph ends */}
          <span aria-hidden className="hm-seat" />
        </div></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Featured */

const FEATURES = [
  { n: 1, href: "/teachings/audio", title: "Hari-kathā", text: "The complete remastered audio archive, searchable by year, place, verse and topic.", cta: "Listen to lectures", acc: "teal" },
  { n: 2, href: "/gurudeva/gallery", title: "Photo albums", text: "Portraits, deities, festivals and travels, tagged and browsable.", cta: "Open the gallery", acc: "rose" },
  { n: 3, href: "/gurudeva/life-description", title: "His life", text: "Gopāl Jiu: the beloved Deity of Śrīla Gurudeva.", cta: "Read the life description", acc: "saffron" },
  { n: 4, href: "/gurudeva/letters", title: "Letters", text: "Correspondence between Śrīla Prabhupāda and Śrīla Gurudeva.", cta: "Read the letters", acc: "indigo" },
  { n: 5, href: "/teachings/books", title: "Books", text: "Publications on his teachings and pastimes, readable on the site.", cta: "Browse books", acc: "gold" },
];

export function Featured() {
  const [i, setI] = useState(0); const [paused, setPaused] = useState(false);
  const f = FEATURES[i];
  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-surface shadow-[var(--shadow-md)] lg:grid-cols-[300px_minmax(0,1fr)]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ul className="flex gap-1 overflow-x-auto p-2.5 lg:block lg:p-3">
        {FEATURES.map((x, k) => (
          <li key={x.n} className="shrink-0 lg:mb-1">
            <button onClick={() => setI(k)} className={`acc-${x.acc} relative w-full overflow-hidden rounded-2xl px-4 py-3 text-left transition ${k === i ? "bg-acc-soft" : "hover:bg-band"}`}>
              <span className={`block text-[13px] font-semibold ${k === i ? "text-[var(--acc)]" : "text-ink"}`}>{x.title}</span>
              <span className="mt-0.5 hidden text-[11.5px] leading-snug text-ink-3 lg:line-clamp-1">{x.text}</span>
              {k === i && <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[var(--acc)]" />}
            </button>
          </li>
        ))}
      </ul>
      <Link href={f.href} key={f.n} className={`acc-${f.acc} group relative block min-h-[260px] overflow-hidden bg-[#2f2622] sm:min-h-[340px]`}>
        <Img src={IMG.banner(f.n)} alt="" className="fade-in absolute inset-0 h-full w-full object-cover transition-transform duration-[6000ms] group-hover:scale-105" fallback="" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute inset-0 opacity-70" style={{ background: "linear-gradient(120deg, color-mix(in srgb, var(--acc) 65%, transparent), transparent 55%)" }} />
        <Rosette className="spin-slow absolute -right-16 -top-16 h-72 w-72 text-white/15" />
        <div className="rise absolute inset-x-0 bottom-0 p-6 text-white sm:p-9">
          <p className="text-[18.5px] font-bold tracking-[-0.03em] sm:text-[24px]">{f.title}</p>
          <p className="mt-1.5 max-w-lg text-[13px] leading-relaxed text-white/85">{f.text}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12.5px] font-semibold text-[var(--acc)] transition group-hover:gap-2.5">{f.cta}<ArrowRight size={15} /></span>
        </div>
      </Link>
      <style>{`@keyframes grow{from{width:0}to{width:100%}}`}</style>
    </div>
  );
}

/* ------------------------------------------------------- Life timeline */

export function LifeTimeline() {
  const [i, setI] = useState(0);
  const n = TIMELINE.length;
  const t = TIMELINE[i];
  return (
    <div className="rounded-3xl border border-line bg-surface p-5 sm:p-8">
      {/* Desktop and tablet: a horizontal rail */}
      <div className="hidden md:block">
        <div className="relative">
          <span className="absolute left-[calc(50%/7)] right-[calc(50%/7)] top-[9px] h-[2px] rounded-full bg-line-strong" />
          <span className="absolute left-[calc(50%/7)] top-[9px] h-[2px] rounded-full bg-gradient-to-r from-gold to-saffron transition-all duration-500" style={{ width: `calc((100% - 100%/${n}) * ${i / (n - 1)})` }} />
          <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {TIMELINE.map((e, k) => (
              <li key={e.year} className="flex flex-col items-center text-center">
                <button onClick={() => setI(k)} onMouseEnter={() => setI(k)} aria-current={k === i} className="group flex flex-col items-center">
                  <span className={`block h-5 w-5 rounded-full border-[3px] transition ${k === i ? "scale-125 border-saffron bg-white ring-4 ring-saffron/20" : k < i ? "border-saffron bg-saffron" : "border-line-strong bg-surface group-hover:border-saffron"}`} />
                  <span className={`mt-3 text-[14px] font-semibold tabular transition ${k === i ? "text-saffron" : "text-ink-2 group-hover:text-saffron"}`}>{e.year}</span>
                  <span className={`mt-0.5 px-1 text-[11.5px] leading-snug transition ${k === i ? "font-medium text-ink" : "text-ink-3"}`}>{e.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div key={i} className="fade-in mt-8 flex items-center gap-5 rounded-2xl bg-saffron-tint p-5">
          <div className="flex-1">
            <p className="text-[11.5px] font-semibold text-saffron">{t.year}</p>
            <h3 className="mt-0.5 text-[16.5px] font-semibold tracking-[-0.01em]">{t.title}</h3>
            <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-ink-2">{t.text}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button onClick={() => setI((i + n - 1) % n)} aria-label="Earlier" className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink-2 transition hover:border-saffron hover:text-saffron"><ChevronLeft size={16} /></button>
            <button onClick={() => setI((i + 1) % n)} aria-label="Later" className="flex h-9 w-9 items-center justify-center rounded-full bg-saffron text-white transition hover:bg-saffron-deep"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
      {/* Phone: a vertical timeline, everything visible */}
      <ol className="relative md:hidden">
        <span className="absolute bottom-2 left-[9px] top-2 w-[2px] rounded-full bg-gradient-to-b from-gold to-saffron" />
        {TIMELINE.map((e) => (
          <li key={e.year} className="relative pb-6 pl-9 last:pb-0">
            <span className="absolute left-0 top-1 block h-5 w-5 rounded-full border-[3px] border-saffron bg-white" />
            <p className="text-[12.5px] font-semibold tabular text-saffron">{e.year}</p>
            <h3 className="text-[14px] font-semibold">{e.title}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">{e.text}</p>
          </li>
        ))}
      </ol>
      <Link href="/gurudeva/timeline" className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-medium text-saffron">Open the full timeline<ArrowRight size={14} /></Link>
    </div>
  );
}

/* ----------------------------------------------------------- Diary rail */

const HUES = ["#853500", "#0b6b6f", "#3a4a9c", "#a3365e", "#3b7a4b", "#b9780a", "#6b2a00", "#2f2622"];
export type DiaryItem = { id: string; title: string; published: string };
export function DiaryRail({ items }: { items?: DiaryItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (d: number) => ref.current?.scrollBy({ left: d * 480, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="scrollbar-none snap-x-rail flex gap-4 overflow-x-auto pb-4">
        {items && items.length ? items.slice(0, 10).map((v, k) => (
          <a key={v.id} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer" className="group relative aspect-[9/14] w-[168px] shrink-0 overflow-hidden rounded-2xl bg-[#1d1411] text-white transition duration-300 hover:-translate-y-1.5 sm:w-[184px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
            <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[10.5px] font-medium backdrop-blur">{k === 0 ? "Latest" : new Date(v.published).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 backdrop-blur transition group-hover:scale-110 group-hover:bg-white group-hover:text-saffron"><Play size={18} fill="currentColor" className="ml-0.5" /></span>
            <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-[12px] font-semibold leading-snug">{v.title}</span>
          </a>
        )) : DIARY.slice(0, 7).map((d, k) => (
          <div key={d.date} className="group relative aspect-[9/14] w-[168px] shrink-0 overflow-hidden rounded-2xl text-white"
            style={{ background: `linear-gradient(160deg, ${HUES[k % HUES.length]}, #1d1411)` }}>
            <span className="absolute left-3 top-3 rounded-full bg-black/30 px-2.5 py-1 text-[10.5px] font-medium backdrop-blur">Soon</span>
            <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 backdrop-blur"><Play size={18} fill="currentColor" /></span>
            <span className="absolute inset-x-3 bottom-3 text-[12px] font-semibold leading-snug">Daily Diary<span className="mt-0.5 block text-[10.5px] font-normal text-white/65">Coming soon</span></span>
          </div>
        ))}
      </div>
      <div className="mt-1 hidden justify-end gap-2 sm:flex">
        <button onClick={() => by(-1)} aria-label="Previous" className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink-2 transition hover:border-saffron hover:text-saffron"><ChevronLeft size={17} /></button>
        <button onClick={() => by(1)} aria-label="Next" className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-ink-2 transition hover:border-saffron hover:text-saffron"><ChevronRight size={17} /></button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Quote card */

export function QuotePanel() {
  const [copied, setCopied] = useState(false);
  const cite = `“${QUOTE_OF_DAY.text}” Śrī Śrīmad Gour Govinda Swāmī Gurudeva, ${QUOTE_OF_DAY.source}, ${QUOTE_OF_DAY.date}, ${QUOTE_OF_DAY.place}. Taptajīvanam.`;
  return (
    <figure className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-[#6b2a00] p-7 text-white sm:p-9">
      <Backdrop src="orange-mandala" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#4c1b00]/90 via-[#4c1b00]/55 to-transparent" />
      <p className="relative flex items-center gap-2 text-[11.5px] font-medium text-[#f1d3a4]"><QuoteIcon size={15} />Quote of the day</p>
      <blockquote className="relative mt-5 text-[17.5px] font-medium leading-[1.4] tracking-[-0.015em] sm:text-[20px]">“{QUOTE_OF_DAY.text}”</blockquote>
      <figcaption className="relative mt-auto pt-8">
        <p className="text-[12.5px] text-white/80"><span className="font-semibold text-white">Śrīla Gurudeva</span><br />{QUOTE_OF_DAY.source}, {QUOTE_OF_DAY.date}, {QUOTE_OF_DAY.place}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => { navigator.clipboard?.writeText(cite); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-[11.5px] font-medium backdrop-blur transition hover:bg-white hover:text-[#853500]">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? "Copied with source" : "Copy with source"}</button>
          <Link href="/teachings/quotes" className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-3.5 py-1.5 text-[11.5px] font-medium transition hover:bg-white/10">More quotes<ArrowRight size={13} /></Link>
        </div>
      </figcaption>
    </figure>
  );
}

/* ----------------------------------------------------- Language marquee */

export function LangMarquee() {
  const rows = [LANGUAGES, [...LANGUAGES].reverse()];
  return (
    <div className="space-y-3 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className="marquee-wrap">
          <div className={`marquee ${r ? "marquee-rev" : ""}`} style={{ ["--dur" as string]: r ? "55s" : "70s" } as React.CSSProperties}>
            {[...row, ...row, ...row, ...row].map((l, k) => (
              <Link key={k} href={`/${l.code === "en" ? "" : l.code}`} className="mr-3 flex shrink-0 items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-3 transition hover:-translate-y-0.5 hover:border-saffron hover:shadow-[var(--shadow-md)]">
                <span className="text-[16.5px] font-semibold tracking-[-0.02em] text-ink">{l.native}</span>
                <span className="text-[11.5px] text-ink-3">{l.name}<br /><span className="text-saffron">{l.status === "live" ? "Open" : "Being translated"}</span></span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ----------------------------------------------------- Listen-now card */

export function Radio() {
  const { track, playing, play, toggle, time } = usePlayer();
  const pick = (exceptSlug?: string) => { const pool = LECTURES.filter((l) => l.slug !== exceptSlug); return pool[Math.floor(Math.random() * pool.length)]; };
  const [cur, setCur] = useState(LECTURES[0]);
  const bars = Array.from({ length: 48 }, (_, i) => Math.round(10 + Math.abs(Math.sin(i * 0.7) * 20 + Math.sin(i * 0.23) * 12)));
  const mine = track?.slug === cur.slug;
  const on = mine && playing;
  const start = (l: (typeof LECTURES)[0]) => { setCur(l); play({ slug: l.slug, title: l.title, subtitle: `${fmtDate(l.date)}, ${l.place}`, duration: l.duration }); };
  // Radio: when the track ends, another one begins at random
  useEffect(() => { if (mine && playing && time >= cur.duration - 1) start(pick(cur.slug)); }, [time]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="acc-teal relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-teal"><span className={`h-2 w-2 rounded-full ${on ? "bg-rose-d animate-pulse" : "bg-ink-3"}`} />Radio</span>
        <span className="text-[11.5px] text-ink-3">Plays on, in random order</span>
      </div>
      <h3 className="mt-4 text-[18.5px] leading-snug tracking-[-0.02em]">{cur.title}</h3>
      <p className="mt-1 text-[12.5px] text-ink-3">{fmtDate(cur.date)} · {cur.place}{cur.scripture ? ` · ${cur.scripture}` : ""}</p>
      <div className="mt-6 flex items-center gap-4">
        <button onClick={() => (mine ? toggle() : start(cur))} aria-label={on ? "Pause" : "Play"} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-teal text-white transition hover:scale-105">
          {on ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" className="ml-0.5" />}
        </button>
        <div className="flex h-14 flex-1 items-center gap-[3px] overflow-hidden">
          {bars.map((h, i) => <span key={i} className="w-[3px] shrink-0 rounded-full bg-teal/70" style={{ height: h, opacity: on ? 1 : 0.4, animation: on ? `eq ${0.8 + (i % 7) * 0.12}s ease-in-out ${(i % 9) * 0.05}s infinite` : undefined }} />)}
        </div>
        <button onClick={() => start(pick(cur.slug))} aria-label="Next, at random" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink-2 transition hover:border-teal hover:text-teal"><SkipForward size={17} /></button>
      </div>
      <div className="mt-auto flex items-center justify-between pt-6 text-[12.5px]">
        <Link href={`/teachings/audio/${cur.slug}`} className="inline-flex items-center gap-1 font-medium text-teal">Open lecture<ArrowRight size={14} /></Link>
        <Link href="/teachings/audio" className="text-ink-3 hover:text-teal">Browse all audio</Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Blessing */
const hl = (t: string) => t.split(/(«[^»]+»)/).map((x, k) => x.startsWith("«") ? <mark key={k} className="mark-live rounded px-1 font-semibold text-ink">{x.slice(1, -1)}</mark> : <span key={k}>{x}</span>);

export function Blessing() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-line bg-[#f8efdd]">
      <Backdrop src="cream-mandala" o={0.35} pos="center" />
      <div className="relative grid grid-cols-2 items-end gap-x-3 gap-y-2 px-4 pt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1fr)] lg:px-10 lg:pt-10">
        <div className="order-2 self-end lg:order-1">
          <CutOut src="/legacy/prabhupada.webp" alt="Śrī Śrīmad A.C. Bhaktivedanta Swami Prabhupāda" fade={0} className="mx-auto w-full max-w-[340px]" />
        </div>
        <div className="order-1 col-span-2 pb-6 text-center lg:order-2 lg:col-span-1 lg:pb-14">
          <p className="kick-live text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron">Śrīla Prabhupāda on Śrīla Gurudeva</p>
          <p className="mt-4 text-balance text-[21px] font-semibold leading-[1.3] tracking-tight text-ink sm:text-[27.5px]">{["“Kṛṣṇa", "sent", "him.”"].map((w, i) => <span key={i} className="live-word" style={{ ["--d" as string]: `${0.1 + i * 0.16}s` } as React.CSSProperties}>{w}</span>)}</p>
          <p className="hover-glow mt-2 text-[12.5px] text-ink-3">Room conversation, Bombay, 5 January 1977</p>
          <p className="mx-auto mt-6 max-w-md text-[14px] leading-relaxed text-ink-2"><mark className="mark-live rounded px-1 font-semibold text-ink">“Krishna is with you and there is no need of disappointment.”</mark></p>
          <p className="mt-2 text-[12.5px] text-ink-3">Letter, Māyāpur, 12 February 1976</p>
        </div>
        <div className="order-3 self-end">
          <CutOut src="/legacy/gurudeva.webp" alt="Śrī Śrīmad Gour Govinda Swāmī Gurudeva" fade={0} className="mx-auto w-[88%] max-w-[300px]" />
        </div>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Hide" : "Open"} title={open ? "Hide" : "Open"} className="absolute bottom-3 left-1/2 z-10 max-lg:top-3 max-lg:right-3 max-lg:bottom-auto max-lg:left-auto max-lg:translate-x-0 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-[#e3cf9f] bg-white/90 text-saffron transition hover:bg-saffron-soft"><ChevronRight size={16} className={`transition-transform ${open ? "-rotate-90" : "rotate-90"}`} /></button>
      </div>
      {open && <div className="relative grid gap-5 border-t border-[#e9d9b8] bg-[#fbf5e8] p-4 sm:p-7 lg:grid-cols-2">
        <section>
          <h3 className="text-[14.5px] font-semibold">{CONVERSATION.title}</h3>
          <p className="mb-3 mt-0.5 text-[11.5px] text-ink-3">{CONVERSATION.speakers}</p>
          <div className="max-h-[280px] overflow-y-auto rounded-2xl border border-[#e9d9b8] bg-[#fffbf3] sm:max-h-none">
            {CONVERSATION.lines.map(([who, line], k) => (
              <p key={k} className="live-row border-b border-[#efe2c6] px-4 py-2.5 text-[12.5px] leading-relaxed text-ink-2 last:border-0"><span className={`mr-1.5 font-semibold ${who === "Prabhupāda" ? "text-saffron" : "text-ink"}`}>{who}:</span>{hl(line)}</p>
            ))}
          </div>
        </section>
        <section>
          <h3 className="text-[14.5px] font-semibold">{LETTER.title}</h3>
          <p className="mb-3 mt-0.5 text-[11.5px] text-ink-3">Letter {LETTER.ref}</p>
          <article className="max-h-[280px] space-y-3 overflow-y-auto rounded-2xl border border-[#e9d9b8] bg-[#fffbf3] p-4 text-[12.5px] sm:max-h-none sm:p-5 leading-relaxed text-ink-2">
            <p>{LETTER.salutation}</p>
            {LETTER.paras.map((t, k) => <p key={k}>{hl(t)}</p>)}
            <p className="text-ink-3">{LETTER.closing[0]}<br />{LETTER.closing[1]}<br /><span className="text-[11.5px]">{LETTER.closing[2]}</span></p>
          </article>
        </section>
      </div>}
    </div>
  );
}
