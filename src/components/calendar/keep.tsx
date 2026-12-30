"use client";
/* Take the calendar along: a printed one, or its days inside the phone's own calendar. */
import { useEffect, useRef, useState } from "react";
import { CalendarPlus, ChevronDown, Printer, Smartphone, FileDown } from "lucide-react";
export const CAL_PDF = { year: 2027, file: "/calendar/gurudeva-calendar-2027.pdf" };
const FEED = "/api/calendar/gurudeva.ics";

export function KeepCalendar({ light }: { light?: boolean }) {
  const [open, setOpen] = useState(false); const [host, setHost] = useState("taptajivanam.vercel.app"); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { setHost(location.host); }, []);
  useEffect(() => {
    if (!open) return; const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", esc); return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  const row = "flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#fbf3e8]"; const sub = "block text-[12px] leading-snug text-[#6b6058]";
  return (
    <div className="flex flex-wrap gap-2.5">
      <a href={CAL_PDF.file} download className="inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-5 text-[13.5px] font-medium text-white transition hover:bg-[#6b2a00]"><Printer size={16} />Calendar {CAL_PDF.year} to print</a>
      <div ref={box} className="relative">
        <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[13.5px] font-medium text-[#211a15] transition hover:border-[#853500] ${light ? "border-[#e3d3ba] bg-white" : "border-line-strong bg-white"}`}><CalendarPlus size={16} />Add to my calendar<ChevronDown size={14} className={`transition ${open ? "rotate-180" : ""}`} /></button>
        {open && <div className="absolute left-0 top-[calc(100%+8px)] z-30 w-[290px] rounded-2xl border border-[#eadfce] bg-white p-1.5 text-[13.5px] text-[#211a15] shadow-[0_24px_48px_-20px_rgba(80,35,5,.4)]">
          <a className={row} href={`webcal://${host}${FEED}`}><Smartphone size={17} className="mt-0.5 shrink-0 text-[#853500]" /><span>iPhone, iPad or Mac<span className={sub}>New days come by themselves</span></span></a>
          <a className={row} target="_blank" rel="noreferrer" href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(`webcal://${host}${FEED}`)}`}><CalendarPlus size={17} className="mt-0.5 shrink-0 text-[#853500]" /><span>Google Calendar<span className={sub}>Add it on a computer; it then shows on your Android phone</span></span></a>
          <a className={row} href={FEED} download="gurudeva-calendar.ics"><FileDown size={17} className="mt-0.5 shrink-0 text-[#853500]" /><span>Calendar file<span className={sub}>For Outlook and other programs</span></span></a>
        </div>}
      </div>
    </div>
  );
}
