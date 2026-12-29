"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, LayoutGrid, List } from "lucide-react";
import { hang, VIEWS, type Bhavan as Data, type RoomId, type View } from "./model";
import { hangHouse } from "./walk/hang";
import { Entrance } from "./entrance";
import { PlanView } from "./plan-view";
import { SimpleView } from "./simple-view";
import { Panel } from "./panel";

const WalkView = dynamic(() => import("./walk/walk-view").then((m) => m.WalkView), { ssr: false, loading: () => <div className="bh-stage bg-[#2a1409]" /> });
const ICON = { "3d": Box, "2d": LayoutGrid, simple: List };
const isView = (v: string | null): v is View => v === "3d" || v === "2d" || v === "simple";

/** Smṛti Bhavan, the house of remembrance of Śrīla Gurudeva, in three views that share one list of things. The address
    keeps the view and the room (?view=2d#writing), so any of them can be sent to somebody or returned to. */
export function Bhavan({ data }: { data: Data }) {
  const [view, setView] = useState<View | null>(null); const [room, setRoom] = useState<RoomId | null>(null); const [open, setOpen] = useState<string | null>(null);
  const hung = useMemo(() => hang(data.things), [data.things]);
  const house = useMemo(() => hangHouse(data.house), [data.house]); const list = view === "3d" ? data.house : data.things, placed = view === "3d" ? house : hung;
  const read = useCallback(() => {
    const v = new URLSearchParams(location.search).get("view"); const h = location.hash.slice(1); const r = data.rooms.some((x) => x.id === h) ? (h as RoomId) : null;
    setView(isView(v) ? v : r ? "2d" : null); setRoom(r); setOpen(null);
  }, [data.rooms]);
  useEffect(() => { queueMicrotask(() => { read(); document.documentElement.classList.remove("bh-direct"); }); addEventListener("popstate", read); addEventListener("hashchange", read); return () => { removeEventListener("popstate", read); removeEventListener("hashchange", read); }; }, [read]);
  /** Choosing a view or a room on the plan can be undone with the browser's back button; walking about cannot fill it up. */
  const go = useCallback((v: View | null, r: RoomId | null, keep = false) => {
    const u = `${location.pathname}${v ? `?view=${v}` : ""}${r ? `#${r}` : ""}`; if (u !== location.pathname + location.search + location.hash) history[keep ? "replaceState" : "pushState"](history.state, "", u);
    setView(v); setRoom(r); setOpen(null); if (!keep) scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);
  const thing = open ? list.find((t) => t.id === open) || null : null;
  const inRoom = thing ? placed.filter((h) => h.thing.room === thing.room).map((h) => h.thing) : [];
  const enter = useCallback((r: RoomId | null) => { setRoom(r); history.replaceState(history.state, "", `${location.pathname}?view=3d${r ? `#${r}` : ""}`); }, []);

  if (!view) return <Entrance data={data} onChoose={(v) => go(v, null)} />;
  const title = data.rooms.find((r) => r.id === room)?.title;
  return (
    <div className="bg-[#fdfaf4]">
      <div className="bh-bar">
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6">
          <h1 className="flex min-w-0 items-baseline gap-2 text-[15px] leading-none sm:text-[16px]">
            <button onClick={() => go(null, null)} className="shrink-0 font-semibold text-ink hover:text-saffron">Smṛti Bhavan</button>
            {title && view !== "simple" && <span className="hidden min-w-0 truncate text-[13.5px] font-normal text-ink-3 sm:inline">{title}</span>}
          </h1>
          <div role="group" aria-label="How to see Smṛti Bhavan" className="bh-seg">{VIEWS.map((v) => { const I = ICON[v.id]; return <button key={v.id} aria-pressed={view === v.id} title={v.line} onClick={() => view !== v.id && go(v.id, v.id === "simple" ? null : room)}><I size={15} strokeWidth={1.9} aria-hidden />{v.name}</button>; })}</div>
        </div>
      </div>
      {view === "3d" && <WalkView data={data} hung={house} room={room} open={open} onRoom={enter} onOpen={setOpen} onLeave={(v) => go(v, v === "2d" ? room : null)}><Panel thing={thing} list={inRoom} onOpen={setOpen} /></WalkView>}
      {view === "2d" && <PlanView data={data} hung={hung} room={room} onRoom={(r) => go("2d", r)} onOpen={setOpen} />}
      {view === "simple" && <SimpleView data={data} />}
      {view === "2d" && <Panel thing={thing} list={inRoom} onOpen={setOpen} />}
    </div>
  );
}
