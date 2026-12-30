"use client";
/* The one settings panel of the book readers. What everybody uses is on top, as icons: size, colour, alignment (and on a
   phone, scrolling or pages). Everything else waits under Advanced. */
import { useState } from "react";
import { AlignJustify, AlignLeft, BookOpen, Check, ChevronDown, Keyboard, RotateCcw, ScrollText } from "lucide-react";

export type Look = { theme: string; font: string; size: number; leading: number; width: number; justify: boolean };
export type Paint = { bg: string; ink: string; muted: string; line: string };
const SPACING: [number, number, string][] = [[1.5, 2.5, "Close"], [1.75, 4, "Normal"], [2.05, 5.5, "Open"]];
const WIDTH: [number, number, string][] = [[580, 6, "Narrow"], [680, 9, "Normal"], [820, 13, "Wide"]];

export function ReadSettings<S extends Look>({ s, set, T, themes, main, fonts, reset, phone, flow, onFlow, onKeys, children }: {
  s: S; set: (p: Partial<S>) => void; T: Paint; themes: Record<string, { label: string; bg: string; ink: string }>; main: string[]; fonts: [string, string, string][]; reset: () => void;
  phone?: boolean; flow?: "scroll" | "pages"; onFlow?: (f: "scroll" | "pages") => void; onKeys?: () => void; children?: React.ReactNode;
}) {
  const [more, setMore] = useState(false); const st = (p: Partial<Look>) => set(p as Partial<S>);
  const cell = "flex h-10 flex-1 items-center justify-center rounded-lg transition"; const on = { boxShadow: "inset 0 0 0 1.5px #a4501a", color: "#a4501a" }, off = { boxShadow: `inset 0 0 0 1px ${T.line}` };
  const dot = (k: string, big?: boolean) => { const t = themes[k]; const me = s.theme === k; return <button key={k} onClick={() => st({ theme: k })} aria-label={`${t.label} page`} title={t.label} aria-pressed={me} className={`flex items-center justify-center rounded-full transition ${big ? "size-10" : "size-8"}`} style={{ background: t.bg, color: t.ink, boxShadow: me ? "0 0 0 2px #a4501a" : `0 0 0 1px ${T.line}, inset 0 0 0 1px rgba(127,110,90,.16)` }}>{me && <Check size={big ? 16 : 14} strokeWidth={2.4} />}</button>; };
  const lines = (gap: number) => <span aria-hidden className="flex flex-col items-center" style={{ gap }}>{[16, 16, 16].map((w, i) => <span key={i} className="block h-[1.5px] rounded-full bg-current" style={{ width: w }} />)}</span>;
  const page = (w: number) => <span aria-hidden className="flex h-4 w-[22px] justify-center gap-px rounded-[2px] border border-current py-[3px]"><span className="block h-full bg-current opacity-60" style={{ width: w }} /></span>;
  const label = "mb-1.5 text-[12px]";
  return (
    <div className="font-sans" style={{ color: T.ink }}>
      <div className="grid gap-4 p-4">
        <div className="flex items-stretch overflow-hidden rounded-lg" style={off}>
          <button onClick={() => st({ size: Math.max(14, s.size - 1) })} aria-label="Smaller text" title="Smaller text" className="flex h-11 flex-1 items-center justify-center text-[14px] font-medium transition hover:bg-black/[0.04]">A</button>
          <span className="flex w-12 items-center justify-center text-[12.5px] tabular-nums" style={{ color: T.muted, borderInline: `1px solid ${T.line}` }}>{s.size}</span>
          <button onClick={() => st({ size: Math.min(30, s.size + 1) })} aria-label="Larger text" title="Larger text" className="flex h-11 flex-1 items-center justify-center text-[21px] font-medium leading-none transition hover:bg-black/[0.04]">A</button>
        </div>
        <div className="flex justify-between px-1.5">{main.map((k) => dot(k, true))}</div>
        <div className="flex gap-2">
          <button onClick={() => st({ justify: true })} aria-label="Justified" title="Justified: both edges straight" aria-pressed={s.justify} className={cell} style={s.justify ? on : off}><AlignJustify size={18} /></button>
          <button onClick={() => st({ justify: false })} aria-label="Left aligned" title="Left aligned" aria-pressed={!s.justify} className={cell} style={!s.justify ? on : off}><AlignLeft size={18} /></button>
          {onFlow && <><span className="my-1.5 w-px" style={{ background: T.line }} />
            <button onClick={() => onFlow("scroll")} aria-label="Scroll" title="Scroll" aria-pressed={flow === "scroll"} className={cell} style={flow === "scroll" ? on : off}><ScrollText size={18} /></button>
            <button onClick={() => onFlow("pages")} aria-label="Turn pages" title="Turn pages" aria-pressed={flow === "pages"} className={cell} style={flow === "pages" ? on : off}><BookOpen size={18} /></button></>}
        </div>
      </div>
      <button onClick={() => setMore(!more)} aria-expanded={more} className="flex h-11 w-full items-center justify-between px-4 text-[13px]" style={{ borderTop: `1px solid ${T.line}`, color: T.muted }}>Advanced<ChevronDown size={16} className={`transition ${more ? "rotate-180" : ""}`} /></button>
      {more && <div className="grid gap-4 px-4 pb-4 pt-1">
        <label className="block"><span className={`${label} block`} style={{ color: T.muted }}>Font</span>
          <span className="relative block"><select value={s.font} onChange={(e) => st({ font: e.target.value })} className="h-10 w-full appearance-none rounded-lg bg-transparent pl-3 pr-9 text-[14px] outline-none" style={{ ...off, color: T.ink }}>{fonts.map(([k, l]) => <option key={k} value={k} style={{ color: "#1c1c1c", background: "#fff" }}>{l}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" style={{ color: T.muted }} /></span></label>
        <div className={phone ? "" : "grid grid-cols-2 gap-4"}>
          <div><p className={label} style={{ color: T.muted }}>Line spacing</p><div className="flex gap-1.5">{SPACING.map(([v, g, l]) => <button key={v} onClick={() => st({ leading: v })} aria-label={l} title={l} aria-pressed={s.leading === v} className={cell} style={s.leading === v ? on : off}>{lines(g)}</button>)}</div></div>
          {!phone && <div><p className={label} style={{ color: T.muted }}>Text width</p><div className="flex gap-1.5">{WIDTH.map(([v, w, l]) => <button key={v} onClick={() => st({ width: v })} aria-label={l} title={l} aria-pressed={s.width === v} className={cell} style={s.width === v ? on : off}>{page(w)}</button>)}</div></div>}
        </div>
        <div><p className={label} style={{ color: T.muted }}>More colours</p><div className="flex flex-wrap gap-2.5 px-0.5">{Object.keys(themes).filter((k) => !main.includes(k)).map((k) => dot(k))}</div></div>
        {children}
        <div className="flex items-center gap-4 text-[12.5px]" style={{ color: T.muted }}>
          <button onClick={reset} className="inline-flex items-center gap-1.5 py-1"><RotateCcw size={14} />Reset</button>
          {onKeys && <button onClick={onKeys} className="inline-flex items-center gap-1.5 py-1"><Keyboard size={15} />Keyboard keys</button>}
        </div>
      </div>}
    </div>);
}
