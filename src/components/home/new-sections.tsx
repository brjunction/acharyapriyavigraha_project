/* Home page: Listen, watch and read along. The sections after it are in ./parts. The newer design: deep saffron and gold, Indian ornament, soft gradients and slow motion. The words are as before. */
import Link from "next/link";
import { ArrowRight, Headphones, BookOpen, MapPin, Captions } from "lucide-react";
import type { HomeLecture } from "@/components/home/sections";
import { Padma } from "@/components/motifs";
import { Lights, CountUp } from "./motion";

const W = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const fmt = (s: number | null) => (s ? `${Math.floor(s / 60)} min` : "");

const Kicker = ({ children, light, center }: { children: React.ReactNode; light?: boolean; center?: boolean }) => (
  <p className={`flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.22em] sm:text-[11px] ${center ? "justify-center" : ""} ${light ? "text-[#f3c77a]" : "text-saffron"}`}>
    <Padma className={`size-4 ${light ? "text-[#f3c77a]" : "text-saffron"}`} layers={2} />{children}
  </p>
);
const H2 = ({ children, light, className = "" }: { children: React.ReactNode; light?: boolean; className?: string }) =>
  <h2 className={`mt-3 text-[22px] font-semibold leading-[1.15] tracking-[-0.025em] sm:mt-4 sm:text-[30px] lg:text-[36px] ${light ? "text-[#fff1da]" : "text-ink"} ${className}`}>{children}</h2>;
const Btn = ({ href, children, ghost, light }: { href: string; children: React.ReactNode; ghost?: boolean; light?: boolean }) => (
  <Link href={href} className={`group inline-flex h-10 items-center gap-2 rounded-full px-5 text-[13px] font-semibold transition duration-300 hover:-translate-y-0.5 sm:h-11 ${ghost ? (light ? "border border-[#f3c77a]/40 text-[#fff1da] hover:border-[#f3c77a] hover:bg-white/5" : "border border-saffron/30 bg-white text-saffron-ink hover:border-saffron") : light ? "tv-flow text-[#2a0d03] shadow-[0_14px_30px_-14px_rgba(243,179,99,.8)]" : "bg-[linear-gradient(120deg,#a8430a,#853500_55%,#5e2200)] text-white shadow-[0_14px_30px_-14px_rgba(133,53,0,.8)]"}`}>
    {children}{!ghost && <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />}
  </Link>
);

export function ListenNew({ latest, lectures, kirtans, videos, transcripts }: { latest: HomeLecture[]; lectures: number; kirtans: number; videos: number; transcripts: number }) {
  return (
    <>
      {/* ───────── Listen ───────── */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(160deg,#3d1305_0%,#2a0d03_55%,#1f0902_100%)] py-16 text-[#fff1da] sm:py-24">
        <Lights />
        <div aria-hidden className="tv-drift absolute -left-40 top-0 -z-10 size-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(243,179,99,.2),transparent)]" />
        <div className={`${W} grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16`}>
          <div data-from="left" className="reveal">
            <Kicker light>Hari-kathā in his own voice</Kicker>
            <H2 light>Listen, watch, and read along</H2>
            <p className="mt-4 max-w-[520px] text-[13.5px] leading-relaxed text-[#ffe9cc]/75 sm:text-[15px]">Lectures, darśanas and kīrtanas from 1985 to 1996, sorted by year, place, scripture and type — many with a full transcription you can follow as he speaks.</p>
            <ul className="mt-6 grid max-w-[520px] grid-cols-2 gap-x-4 gap-y-3 text-[12.5px] sm:text-[13.5px]">
              {([[MapPin, "By year and place"], [BookOpen, "By scripture"], [Captions, "Read along"], [Headphones, "Keep listening"]] as const).map(([I, t]) => <li key={t} className="flex items-center gap-2.5 text-[#ffe9cc]/90"><span className="flex size-7 items-center justify-center rounded-full bg-[#f3c77a]/15 text-[#f3c77a]"><I size={14} /></span>{t}</li>)}
            </ul>
            <div className="mt-8 flex flex-wrap gap-2.5"><Btn href="/teachings/audio" light>Audio lectures</Btn><Btn href="/teachings/kirtans" ghost light>Kīrtanas</Btn><Btn href="/teachings/videos" ghost light>Videos</Btn><Btn href="/teachings/radio" ghost light>24-hour Radio</Btn></div>
          </div>
          <div data-from="right" className="reveal tv-glass relative overflow-hidden rounded-[28px] p-5 sm:p-7">
            <div className="flex items-end gap-[3px] sm:gap-1" aria-hidden>
              {Array.from({ length: 44 }, (_, i) => <span key={i} className="tv-wave w-full rounded-full bg-gradient-to-t from-[#c2621d] to-[#ffd48a]" style={{ animationDelay: `${-((i * 37) % 23) / 10}s`, height: `${18 + ((i * 53) % 41)}px` }} />)}
            </div>
            <div className="mt-6 flex gap-2 border-b border-[#f3b363]/15 pb-5 text-center">
              {([["Lectures", lectures], ["Kīrtanas", kirtans], ["Videos", videos], ["Texts", transcripts]] as const).filter(([, n]) => n > 0).map(([l, n]) => <div key={l} className="min-w-0 flex-1"><p className="text-[18px] font-semibold tabular-nums text-white sm:text-[22px]"><CountUp to={n} /></p><p className="text-[9.5px] uppercase tracking-[0.14em] text-[#f3c77a]/80 sm:text-[10.5px]">{l}</p></div>)}
            </div>
            <p className="mt-5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#f3c77a]">Recently added</p>
            {latest.length ? (
              <ul className="mt-2 divide-y divide-[#f3b363]/10">{latest.map((l) => (
                <li key={l.slug}><Link href={`/teachings/audio/${l.slug}`} className="group flex items-center gap-3 py-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f3c77a] text-[#2a0d03] transition group-hover:scale-105"><Headphones size={14} /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium text-white">{l.title}</span><span className="block truncate text-[11.5px] text-[#ffe9cc]/55">{[l.date, l.place, fmt(l.duration_sec)].filter(Boolean).join(" · ")}</span></span>
                </Link></li>))}</ul>
            ) : <p className="mt-3 rounded-2xl border border-dashed border-[#f3b363]/25 px-4 py-6 text-center text-[12.5px] text-[#ffe9cc]/60">Lectures appear here as they are added.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
