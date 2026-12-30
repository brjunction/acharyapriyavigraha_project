"use client";
/* Home page: Pastimes & Glorifications. Four sheets, one for each room, that come forward in turn as the pages of the app do. */
import Link from "next/link";
import { ArrowRight, Clapperboard, Flower2, HeartHandshake, Mic, Play } from "lucide-react";
import { roomOf, type RoomKey } from "@/lib/content/tribute-shared";
import { FOCUS, Go, SERIF, Title, W } from "./ui";
import { usePick } from "./use-pick";
import s from "./parts.module.css";

export type Memory = { text: string; by: string; role: string; href: string };
export type Praiser = { name: string; href: string };
export type Told = { title: string; text: string | null; href: string };
export type Offering = { by: string; year: string; href: string };
const ROOMS: { k: RoomKey; tab: string; icon: typeof Mic; photo: string; at: string; line: string }[] = [
  { k: "pastimes", tab: "Pastimes", icon: Clapperboard, photo: "91", at: "50% 22%", line: "Told on film and in writing" },
  { k: "memories", tab: "Memories", icon: HeartHandshake, photo: "214", at: "50% 12%", line: "In the words of those who knew him" },
  { k: "glorifications", tab: "Glorifications", icon: Mic, photo: "82", at: "50% 8%", line: "By disciples, godbrothers and Vaiṣṇavas" },
  { k: "vyasa-puja", tab: "Vyāsa-pūjā", icon: Flower2, photo: "191", at: "50% 22%", line: "Letters and offerings, year by year" },
];

export function TributesHome({ memories, today, praisers, told, offerings }: { memories: Memory[]; today: Praiser[]; praisers: number; told: Told[]; offerings: Offering[] }) {
  const { at, pick } = usePick(4, 0); const m = memories[0];
  const row = "flex items-baseline justify-between gap-4 border-b border-[#f0e2cc] py-[9px] last:border-0 text-[13.5px] leading-snug text-[#3f2a1c]";
  const inside = (k: RoomKey) => k === "pastimes" ? <ul>{told.slice(0, 4).map((t) => <li key={t.href} className={row}>{t.title}</li>)}</ul>
    : k === "memories" ? m && <figure><blockquote className="text-[16px] leading-[1.46] text-[#2a1c12]" style={SERIF}>“{m.text}”</blockquote><figcaption className="mt-2 text-[12.5px] text-[#853500]">{m.by}</figcaption></figure>
    : k === "glorifications" ? <><ul>{today.slice(0, 3).map((p) => <li key={p.name} className={row}>{p.name}</li>)}</ul><p className="pt-2.5 text-[13px] font-semibold text-[#853500]">All {praisers} devotees</p></>
    : <ul>{offerings.slice(0, 4).map((o) => <li key={o.href} className={row}>{o.by}<span className="tabular-nums text-[#a8632f]">{o.year}</span></li>)}</ul>;
  return (
    <section aria-labelledby="tribute-title" className={s.rose}>
      <span aria-hidden className={s.cloud} />
      <div className={`${W} grid items-center gap-x-6 gap-y-9 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]`}>
        <div data-from="right" className="reveal lg:order-2">
          <Title><span id="tribute-title">Pastimes &amp; Glorifications</span></Title>
          <p className="mt-4 max-w-[430px] text-[14.5px] leading-relaxed text-[#5d534b] sm:text-[16px]">Those who knew Śrīla Gurudeva remember his words, his moods and his pastimes, and glorify him.</p>
          <div className="mt-8 flex flex-wrap gap-2.5"><Go href="/gurudeva/pastimes-and-glorifications" look="saffron">See them all</Go><Go href={roomOf("vyasa-puja").href} look="line" arrow={false}>Vyāsa-pūjā</Go></div>
        </div>
        <div className="reveal lg:order-1">
          <div className={s.sheets}>
            {ROOMS.map(({ k, tab, photo, at: pos, line }, i) => { const d = ((i - at + 5) % 4) - 1; const front = d === 0; return (
              <div key={k} data-d={d} className={s.page} aria-hidden={!front}>
                <Link href={roomOf(k).href} tabIndex={front ? 0 : -1} onClick={(e) => { if (!front) { e.preventDefault(); pick(i); } }} className={`group flex h-full flex-col ${FOCUS}`}>
                  <span className={s.pagePic}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/photos/gallery/large/${photo}.webp`} alt="" loading="lazy" style={{ objectPosition: pos }} />
                    {k === "pastimes" && <span className={s.pagePlay}><Play size={17} fill="currentColor" /></span>}
                  </span>
                  <span className="flex items-center justify-between px-6 pt-4 text-[19px] font-semibold tracking-[-0.015em] text-[#1f1712]">{tab}<ArrowRight size={17} className="text-[#c2621d] transition group-hover:translate-x-0.5" /></span>
                  <span className="px-6 text-[13px] text-[#6b5a4c]">{line}</span>
                  <span className="block px-6 pt-3">{inside(k)}</span>
                </Link>
              </div>); })}
          </div>
          <div className={s.rooms} role="group" aria-label="Pastimes and Glorifications">{ROOMS.map(({ k, tab, icon: I }, i) => <button key={k} type="button" aria-pressed={i === at} aria-label={tab} onClick={() => pick(i)} className={FOCUS}><I size={18} strokeWidth={1.8} /><span><b>{tab}</b></span></button>)}</div>
        </div>
      </div>
    </section>
  );
}
