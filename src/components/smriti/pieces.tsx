"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { Gallery } from "@/components/archive/gallery";
import { usePlayer } from "@/components/providers";
import { Relic } from "./relic";
import { AFTER, trackOf, type Layout, type Smriti } from "./model";
import s from "./smriti.module.css";

/* eslint-disable @next/next/no-img-element */
const key = (e: Smriti, i: number) => `${e.h}${e.t}${i}`;
const yearOf = (e: Smriti) => (e.y && e.y !== AFTER ? e.y : /\b(19|20)\d\d\b/.exec(e.s || "")?.[0]);
/** A page of this website, or the place elsewhere where it can be read. */
function To({ e, className, children }: { e: Smriti; className?: string; children: React.ReactNode }) {
  return e.out ? <a href={e.h} target="_blank" rel="noopener noreferrer" className={className}>{children}</a> : <Link href={e.h} prefetch={false} className={className}>{children}</Link>;
}
const Go = ({ e }: { e: Smriti }) => (e.out ? <ArrowUpRight size={15} className={s.go} aria-label="Opens another website" /> : <ArrowRight size={15} className={s.go} aria-hidden />);

/** A recording plays at once in the site's own player; everything else leads to its page. */
function Row({ e }: { e: Smriti }) {
  const { play, track, playing, toggle } = usePlayer(); const on = !!e.rec && track?.slug === e.rec[0], sounding = on && playing;
  return (
    <li className={s.row}>
      {e.rec && <button onClick={() => (on ? toggle() : play(trackOf(e)!))} aria-label={`${sounding ? "Pause" : "Play"} ${e.t}`} className={s.play} data-on={sounding || undefined}>{sounding ? <span className="flex gap-[3px]"><i /><i /></span> : <Play size={14} fill="currentColor" className="ml-0.5" />}</button>}
      <To e={e} className="group flex min-w-0 flex-1 items-center gap-3 py-2.5"><span className="min-w-0 flex-1"><span className={s.name}>{e.t}</span>{e.s && <span className={s.sub}>{e.s}</span>}</span><Go e={e} /></To>
    </li>
  );
}
export function Items({ layout, items, title }: { layout: Layout; items: Smriti[]; title: string }) {
  if (layout === "photos") return <Gallery images={items.map((e) => e.photo!)} masonry about={{ title: null }} />;
  if (layout === "covers") return <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5 xl:grid-cols-8">{items.map((e, i) => <li key={key(e, i)}><To e={e} className="group block"><span className="flex aspect-[3/4] items-end">{e.img && <img src={e.img} alt="" loading="lazy" className="max-h-full w-full rounded-[3px] object-contain object-bottom shadow-[0_8px_18px_-10px_rgba(50,20,0,.6)] transition duration-300 group-hover:-translate-y-1" />}</span><span className="mt-2.5 line-clamp-2 text-[13px] leading-snug text-ink group-hover:text-saffron">{e.t}</span></To></li>)}</ul>;
  if (layout === "names") return <ul className="columns-2 gap-x-8 sm:columns-3 xl:columns-4">{items.map((e, i) => <li key={key(e, i)} className="break-inside-avoid"><To e={e} className="group block py-[7px]"><span className="block text-[14px] leading-snug text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className="block text-[12px] leading-snug text-ink-3">{e.s}</span>}</To></li>)}</ul>;
  if (layout === "objects") return <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 xl:grid-cols-3">{items.map((e, i) => <li key={key(e, i)} className={s.line}><To e={e} className="group flex items-center gap-3.5 py-2.5">{e.img ? <img src={e.img} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg bg-[#faf3e9] object-contain" /> : <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#faf3e9] text-[#9a5a2c]"><Relic title={e.t} className="size-8" /></span>}<span className="min-w-0 flex-1"><span className={s.name}>{e.t}</span>{e.s && <span className={s.sub}>{e.s}</span>}</span><Go e={e} /></To></li>)}</ul>;
  if (layout === "films") return <ul className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">{items.map((e, i) => <li key={key(e, i)}><To e={e} className="group block"><span className={s.film}>{e.img && <img src={e.img} alt="" loading="lazy" />}<b><Play size={15} fill="currentColor" className="ml-0.5" /></b></span><span className="mt-2 line-clamp-2 text-[14px] leading-snug text-ink group-hover:text-saffron">{e.t}</span></To></li>)}</ul>;
  if (layout === "moments" || layout === "places") return <ul className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${layout === "places" ? "xl:grid-cols-3" : ""}`}>{items.map((e, i) => <li key={key(e, i)}><To e={e} className={`group ${s.card}`}>{e.img && <span className={s.pic}><img src={e.img} alt="" loading="lazy" /></span>}<span className="min-w-0 flex-1 self-center py-3 pr-3.5"><span className="line-clamp-2 text-[14.5px] font-medium leading-snug text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-ink-3">{e.s}</span>}{layout === "moments" && e.q && <span className="mt-1.5 line-clamp-3 text-[13px] leading-[1.5] text-ink-2">{e.q}</span>}</span></To></li>)}</ul>;
  if (layout === "voices") return <ul className="grid grid-cols-1 gap-x-10 xl:grid-cols-2">{items.map((e, i) => <li key={key(e, i)} className={s.line}><To e={e} className="group flex items-center gap-4 py-3">{e.img ? <span className={s.still}><img src={e.img} alt="" loading="lazy" /></span> : yearOf(e) && <span className={`${s.still} ${s.word}`}>{yearOf(e)}</span>}<span className="min-w-0 flex-1"><span className="line-clamp-2 text-[14.5px] leading-snug text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className={s.sub}>{e.s}</span>}{!e.img && !yearOf(e) && e.q && <span className="mt-1 line-clamp-2 text-[13px] leading-[1.5] text-ink-2">{e.q}</span>}</span><Go e={e} /></To></li>)}</ul>;
  if (layout === "quotes") return <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-2">{items.map((e, i) => <li key={key(e, i)}><To e={e} className={`group ${s.said}`}>{e.q && <span className={s.words}>“{e.q.replace(/[“”"]+/g, "").trim()}”</span>}<span className="mt-auto flex items-center gap-3.5">{e.img && <span className={s.still}><img src={e.img} alt="" loading="lazy" /></span>}<span className="min-w-0 flex-1"><span className="line-clamp-2 text-[14.5px] font-medium leading-snug text-ink group-hover:text-saffron">{e.t}</span>{e.s && <span className={s.sub}>{e.s}</span>}</span><Go e={e} /></span></To></li>)}</ul>;
  return <ul aria-label={title} className="grid grid-cols-1 gap-x-10 xl:grid-cols-2">{items.map((e, i) => <Row key={key(e, i)} e={e} />)}</ul>;
}

/** The diary, with the photograph of Śrī Gopāl Jiu to whom it was written, shown whole. */
export function DiaryCard({ items }: { items: Smriti[] }) {
  return (
    <div className={s.diary}>
      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-7"><p className="max-w-[26rem] font-[family-name:var(--font-reading-serif)] text-[19px] leading-[1.45] text-[#ffeedd] sm:text-[21px]">Written through the years as prayers to his beloved Deity, Śrī Gopāl Jiu.</p>
        <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">{items.map((e, i) => <li key={key(e, i)}><To e={e} className={s.leaf}><span className="min-w-0"><b>{e.t}</b>{e.s && <small>{e.s.split(" · ").slice(1).join(" · ")}</small>}</span><ArrowRight size={15} aria-hidden /></To></li>)}</ul>
        <Link href="/gurudeva/diaries" className={s.enter}>Open the diary<ArrowRight size={15} /></Link></div>
      <img src="/photos/gallery/small/218.webp" alt="Śrī Gopāl Jiu, to whom Śrīla Gurudeva wrote his diary" loading="lazy" />
    </div>
  );
}
/** The first letter speaks for itself; the others stand below it. */
export function LetterCard({ items }: { items: Smriti[] }) {
  const [e, ...rest] = items;
  return <><To e={e} className={`group ${s.letter}`}>{e.q && <span className="block max-w-[44rem] font-[family-name:var(--font-reading-serif)] text-[20px] leading-[1.45] text-[#3b1a08] sm:text-[23px]">“{e.q}”</span>}<span className="mt-4 flex items-center gap-4"><span className="min-w-0 flex-1"><span className="block text-[14.5px] font-medium text-ink group-hover:text-saffron">{e.t.replace(/[“”]/g, "")}</span>{e.s && <span className="block text-[12.5px] text-ink-3">{e.s}</span>}</span><Go e={e} /></span></To>{rest.length > 0 && <div className="mt-3"><Items layout="rows" title="Letters" items={rest} /></div>}</>;
}
