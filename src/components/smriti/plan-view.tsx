"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { along, FLOOR, onPlan, PLAN, WALLS, type Bhavan, type Hung, type RoomId, type Thing } from "./model";
import { RoomBar } from "./room-bar";
import { isRelic } from "./relics";

/* eslint-disable @next/next/no-img-element */
const COS = Math.cos((9 * Math.PI) / 180), FOOT = 0.5; // the walls were drawn from 9 degrees above, with half a metre of floor (bake/flat.py)
const outline = (id: RoomId) => { const [a, b, c, d] = FLOOR[id]; const z = 2.7; return [onPlan(a - 0.25, d + 0.25, z), onPlan(c + 0.25, d + 0.25, z), onPlan(c + 0.25, b - 0.25, z), onPlan(a - 0.25, b - 0.25, z)]; };
const LABEL: Record<RoomId, [number, number]> = { portraits: [0, -17.2], places: [0, -4.1], belongings: [-14.5, -7.6], writing: [-14.5, 2.1], listening: [14.5, 1.6], remembrance: [14.5, -7.5], samadhi: [0, 11.6] };

function Plan({ data, onRoom, into }: { data: Bhavan; onRoom: (r: RoomId) => void; into: RoomId | null }) {
  const [over, setOver] = useState<RoomId | null>(null);
  const [ox, oy] = into ? onPlan((FLOOR[into][0] + FLOOR[into][2]) / 2, (FLOOR[into][1] + FLOOR[into][3]) / 2) : [50, 50];
  return (
    <div className="mx-auto grid max-w-[1320px] items-center gap-x-8 px-4 pb-12 pt-5 sm:px-6 lg:min-h-[calc(100svh-108px)] lg:grid-cols-[320px_minmax(0,1fr)] lg:py-5">
      <div className="order-2 mt-6 lg:order-1 lg:mt-0">
        <h2 className="text-[22px] font-semibold text-ink sm:text-[24px]">The plan of the house</h2>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">Choose a room, on the plan or in the list.</p>
        <ol className="mt-4 border-b border-line">{data.rooms.map((r, i) => (
          <li key={r.id} className="border-t border-line"><button onClick={() => onRoom(r.id)} onPointerEnter={() => setOver(r.id)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(r.id)} onBlur={() => setOver(null)} className={`group flex min-h-[58px] w-full items-center gap-3.5 py-2 text-left transition ${over === r.id ? "text-saffron" : "text-ink"}`}>
            <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[12.5px] tabular-nums transition ${over === r.id ? "bg-saffron text-white" : "bg-[#f4e8d6] text-[#7a3a10]"}`}>{i + 1}</span><span className="min-w-0 flex-1"><span className="block text-[15px] font-medium leading-snug">{r.title}</span><span className="block truncate text-[12.5px] text-ink-3">{r.line}</span></span><ArrowRight size={15} className="text-ink-3 transition group-hover:translate-x-0.5 group-hover:text-saffron" />
          </button></li>))}</ol>
      </div>
      <div className="order-1 lg:order-2">
        <div className={`bh-plan ${into ? "is-into" : ""}`} style={{ aspectRatio: `${PLAN.w} / ${PLAN.h}`, transformOrigin: `${ox}% ${oy}%` }}>
          <img src="/smriti/plan.webp" srcSet="/smriti/plan-sm.webp 900w, /smriti/plan.webp 1650w" sizes="(max-width: 1023px) 100vw, 900px" alt="Smṛti Bhavan from above with the roofs lifted off: the portrait hall by the entrance, the courtyard with Tulasī in the middle, two rooms on either side, and the samādhi beyond" fetchPriority="high" className="absolute inset-0 h-full w-full" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">{data.rooms.map((r) => <polygon key={r.id} points={outline(r.id).map((p) => p.join(",")).join(" ")} onClick={() => onRoom(r.id)} onPointerEnter={() => setOver(r.id)} onPointerLeave={() => setOver(null)} className={`bh-area ${over === r.id ? "is-over" : ""} ${over && over !== r.id ? "is-dim" : ""}`} vectorEffect="non-scaling-stroke" />)}</svg>
          {data.rooms.map((r, i) => { const [x, y] = onPlan(...LABEL[r.id]); return <span key={r.id} aria-hidden className={`bh-tag ${over === r.id ? "is-over" : ""}`} style={{ left: `${x}%`, top: `${y}%` }}><b>{i + 1}</b><span className="hidden sm:inline">{r.title}</span></span>; })}
        </div>
      </div>
    </div>
  );
}

/** One thing in its place on a drawn wall. Pictures keep their whole shape. */
function OnWall({ h, u, onOpen }: { h: Hung; u: number; onOpen: (id: string) => void }) {
  const { thing: t, slot: s } = h; const k = t.kind; const st = (w: number, hh: number, z = s.z): React.CSSProperties => ({ left: `calc(var(--m) * ${u - w / 2})`, bottom: `calc(var(--m) * ${FOOT + (z - hh / 2) * COS})`, width: `calc(var(--m) * ${w})`, height: `calc(var(--m) * ${hh * COS})` });
  const b = { onClick: () => onOpen(t.id), "aria-label": t.title };
  if (k === "belonging") { const own = !isRelic(t.img); return <button {...b} className="bh-niche group" style={st(s.w, s.h, s.z + s.h / 2)}><img src={t.img} alt="" loading="lazy" className={own ? "bh-inset" : "bh-relic"} /><span className="bh-name">{t.title}</span></button>; }
  if (k === "book") return <button {...b} title={t.title} className="bh-book group" style={st(h.w, h.h, s.z + h.h / 2)}><img src={t.img} alt="" loading="lazy" /></button>;
  if (k === "photo" || k === "diary" || k === "speaker" || k === "altar") { const f = k === "altar" ? 0.12 : 0.075; return <button {...b} className={`bh-frame group ${k === "altar" ? "is-altar" : ""}`} style={{ ...st(h.w + f * 2, h.h + f * 2), padding: `calc(var(--m) * ${f})` }}><img src={k === "altar" || k === "speaker" ? t.full : t.img} alt="" loading="lazy" /></button>; }
  const body = k === "letter" ? <><small>{t.sub}</small>{t.paras!.map((p) => <span key={p}>{p}</span>)}</> : k === "memory" ? <><span className="bh-quote">{t.text}</span><b>{t.title}</b><small>{t.sub}</small></>
    : k === "names" ? <><b>{t.title}</b><small>{t.names!.length} names</small><span className="bh-names">{t.names!.slice(0, 60).map((x) => <i key={x}>{x}</i>)}</span></> : k === "talks" ? <><b>{t.title}</b>{t.rows!.map((r) => <span key={r.title + r.sub} className="bh-row"><i>{r.title}</i><small>{r.sub}</small></span>)}</> : <><b>{t.title}</b><small>{t.sub}</small><span className="bh-text" style={(t.sub || "").length > 38 ? { WebkitLineClamp: 3 } : undefined}>{t.text}</span></>;
  return <button {...b} className={`bh-card is-${k} group`} style={st(s.w, s.h)}><span className="bh-card-in">{body}</span></button>;
}

function Strip({ data, hung, room, onRoom, onOpen }: { data: Bhavan; hung: Hung[]; room: RoomId; onRoom: (r: RoomId | null) => void; onOpen: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null); const [end, setEnd] = useState<[boolean, boolean]>([false, false]); const walls = WALLS[room]; const items = hung.filter((h) => h.thing.room === room); const info = data.rooms.find((r) => r.id === room)!;
  const look = useCallback(() => { const b = box.current; if (b) setEnd([b.scrollLeft > 8, b.scrollLeft < b.scrollWidth - b.clientWidth - 8]); }, []);
  // begin where one would look first: the altar in the samādhi, the first wall elsewhere
  useEffect(() => { const b = box.current; if (!b) return; const first = room === "samadhi" || room === "places" ? 1 : 0; const w = b.querySelectorAll<HTMLElement>(".bh-wall")[first]; const one = w.querySelector<HTMLElement>(".bh-frame, .bh-niche, .bh-card");
    b.scrollLeft = first ? w.offsetLeft - (b.clientWidth - w.offsetWidth) / 2 : b.clientWidth < 640 && one ? w.offsetLeft + [...w.querySelectorAll<HTMLElement>(".bh-frame, .bh-niche, .bh-card")].reduce((m, e) => Math.min(m, e.offsetLeft + e.offsetWidth / 2), 1e9) - b.clientWidth / 2 : 0; look(); addEventListener("resize", look); return () => removeEventListener("resize", look); }, [room, look]);
  const drag = useRef<{ x: number; l: number; moved: boolean } | null>(null);
  const slide = (d: number) => box.current?.scrollBy({ left: d * box.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <div className="bh-room" key={room}>
      <div className="mx-auto flex w-full max-w-[1320px] shrink-0 flex-wrap items-baseline justify-between gap-x-8 gap-y-0.5 px-4 py-3 sm:px-6"><div className="flex flex-wrap items-baseline gap-x-3"><h2 className="text-[19px] font-semibold leading-tight text-ink sm:text-[20px]">{info.title}</h2><p className="text-[14px] text-ink-2">{info.line}</p></div><div className="flex flex-wrap gap-x-5">{info.all.map((a) => <Link key={a.href} href={a.href} className="inline-flex items-center gap-1.5 py-1 text-[13.5px] font-medium text-saffron hover:underline">{a.label}<ArrowRight size={14} /></Link>)}</div></div>
      <div className="relative min-h-0 flex-1">
        <div ref={box} onScroll={look} tabIndex={0} role="group" aria-label={`${info.title}: the walls, side by side`} data-room={room} className="bh-strip no-scrollbar"
          onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, l: box.current!.scrollLeft, moved: false }; }} onPointerMove={(e) => { const d = drag.current; if (!d) return; if (Math.abs(e.clientX - d.x) > 5) d.moved = true; if (d.moved) box.current!.scrollLeft = d.l - (e.clientX - d.x); }} onPointerUp={() => setTimeout(() => (drag.current = null))} onPointerLeave={() => (drag.current = null)} onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }} onDragStart={(e) => e.preventDefault()}>
          {walls.map((w) => (
            <div key={w.id} className="bh-wall" style={{ width: `calc(var(--m) * ${w.len})`, backgroundImage: `url(/smriti/walls/${w.id}.webp)` }}>
              {w.doors.map((d, k) => { const to = data.rooms.find((r) => r.id === d.to)?.title || "The plan of the house"; return <button key={d.at} onClick={() => onRoom(d.to)} className="bh-door" style={{ backgroundImage: `url(/smriti/doors/${w.id}-${k}.webp)`, left: `calc(var(--m) * ${d.at - d.w / 2})`, bottom: `calc(var(--m) * ${FOOT})`, width: `calc(var(--m) * ${d.w})`, height: `calc(var(--m) * ${d.h * COS})` }} aria-label={`Go to: ${to}`}><span>{d.to ? to : "Entrance"}</span></button>; })}
              {items.filter((h) => h.slot.wall === w.side).map((h) => <OnWall key={h.thing.id} h={h} u={along(w, h.slot.x, h.slot.y)} onOpen={onOpen} />)}
            </div>))}
        </div>
        {end[0] && <button onClick={() => slide(-1)} className="bh-slide left-3" aria-label="See the wall on the left"><ArrowRight size={18} className="rotate-180" /></button>}
        {end[1] && <button onClick={() => slide(1)} className="bh-slide right-3" aria-label="See the wall on the right"><ArrowRight size={18} /></button>}
      </div>
      <RoomBar rooms={data.rooms} room={room} onRoom={onRoom} />
    </div>
  );
}

/** The house laid flat: the plan first, then each room with its walls opened out side by side. */
export function PlanView({ data, hung, room, onRoom, onOpen }: { data: Bhavan; hung: Hung[]; room: RoomId | null; onRoom: (r: RoomId | null) => void; onOpen: (id: string | null) => void }) {
  const [into, setInto] = useState<RoomId | null>(null); const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const enter = (r: RoomId) => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onRoom(r); setInto(r); timer.current = window.setTimeout(() => { setInto(null); onRoom(r); }, 420); };
  return room ? <Strip key={room} data={data} hung={hung} room={room} onRoom={onRoom} onOpen={onOpen} /> : <Plan data={data} onRoom={enter} into={into} />;
}
export type { Thing };
