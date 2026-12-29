"use client";
import { useEffect, useRef } from "react";
/** On a phone the row is wider than the screen, so the room one is in is brought into view. */
export function TabRow({ className, children }: { className: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = row.current, on = b?.querySelector<HTMLElement>("[aria-current]"); if (b && on) b.scrollLeft = Math.max(0, on.offsetLeft + on.offsetWidth + 24 - b.clientWidth); }, []);
  return <div ref={row} className={className}>{children}</div>;
}
