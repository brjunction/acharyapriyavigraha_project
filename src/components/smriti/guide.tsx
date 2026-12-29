"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Map } from "lucide-react";
import { usePlayer } from "@/components/providers";

/** Walks with the visitor: the room they stand in, the one before and the one after, and the way back to the plan.
    It appears with the first room and leaves after the last. */
export function Guide({ rooms }: { rooms: { id: string; title: string }[] }) {
  const [at, setAt] = useState(-1); const { track } = usePlayer(); const raf = useRef(0);
  useEffect(() => {
    const look = () => { raf.current = 0; const mid = innerHeight * 0.55; let k = -1; rooms.forEach((r, i) => { const b = document.getElementById(r.id)?.getBoundingClientRect(); if (b && b.top <= mid && b.bottom > mid) k = i; }); setAt(k); };
    const on = () => { raf.current ||= requestAnimationFrame(look); };
    look(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf.current); };
  }, [rooms]);
  // the lamps of a room are lit when you come into it; rooms already in sight are never darkened
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = rooms.map((r) => document.getElementById(r.id)).filter((e): e is HTMLElement => !!e && e.getBoundingClientRect().top > innerHeight * 0.8);
    els.forEach((e) => (e.dataset.lamps = "off"));
    const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { (x.target as HTMLElement).dataset.lamps = "on"; io.unobserve(x.target); } }), { rootMargin: "0px 0px -34% 0px" });
    els.forEach((e) => io.observe(e)); return () => { io.disconnect(); els.forEach((e) => delete e.dataset.lamps); };
  }, [rooms]);
  const show = at >= 0; const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  const b = "flex size-11 shrink-0 items-center justify-center rounded-full text-[#ffe9c6] transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent";
  const last = useRef(0); if (show) last.current = at; const r = rooms[last.current];
  return (
    <nav aria-label="Walk through the house" inert={!show} className={`fixed left-1/2 z-40 flex -translate-x-1/2 items-center rounded-full bg-[#2f0f04]/92 p-1 shadow-[0_18px_40px_-14px_rgba(20,5,0,.8),inset_0_0_0_1px_rgba(255,221,170,.22)] backdrop-blur-md transition duration-300 ${track ? "bottom-[88px]" : "bottom-5"} ${show ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>
      <button className={b} disabled={last.current === 0} onClick={() => go(rooms[last.current - 1].id)} aria-label={last.current > 0 ? `Previous room: ${rooms[last.current - 1].title}` : "Previous room"}><ChevronLeft size={19} /></button>
      <span aria-live="polite" className="w-[176px] px-1 text-center leading-tight sm:w-[210px]"><span className="block text-[11.5px] tabular-nums text-[#e9c48c]">Room {last.current + 1} of {rooms.length}</span><span className="block truncate text-[14px] font-medium text-[#fff4df]">{r.title}</span></span>
      <button className={b} disabled={last.current === rooms.length - 1} onClick={() => go(rooms[last.current + 1].id)} aria-label={last.current < rooms.length - 1 ? `Next room: ${rooms[last.current + 1].title}` : "Next room"}><ChevronRight size={19} /></button>
      <span aria-hidden className="mx-0.5 h-6 w-px bg-[#ffdcae]/25" />
      <button className={b} onClick={() => go("plan")} aria-label="The plan of the house" title="The plan of the house"><Map size={17} /></button>
    </nav>
  );
}
