"use client";
/* The language of the Diary: one control and one panel, the same on the front page and on every page.
   Languages that can be read come first; the others are shown as not translated yet. Any of them can be chosen:
   it is remembered on this device, and until its translation is there the reader gets the English and is told so. */
import { useRef } from "react";
import { Check, ChevronDown, Globe, X } from "lucide-react";
import { BOOK_LANGS, langNative } from "@/lib/content/book-langs";

export type Ready = { lang: string; note?: string };

export function LanguagePicker({ value, ready, heading, onPick, className, compact }: { value: string; ready: Ready[]; heading: string; onPick: (lang: string) => void; className?: string; compact?: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const known = new Set(ready.map((r) => r.lang));
  const waiting = BOOK_LANGS.filter(([c]) => !known.has(c) && c !== "sa");
  const pick = (l: string) => { onPick(l); box.current?.close(); };
  const tile = (code: string, native: string, english: string, on: boolean, note?: string) => (
    <button key={code} onClick={() => pick(code)} aria-pressed={on} className={`flex min-h-[58px] items-center gap-2 rounded-xl border px-3.5 py-2 text-left transition ${on ? "border-[#853500] bg-[#fdf4ec]" : "border-[#e8e2da] hover:border-[#853500]"}`}>
      <span className="min-w-0 flex-1"><span lang={code} className="block text-[15.5px] font-medium leading-snug text-[#1f1712]">{native}</span><span className="block truncate text-[12px] leading-snug text-[#75695e]">{[english === native ? "" : english, note].filter(Boolean).join(", ")}</span></span>
      {on && <Check size={16} className="shrink-0 text-[#853500]" />}
    </button>);
  const name = (c: string) => BOOK_LANGS.find((x) => x[0] === c) || [c, c, c];
  return <>
    <button type="button" onClick={() => { box.current?.showModal(); box.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.focus({ preventScroll: true }); }} aria-haspopup="dialog" aria-label={`Language: ${langNative(value)}. Change the language`} className={className}><Globe size={16} className="shrink-0" />{!compact && <span className="opacity-80">Read in</span>}<span lang={value} className="font-semibold">{langNative(value)}</span><ChevronDown size={14} className="shrink-0 opacity-70" /></button>
    <dialog ref={box} aria-label={heading} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className="dl">
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4"><h2 className="text-[19px] font-semibold tracking-[-0.012em] sm:text-[21px]">{heading}</h2><button onClick={() => box.current?.close()} aria-label="Close" className="-mr-2 -mt-1.5 flex size-10 shrink-0 items-center justify-center rounded-full text-[#75695e] hover:bg-black/5 hover:text-[#1f1712]"><X size={18} /></button></div>
        <h3 className="mb-2.5 mt-4 text-[13px] font-semibold text-[#75695e]">Ready to read</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{ready.map((r) => { const [c, en, nat] = name(r.lang); return tile(c, nat, en, c === value, r.note); })}</div>
        {waiting.length > 0 && <><h3 className="mb-2.5 mt-6 text-[13px] font-semibold text-[#75695e]">Not translated yet</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{waiting.map(([c, en, nat]) => tile(c, nat, en, c === value))}</div>
          <p className="mt-5 text-[13px] leading-relaxed text-[#75695e]">You can choose one of these now. You will read the English until its translation is here.</p></>}
      </div>
    </dialog>
  </>;
}
