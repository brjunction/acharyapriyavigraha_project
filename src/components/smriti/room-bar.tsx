import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";
import type { Room, RoomId } from "./model";

/** The way on, the way back, and the plan. The same in the walk and on the drawn walls. */
export function RoomBar({ rooms, room, onRoom, dark, children }: { rooms: Room[]; room: RoomId; onRoom: (r: RoomId | null) => void; dark?: boolean; children?: React.ReactNode }) {
  const i = rooms.findIndex((r) => r.id === room); const p = rooms[i - 1], n = rooms[i + 1];
  return (
    <nav aria-label="Rooms" className={`bh-rooms ${dark ? "is-dark" : ""}`}>
      <button disabled={!p} onClick={() => p && onRoom(p.id)} aria-label={p ? `Previous room: ${p.title}` : "Previous room"}><ChevronLeft size={19} /></button>
      <span aria-live="polite" className="min-w-0 flex-1 px-1 text-center leading-tight sm:w-[200px] sm:flex-none"><span className="block text-[11.5px] tabular-nums opacity-70">Room {i + 1} of {rooms.length}</span><span className="block truncate text-[14px] font-medium">{rooms[i].title}</span></span>
      <button disabled={!n} onClick={() => n && onRoom(n.id)} aria-label={n ? `Next room: ${n.title}` : "Next room"}><ChevronRight size={19} /></button>
      <i aria-hidden /><button onClick={() => onRoom(null)} aria-label="The plan of the house" title="The plan of the house"><LayoutGrid size={17} /></button>{children}
    </nav>
  );
}
