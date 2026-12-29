"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Footprints, Maximize2, Minimize2, Pause } from "lucide-react";
import { onPlan, PLAN, type Bhavan, type Hung, type RoomId } from "../model";
import { RoomBar } from "../room-bar";
import { Walk } from "./engine";

/** The thumb control on phones and tablets: push it the way you want to go. */
function Stick({ on }: { on: (x: number, y: number) => void }) {
  const knob = useRef<HTMLSpanElement>(null); const id = useRef<number | null>(null); const [held, setHeld] = useState(false); const R = 34;
  const at = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); let x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; const d = Math.hypot(x, y); if (d > R) { x *= R / d; y *= R / d; } if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`; const q = (v: number) => (Math.abs(v / R) < 0.14 ? 0 : v / R); on(q(x), -q(y)); };
  const end = (e: React.PointerEvent) => { if (id.current !== e.pointerId) return; id.current = null; setHeld(false); if (knob.current) knob.current.style.transform = ""; on(0, 0); };
  return <div aria-hidden className={`bh-stick ${held ? "is-held" : ""}`} onContextMenu={(e) => e.preventDefault()} onPointerDown={(e) => { if (id.current !== null) return; id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); at(e); }} onPointerMove={(e) => id.current === e.pointerId && at(e)} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}><ChevronUp /><ChevronRight /><ChevronDown /><ChevronLeft /><span ref={knob} /></div>;
}
const Keys = () => <span className="bh-keys" aria-label="W A S D"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>;

type P = { data: Bhavan; hung: Hung[]; room: RoomId | null; open: string | null; onRoom: (r: RoomId | null) => void; onOpen: (id: string | null) => void; onLeave: (v: "2d" | "simple") => void };

/** The walk through the house. Drawn by engine.ts; here are the few controls around it. */
export function WalkView({ data, hung, room, open, onRoom, onOpen, onLeave }: P) {
  const box = useRef<HTMLDivElement>(null); const stage = useRef<HTMLDivElement>(null); const walk = useRef<Walk | null>(null); const dot = useRef<HTMLSpanElement>(null); const tip = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); const [ready, setReady] = useState(false); const [failed, setFailed] = useState(false); const [hint, setHint] = useState(true); const [tour, setTour] = useState(false); const [over, setOver] = useState<string | null>(null); const [full, setFull] = useState(false);
  useEffect(() => { if (!ready || !hint) return; const t = setTimeout(() => setHint(false), 11000); return () => clearTimeout(t); }, [ready, hint]);
  const [plan, setPlan] = useState(false); const [locked, setLocked] = useState(false); const here = useRef<RoomId | null>(room); const cb = useRef({ onRoom, onOpen }); useEffect(() => { cb.current = { onRoom, onOpen }; });
  useEffect(() => {
    if (!stage.current) return; let w: Walk | null = null;
    try {
      w = new Walk(stage.current, hung, {
        onRoom: (r) => { here.current = r; cb.current.onRoom(r); }, onPick: (id) => cb.current.onOpen(id), onProgress: setProgress, onReady: () => setReady(true), onFirstMove: () => setHint(false), onLost: () => setFailed(true), onTour: setTour, onLock: setLocked, onWalkOn: () => cb.current.onOpen(null),
        onHover: (id, x, y) => { setOver(id); if (tip.current) tip.current.style.transform = `translate(${x}px, ${y}px)`; },
        onMove: (x, y, yaw) => { if (!dot.current) return; const [a, b] = onPlan(x, y); dot.current.style.left = `${a}%`; dot.current.style.top = `${b}%`; dot.current.style.transform = `translate(-50%, -50%) rotate(${-yaw}rad)`; },
      }, here.current);
    } catch { queueMicrotask(() => setFailed(true)); }
    walk.current = w; return () => { walk.current = null; w?.destroy(); };
  }, [hung]);
  useEffect(() => { const w = walk.current; if (!w || !ready) return; const wide = innerWidth >= 768; w.setPanel(open ? (wide ? Math.min(440, innerWidth * 0.4) : -innerHeight * 0.5) : 0); if (open) { w.tour(false); w.goThing(open); } }, [open, ready]);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  const go = (r: RoomId | null) => { if (!r) return setPlan((p) => !p); setPlan(false); onOpen(null); walk.current?.tour(false); walk.current?.goRoom(r); };
  const name = over ? hung.find((h) => h.thing.id === over)?.thing : null; const btn = "flex size-11 items-center justify-center rounded-full bg-[rgba(38,17,7,.72)] text-[#ffeeda] backdrop-blur-md transition hover:bg-[rgba(38,17,7,.92)]";

  if (failed) return <div className="bh-stage flex items-center justify-center bg-[#2a1409] px-6 text-center"><div><p className="text-[19px] font-medium text-[#ffeeda]">The 3D view cannot open on this device.</p><p className="mt-2 text-[15px] text-[#e2bd93]">The same rooms, with everything in them, are in the 2D view.</p><button onClick={() => onLeave("2d")} className="mt-6 min-h-11 rounded-full bg-[#ffe9cb] px-6 text-[14.5px] font-medium text-[#451b08]">Open the 2D view</button></div></div>;
  return (
    <div ref={box} className="bh-stage bg-[#2a1409]">
      <div ref={stage} tabIndex={0} role="application" aria-label="Walk through Smṛti Bhavan. Arrow keys walk and turn. The rooms can also be chosen from the bar below." className="absolute inset-0 outline-none" />
      <div className={`bh-load ${ready ? "is-done" : ""}`} aria-hidden={ready}><p className="text-[16px] font-medium text-[#ffeeda]">Opening the house</p><div className="mt-4 h-[3px] w-[200px] overflow-hidden rounded-full bg-[rgba(255,238,218,.2)]"><div className="h-full rounded-full bg-[#f0c88a] transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} /></div></div>
      {ready && <>
        <div ref={tip} className={`pointer-events-none absolute left-0 top-0 z-10 transition-opacity duration-150 ${name && !open ? "opacity-100" : "opacity-0"}`}><span className={`block max-w-[280px] truncate rounded-full bg-[rgba(38,17,7,.86)] px-3.5 py-1.5 text-[13px] text-[#ffeeda] ${locked ? "mt-5 -translate-x-1/2" : "ml-4 mt-4"}`}>{name?.title}</span></div>
        {locked && <><i aria-hidden className={`bh-aim ${name ? "is-on" : ""}`} /><p className="bh-game">Click opens what you look at. Hold Shift to walk faster. <kbd>Esc</kbd> gives the mouse back.</p></>}
        <div className={`absolute right-3 top-3 z-10 flex gap-2 transition-opacity duration-300 sm:right-5 sm:top-5 ${open || locked ? "pointer-events-none opacity-0" : ""}`}>
          <button onClick={() => { onOpen(null); setPlan(false); setHint(false); walk.current?.tour(false); walk.current?.lock(); }} className="bh-wasd" title="Walk with the keys W A S D and look with the mouse">Walk with <Keys /></button>
          <button onClick={() => { onOpen(null); setPlan(false); walk.current?.tour(!tour); }} aria-pressed={tour} className="flex min-h-11 items-center gap-2 rounded-full bg-[rgba(38,17,7,.72)] px-4 text-[13.5px] font-medium text-[#ffeeda] backdrop-blur-md transition hover:bg-[rgba(38,17,7,.92)]">{tour ? <Pause size={16} /> : <Footprints size={16} />}{tour ? "Stop here" : "Show me around"}</button>
          <button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} className={`${btn} hidden sm:flex`} aria-label={full ? "Leave full screen" : "Full screen"} title={full ? "Leave full screen" : "Full screen"}>{full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
        </div>
        <div className={`bh-hint ${hint && !open && !tour && !locked ? "" : "is-off"}`}><span className="bh-fine">Press <Keys /> to walk and move the mouse to look around. Or drag, and click the floor or a picture.</span><span className="bh-touch">Walk with the round control, drag to look around. Tap a picture to open it.</span></div>
        {!open && !plan && <Stick on={(x, y) => walk.current?.setStick(x, y)} />}
        <div className={`bh-mini ${plan ? "is-open" : ""}`} aria-hidden={!plan}><div className="relative" style={{ aspectRatio: `${PLAN.w} / ${PLAN.h}` }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/smriti/plan-sm.webp" alt="" className="absolute inset-0 h-full w-full" />
          {data.rooms.map((r, i) => { const C: Record<RoomId, [number, number]> = { portraits: [0, -14.5], places: [0, 3.6], belongings: [-14.5, -5], writing: [-14.5, 4.3], listening: [14.5, 4.3], remembrance: [14.5, -4.4], samadhi: [0, 13.6] }; const [x, y] = onPlan(...C[r.id]); return <button key={r.id} tabIndex={plan ? 0 : -1} onClick={() => go(r.id)} aria-label={r.title} title={r.title} className={room === r.id ? "is-here" : ""} style={{ left: `${x}%`, top: `${y}%` }}>{i + 1}</button>; })}
          <span ref={dot} className="bh-dot" aria-hidden><i /></span></div></div>
        <div className={`transition-opacity duration-300 ${open ? "pointer-events-none opacity-0" : ""}`} inert={!!open}>{room ? <RoomBar dark rooms={data.rooms} room={room} onRoom={go} /> : <button onClick={() => go("portraits")} className="bh-goin"><ArrowUp size={17} />Go inside</button>}</div>
      </>}
    </div>
  );
}
