"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Footprints, Maximize2, Minimize2, Pause, X } from "lucide-react";
import type { Bhavan, Hung, RoomId, Thing } from "../model";
import { RoomBar } from "../room-bar";
import { Walk } from "./engine";
import { HOUSE } from "./nav";

/** The thumb control on phones and tablets: push it the way you want to go. */
function Stick({ on }: { on: (x: number, y: number) => void }) {
  const knob = useRef<HTMLSpanElement>(null); const id = useRef<number | null>(null); const [held, setHeld] = useState(false); const R = 34;
  const at = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); let x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; } if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`; const q = (v: number) => (Math.abs(v / R) < 0.14 ? 0 : v / R); on(q(x), -q(y)); };
  const end = (e: React.PointerEvent) => { if (id.current !== e.pointerId) return; id.current = null; setHeld(false); if (knob.current) knob.current.style.transform = ""; on(0, 0); };
  return <div aria-hidden className={`bh-stick ${held ? "is-held" : ""}`} onContextMenu={(e) => e.preventDefault()} onPointerDown={(e) => { if (id.current !== null) return; id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); at(e); }} onPointerMove={(e) => id.current === e.pointerId && at(e)} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}><ChevronUp /><ChevronRight /><ChevronDown /><ChevronLeft /><span ref={knob} /></div>;
}
const Keys = () => <span className="bh-keys" aria-label="W A S D"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>;

/** The plan of the 3D house, drawn from its own measures. */
const PX = (x: number) => ((x + 37) / 74) * 100, PY = (y: number) => ((41 - y) / 89) * 100;
/** The question before a thing opens. */
function Ask({ t, locked, onYes, onNo }: { t: Thing; locked: boolean; onYes: () => void; onNo: () => void }) {
  const verb = t.kind === "film" ? "Watch this film?" : t.kind === "talks" ? "Hear these classes?" : t.kind === "book" ? "Open this book?" : t.kind === "letter" ? "Read this letter?" : t.id === "diary" ? "Open the diary?" : "Open this?";
  return <div className="bh-ask" role="group" aria-label={t.title}>
    {t.img && <span className="bh-ask-pic">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={t.img} alt="" /></span>}
    <span className="min-w-0 flex-1"><span className="block text-[12px] text-[#e2b681]">{verb}</span><span className="line-clamp-2 text-[15px] font-medium leading-snug text-[#fff1dc]">{t.title}</span>{t.sub && <span className="block truncate text-[12.5px] text-[#d9b48c]">{t.sub}</span>}</span>
    {locked ? <span className="shrink-0 pr-1 text-[13px] text-[#ffeeda]">Click or <kbd>E</kbd></span> : <><button onClick={onYes} className="bh-ask-yes">Open</button><button onClick={onNo} aria-label="Not now" className="flex size-11 shrink-0 items-center justify-center rounded-full text-[#e2bd93] transition hover:bg-[rgba(255,238,218,.12)]"><X size={18} /></button></>}
  </div>;
}
const SHORT: Record<RoomId, string> = { portraits: "Portraits", places: "Courtyard", belongings: "Belongings", writing: "Writing", listening: "Listening", remembrance: "Memories", samadhi: "Samādhi" };
type P = { data: Bhavan; hung: Hung[]; room: RoomId | null; open: string | null; onRoom: (r: RoomId | null) => void; onOpen: (id: string | null) => void; onLeave: (v: "2d" | "simple") => void; children?: React.ReactNode };

/** The walk through the house. Drawn by engine.ts; here are the few controls around it. */
export function WalkView({ data, hung, room, open, onRoom, onOpen, onLeave, children }: P) {
  const box = useRef<HTMLDivElement>(null); const stage = useRef<HTMLDivElement>(null); const walk = useRef<Walk | null>(null); const dot = useRef<HTMLSpanElement>(null); const tip = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); const [ready, setReady] = useState(false); const [failed, setFailed] = useState(false); const [hint, setHint] = useState(true); const [tour, setTour] = useState(false); const [over, setOver] = useState<string | null>(null); const [full, setFull] = useState(false);
  useEffect(() => { if (!ready || !hint) return; const t = setTimeout(() => setHint(false), 11000); return () => clearTimeout(t); }, [ready, hint]);
  const [plan, setPlan] = useState(false); const [locked, setLocked] = useState(false); const [ask, setAsk] = useState<string | null>(null); const here = useRef<RoomId | null>(room); 
  /** The first click asks, the second one opens. */
  const pick = (id: string) => { if (ask === id) return yes(id); setAsk(id); if (!locked) walk.current?.goThing(id); }; const yes = (id: string) => { setAsk(null); setHint(false); walk.current?.unlock(); onOpen(id); };
  const cb = useRef({ onRoom, onOpen, pick }); useEffect(() => { cb.current = { onRoom, onOpen, pick }; });
  useEffect(() => {
    if (!stage.current) return; let w: Walk | null = null;
    try {
      w = new Walk(stage.current, hung, {
        onRoom: (r) => { here.current = r; cb.current.onRoom(r); }, onPick: (id) => cb.current.pick(id), onNear: setAsk, onProgress: setProgress, onReady: () => setReady(true), onFirstMove: () => setHint(false), onLost: () => setFailed(true), onTour: (on) => { setTour(on); if (on) setAsk(null); }, onLock: setLocked, onWalkOn: () => cb.current.onOpen(null),
        onHover: (id, x, y) => { setOver(id); if (tip.current) tip.current.style.transform = `translate(${x}px, ${y}px)`; },
        onMove: (x, y, yaw) => { if (!dot.current) return; dot.current.style.left = `${PX(x)}%`; dot.current.style.top = `${PY(Math.max(-46, y))}%`; dot.current.style.transform = `translate(-50%, -50%) rotate(${-yaw}rad)`; },
      }, here.current);
    } catch { queueMicrotask(() => setFailed(true)); }
    walk.current = w; return () => { walk.current = null; w?.destroy(); };
  }, [hung]);
  useEffect(() => { const w = walk.current; if (!w || !ready) return; const wide = innerWidth >= 768; w.setPanel(open ? (wide ? Math.min(440, innerWidth * 0.4) : -innerHeight * 0.5) : 0); if (open) { w.tour(false); w.goThing(open); } }, [open, ready]);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  const go = (r: RoomId | null) => { if (!r) return setPlan((p) => !p); setPlan(false); setAsk(null); onOpen(null); walk.current?.tour(false); walk.current?.goRoom(r); };
  const find = (id: string | null) => (id ? hung.find((h) => h.thing.id === id)?.thing || null : null); const name = find(over), asked = open ? null : find(ask); const btn = "flex size-11 items-center justify-center rounded-full bg-[rgba(38,17,7,.72)] text-[#ffeeda] backdrop-blur-md transition hover:bg-[rgba(38,17,7,.92)]";

  if (failed) return <div className="bh-stage flex items-center justify-center bg-[#2a1409] px-6 text-center"><div><p className="text-[19px] font-medium text-[#ffeeda]">The 3D view cannot open on this device.</p><p className="mt-2 text-[15px] text-[#e2bd93]">The same rooms, with everything in them, are in the 2D view.</p><button onClick={() => onLeave("2d")} className="mt-6 min-h-11 rounded-full bg-[#ffe9cb] px-6 text-[14.5px] font-medium text-[#451b08]">Open the 2D view</button></div></div>;
  return (
    <div ref={box} className="bh-stage bg-[#2a1409]">
      <div ref={stage} tabIndex={0} role="application" aria-label="Walk through Smṛti Bhavan. Arrow keys walk and turn. The rooms can also be chosen from the bar below." className="absolute inset-0 outline-none" />
      <div className={`bh-load ${ready ? "is-done" : ""}`} aria-hidden={ready}><p className="text-[16px] font-medium text-[#ffeeda]">Opening the house</p><div className="mt-4 h-[3px] w-[200px] overflow-hidden rounded-full bg-[rgba(255,238,218,.2)]"><div className="h-full rounded-full bg-[#f0c88a] transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} /></div></div>
      {ready && <>
        <div ref={tip} className={`pointer-events-none absolute left-0 top-0 z-10 transition-opacity duration-150 ${name && !open && !asked ? "opacity-100" : "opacity-0"}`}><span className={`block max-w-[280px] truncate rounded-full bg-[rgba(38,17,7,.86)] px-3.5 py-1.5 text-[13px] text-[#ffeeda] ${locked ? "mt-5 -translate-x-1/2" : "ml-4 mt-4"}`}>{name?.title}</span></div>
        {locked && <><i aria-hidden className={`bh-aim ${name ? "is-on" : ""}`} /><p className="bh-game">Look at a picture and click to open it. Hold Shift to walk faster. <kbd>Esc</kbd> gives the mouse back.</p></>}
        <div className={`absolute right-3 top-3 z-10 flex gap-2 transition-opacity duration-300 sm:right-5 sm:top-5 ${open || locked ? "pointer-events-none opacity-0" : ""}`}>
          <button onClick={() => { onOpen(null); setPlan(false); setHint(false); walk.current?.tour(false); walk.current?.lock(); }} className="bh-wasd" title="Walk with the keys W A S D and look with the mouse">Walk with <Keys /></button>
          <button onClick={() => { onOpen(null); setPlan(false); walk.current?.tour(!tour); }} aria-pressed={tour} className="flex min-h-11 items-center gap-2 rounded-full bg-[rgba(38,17,7,.72)] px-4 text-[13.5px] font-medium text-[#ffeeda] backdrop-blur-md transition hover:bg-[rgba(38,17,7,.92)]">{tour ? <Pause size={16} /> : <Footprints size={16} />}{tour ? "Stop here" : "Show me around"}</button>
          <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} className={`${btn} hidden sm:flex`} aria-label={full ? "Leave full screen" : "Full screen"} title={full ? "Leave full screen" : "Full screen"}>{full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
        </div>
        <div className={`bh-hint ${hint && !open && !tour && !locked && !asked && !plan ? "" : "is-off"}`}><span className="bh-fine">Press <Keys /> to walk and move the mouse to look around. Or drag, and click the floor or a picture.</span><span className="bh-touch">Walk with the round control, drag to look around. Tap a picture to open it.</span></div>
        {asked && !plan && <Ask t={asked} locked={locked} onYes={() => yes(asked.id)} onNo={() => setAsk(null)} />}
        {!open && !plan && <Stick on={(x, y) => walk.current?.setStick(x, y)} />}
        <div className={`bh-mini ${plan ? "is-open" : ""}`} aria-hidden={!plan}><div className="relative" style={{ aspectRatio: "74 / 89" }}>
          <svg viewBox="-37 -41 74 89" className="absolute inset-0 h-full w-full" aria-hidden>{data.rooms.map((r) => { const [x0, y0, x1, y1] = HOUSE[r.id]; return <rect key={r.id} x={x0} y={-y1} width={x1 - x0} height={y1 - y0} rx={0.5} fill={room === r.id ? "#f3d3a4" : "#f8ecd9"} stroke="#a8663a" strokeWidth={0.45} />; })}<rect x={-13.2} y={-13.2} width={26.4} height={26.4} fill="#dfe6c6" stroke="#a8663a" strokeWidth={0.25} /><rect x={-6.3} y={-6.3} width={12.6} height={12.6} fill="#bcd6d6" /><path d="M-1.5-6.3h3v12.6h-3zM-6.3-1.5h12.6v3h-12.6zM-3.7-3.7h7.4v7.4h-7.4z" fill="#f8ecd9" /><circle cy={-28.5} r={7.6} fill="none" stroke="#a8663a" strokeWidth={0.25} />{[-1, 1].map((s) => [0, 1, 2, 3].map((i) => <circle key={`${s}${i}`} cx={s * 8.4} cy={39.3 - i * 5.2} r={0.6} fill="#a8663a" />))}</svg>
          {data.rooms.map((r, i) => { const [x0, y0, x1, y1] = HOUSE[r.id]; return <button key={r.id} tabIndex={plan ? 0 : -1} onClick={() => go(r.id)} aria-label={r.title} title={r.title} className={room === r.id ? "is-here" : ""} style={{ left: `${PX((x0 + x1) / 2)}%`, top: `${PY(r.id === "places" ? 9.6 : (y0 + y1) / 2)}%` }}>{i + 1}<span aria-hidden>{SHORT[r.id]}</span></button>; })}
          <span ref={dot} className="bh-dot" aria-hidden><i /></span></div></div>
        <div className={`transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : asked && !plan ? "bh-aside" : ""}`} inert={!!open}>{room ? <RoomBar dark rooms={data.rooms} room={room} onRoom={go} /> : <button onClick={() => go("portraits")} className="bh-goin"><ArrowUp size={17} />Go inside</button>}</div>
      </>}
      {children}
    </div>
  );
}
