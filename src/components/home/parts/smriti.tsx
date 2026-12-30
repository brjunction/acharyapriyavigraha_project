"use client";
/* Home page: Smṛti Bhavan. Śrīla Gurudeva in the middle, and from him thirteen golden threads: every smṛti by its name, in order. */
import Link from "next/link";
import { BookOpen, Camera, Clapperboard, Flower2, Glasses, HeartHandshake, Mail, MapPin, Mic, Music2, NotebookPen, Sunrise, UsersRound, type LucideIcon } from "lucide-react";
import { FOCUS, Go, Title, W } from "./ui";
import { usePick } from "./use-pick";
import s from "./parts.module.css";

const PAGE = "/gurudeva/smriti-bhavan";
type Part = [id: string, name: string, line: string, icon: LucideIcon];
const GROUPS: { title: string; parts: Part[] }[] = [
  { title: "Śrīla Gurudeva", parts: [["life", "Life", "From his village to Māyāpur", Sunrise], ["photographs", "Photographs", "His face, his travels, his service", Camera], ["places", "Places", "Where he served and preached", MapPin], ["belongings", "Belongings", "What he wore and used every day", Glasses]] },
  { title: "In his own hand", parts: [["diary", "Diary", "Written to Śrī Gopāl Jiu", NotebookPen], ["letters", "Letters", "What he wrote and received", Mail], ["books", "Books", "To read from cover to cover", BookOpen]] },
  { title: "In his own voice", parts: [["lectures", "Lectures", "Hari-kathā, as he spoke it", Mic], ["kirtans", "Kīrtanas", "The songs he sang", Music2], ["films", "Films", "To see and hear him at once", Clapperboard]] },
  { title: "By those who knew him", parts: [["memories", "Memories", "The days they spent with him", HeartHandshake], ["glorifications", "Glorifications", "Words offered in his praise", Flower2], ["disciples", "Disciples", "Those who took shelter of him", UsersRound]] },
];
const COUNT = GROUPS.reduce((n, g) => n + g.parts.length, 0);
/* where each row stands on a laptop, so that its thread meets it */
const HEAD = 36, ROW = 58, GAP = 16, STAGE = 494;
const side = (from: number, first: number) => {
  const gs = GROUPS.slice(from, from + 2); const all = gs.reduce((h, g) => h + HEAD + g.parts.length * ROW, GAP); let y = (STAGE - all) / 2, n = first;
  return gs.map((g) => { const top = y; y += HEAD; const parts = g.parts.map((p) => { const r = { p, n: n++, y: y + (ROW - 8) / 2 }; y += ROW; return r; }); y += GAP; return { title: g.title, top, parts }; });
};
const LEFT = side(0, 0), RIGHT = side(2, 7);

export function SmritiHome() {
  const { at, pick } = usePick(COUNT, 1);
  const threads = [...LEFT.flatMap((g) => g.parts.map((r) => ({ ...r, x: 292, b: 392 }))), ...RIGHT.flatMap((g) => g.parts.map((r) => ({ ...r, x: 708, b: 608 })))];
  const col = (gs: typeof LEFT, right: boolean) => (
    <div className={s.smCol} data-right={right || undefined}>{gs.map((g) => (
      <div key={g.title} className={s.smGroup}>
        <h3>{g.title}</h3>
        <ul>{g.parts.map(({ p: [id, name, line, I], n }) => (
          <li key={id}><Link href={`${PAGE}#${id}`} data-on={n === at || undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(n); }} onFocus={() => pick(n)} className={`${s.smPill} ${FOCUS}`}>
            <span className={s.smIcon}><I size={18} strokeWidth={1.7} /></span><span className={s.smWords}><b>{name}</b><i>{line}</i></span></Link></li>))}</ul>
      </div>))}</div>);
  return (
    <section aria-labelledby="smriti-title" className={s.dawn}>
      <div className={`${W} relative pb-14 pt-14 sm:pt-16`}>
        <div className="reveal text-center">
          <Title><span id="smriti-title">Smṛti Bhavan</span></Title>
          <p className="mx-auto mt-3 max-w-[520px] text-balance text-[14.5px] leading-relaxed text-[#5d534b] sm:text-[16px]">Everything that keeps the memory of Śrīla Gurudeva, gathered in one place.</p>
        </div>
        <div className={`reveal ${s.smStage}`} style={{ "--stage": `${STAGE}px` } as React.CSSProperties}>
          <svg aria-hidden viewBox={`0 0 1000 ${STAGE}`} preserveAspectRatio="none" className={s.smThreads}>
            <defs><linearGradient id="sm-l" gradientUnits="userSpaceOnUse" x1="292" x2="500" y1="0" y2="0"><stop offset="0" stopColor="#c2621d" /><stop offset="1" stopColor="#f0bd68" /></linearGradient><linearGradient id="sm-r" gradientUnits="userSpaceOnUse" x1="500" x2="708" y1="0" y2="0"><stop offset="0" stopColor="#f0bd68" /><stop offset="1" stopColor="#c2621d" /></linearGradient></defs>
            {threads.map(({ x, b, y, n }) => { const d = `M500,262 C${b},262 ${b},${y} ${x},${y}`; return <g key={n} fill="none" stroke={x < 500 ? "url(#sm-l)" : "url(#sm-r)"}><path d={d} strokeWidth="1.2" strokeOpacity=".6" vectorEffect="non-scaling-stroke" /><path d={d} strokeWidth="3" vectorEffect="non-scaling-stroke" className={s.smLit} data-on={n === at || undefined} /></g>; })}
          </svg>
          {col(LEFT, false)}
          <div className={s.smHim}>
            <span aria-hidden className={s.smSun}><svg viewBox="-100 -100 200 200"><circle r="98.5" fill="none" stroke="#e3a45c" strokeWidth="1.3" strokeLinecap="round" strokeDasharray=".1 5" /></svg></span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/photos/gurudeva-cut-garland-sm.webp" srcSet="/photos/gurudeva-cut-garland-sm.webp 723w, /photos/gurudeva-cut-garland.webp 1446w" sizes="(min-width: 1024px) 500px, 330px" width={1446} height={1118} alt="Śrīla Gurudeva, smiling, with a flower garland" loading="lazy" />
            <span aria-hidden className={s.smMist} />
          </div>
          {col(RIGHT, true)}
        </div>
        <div className="reveal relative mt-8 flex justify-center lg:-mt-3 [&_a]:self-center"><Go href={PAGE} look="saffron">Open Smṛti Bhavan</Go></div>
      </div>
    </section>
  );
}
