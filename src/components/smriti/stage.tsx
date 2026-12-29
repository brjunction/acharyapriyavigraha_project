"use client";
import { useEffect, useRef } from "react";

/** Gives the drawing depth: its layers answer to the pointer and to scrolling by a few pixels. */
export function Stage({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; const put = (k: string, v: number) => el.style.setProperty(k, v.toFixed(3));
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => put("--sx", (e.clientX / innerWidth - 0.5) * 2)); };
    const scroll = () => { const b = el.getBoundingClientRect(); if (b.bottom > 0) put("--sy", Math.min(1, Math.max(0, -b.top / b.height))); };
    addEventListener("pointermove", move, { passive: true }); addEventListener("scroll", scroll, { passive: true }); scroll();
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); removeEventListener("scroll", scroll); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
