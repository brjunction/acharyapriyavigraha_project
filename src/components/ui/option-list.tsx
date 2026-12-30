"use client";
/* A list to choose one thing from, in the place of the browser's own <select>. On a laptop it opens under its button, on a
   phone as a sheet from below. Arrow keys, Home, End, Enter, Escape and typing the first letters work as people expect;
   a long list gets a search line. */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import s from "./option-list.module.css";

export type Choice = { value: string; label: string; /** Quiet text at the right: a count, a short note. */ note?: string | number; /** For a list of fonts. */ style?: CSSProperties };
const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const LONG = 12;

export function OptionList({ label, value, onChange, options, all, empty, icon, className = "", style, paint, title }: {
  /** What is being chosen, e.g. "Place". Read aloud, and the heading of the sheet on a phone. */ label: string;
  value: string; onChange: (v: string) => void; options: readonly Choice[];
  /** The first choice, value "", that takes the filter away, e.g. "All places". */ all?: string;
  /** What the button says when nothing is chosen; otherwise the name of that choice. */ empty?: string;
  icon?: ReactNode; className?: string; style?: CSSProperties; title?: string;
  /** Colours of a book or magazine reader. */ paint?: { bg: string; ink: string; muted: string; line: string };
}) {
  const id = useId(); const btn = useRef<HTMLButtonElement>(null), layer = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null), find = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false); const [at, setAt] = useState(0); const [q, setQ] = useState(""); const typed = useRef({ t: "", at: 0 });
  const every: (Choice & { all?: boolean })[] = all !== undefined ? [{ value: "", label: all, all: true }, ...options] : [...options];
  const long = every.length > LONG; const shown = q.trim() ? every.filter((o) => !o.all && fold(o.label).includes(fold(q.trim()))) : every;
  const now = every.find((o) => o.value === value); const text = (!value && empty) || now?.label.trim() || empty || value || label;

  const show = () => { setQ(""); setAt(Math.max(0, every.findIndex((o) => o.value === value))); setOpen(true); };
  const hide = (back = true) => { setOpen(false); if (back) btn.current?.focus({ preventScroll: true }); };
  const pick = (o?: Choice) => { if (!o) return; hide(); if (o.value !== value) onChange(o.value); };

  // Under the button where there is room, above it where there is not. On a phone the style sheet makes it a sheet.
  useLayoutEffect(() => {
    if (!open) return; const l = layer.current!, p = panel.current!, b = btn.current!;
    try { l.showPopover?.(); } catch { /* already open */ }
    const phone = window.matchMedia("(max-width: 639px)");
    const place = () => {
      if (phone.matches) return; const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, H = window.innerHeight;
      if (r.bottom < 0 || r.top > H) { hide(false); return; }
      const below = H - r.bottom - 14, over = r.top - 14, up = below < 220 && over > below;
      p.style.minWidth = `${Math.max(r.width, 190)}px`; p.style.maxWidth = `${Math.min(380, W - 24)}px`; p.style.maxHeight = `${Math.min(364, up ? over : below)}px`; p.toggleAttribute("data-up", up);
      const w = p.offsetWidth; p.style.left = `${Math.max(12, Math.min(r.left, W - w - 12))}px`;
      p.style.top = up ? "auto" : `${r.bottom + 6}px`; p.style.bottom = up ? `${H - r.top + 6}px` : "auto";
    };
    place(); if (long && !window.matchMedia("(pointer: coarse)").matches) find.current?.focus({ preventScroll: true });
    p.style.width = phone.matches ? "" : `${p.offsetWidth + 1}px`; // keep the width while searching
    const move = (e: Event) => { if (!p.contains(e.target as Node)) place(); };
    window.addEventListener("scroll", move, true); window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", move, true); window.removeEventListener("resize", place); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) panel.current?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" }); }, [open, at, q]);

  const keys = (e: KeyboardEvent) => {
    const k = e.key; const inFind = e.target === find.current; const letter = k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(k === " " && !typed.current.t);
    const mine = () => { e.preventDefault(); quiet(); }, quiet = () => { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); };
    if (!open) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) { mine(); show(); } else if (letter && !long) { mine(); jump(k, every.findIndex((o) => o.value === value), true); } return; }
    if (k === "Escape") { mine(); hide(); } else if (k === "Tab") { hide(); }
    else if (k === "ArrowDown") { mine(); if (e.altKey) return; setAt(Math.min(shown.length - 1, at + 1)); }
    else if (k === "ArrowUp") { mine(); if (e.altKey) { pick(shown[at]); return; } setAt(Math.max(0, at - 1)); }
    else if (k === "PageDown") { mine(); setAt(Math.min(shown.length - 1, at + 8)); } else if (k === "PageUp") { mine(); setAt(Math.max(0, at - 8)); }
    else if (k === "Home" && !inFind) { mine(); setAt(0); } else if (k === "End" && !inFind) { mine(); setAt(shown.length - 1); }
    else if (k === "Enter" || (k === " " && !inFind && !letter)) { if ((e.target as HTMLElement).dataset.close === undefined) { mine(); pick(shown[at]); } else quiet(); }
    else if (letter && !inFind) { mine(); jump(k, at); } else quiet();
  };
  /** Typing goes to the next name that begins with the letters typed. */
  const jump = (k: string, from: number, choose?: boolean) => {
    const t = typed.current, n = Date.now(); t.t = n - t.at > 700 ? fold(k) : t.t + fold(k); t.at = n;
    const start = t.t.length > 1 ? from : from + 1; for (let i = 0; i < shown.length; i++) { const j = (start + i + shown.length) % shown.length; if (fold(shown[j].label.trim()).startsWith(t.t)) { if (choose) { if (shown[j].value !== value) onChange(shown[j].value); } else setAt(j); return; } }
  };

  const active = open && shown[at] ? `${id}-${at}` : undefined; const own = open && long;
  return (
    <>
      <button ref={btn} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-list` : undefined} aria-activedescendant={own ? undefined : active} aria-label={label} title={title}
        onClick={() => (open ? hide() : show())} onKeyDown={keys} className={`${s.btn} ${className}`} style={style}>
        {icon}<span className={`${s.now} flex-1`}>{text}</span><ChevronDown size={15} aria-hidden className={s.arrow} />
      </button>
      {open && <div ref={layer} popover="manual" className={s.layer} onKeyDown={keys} style={paint ? ({ "--b": paint.bg, "--i": paint.ink, "--m": paint.muted, "--l": paint.line, "--a": "#b5601f", "--h": `color-mix(in srgb, #b5601f 13%, ${paint.bg})` } as CSSProperties) : undefined}>
        <div className={s.scrim} onClick={() => hide()} />
        <div ref={panel} className={s.panel}>
          <div className={s.head}>{label}<button type="button" data-close="" onClick={() => hide()} aria-label="Close"><X size={19} /></button></div>
          {long && <div className={s.find}><Search size={15} aria-hidden /><input ref={find} value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} placeholder="Search" aria-label={`Search: ${label}`} role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={active} aria-autocomplete="list" autoComplete="off" spellCheck={false} /></div>}
          <div id={`${id}-list`} role="listbox" aria-label={label} className={s.list}>
            {shown.map((o, i) => (
              <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === value} data-at={i === at ? "" : undefined} data-all={o.all && shown.length > 1 ? "" : undefined} className={s.opt} style={o.style} onPointerMove={(e) => { if (e.pointerType === "mouse" && i !== at) setAt(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
                {o.value === value && <Check size={15} strokeWidth={2.4} aria-hidden />}<b>{o.label}</b>{o.note !== undefined && o.note !== "" && <small>{typeof o.note === "number" ? o.note.toLocaleString("en-GB") : o.note}</small>}
              </div>))}
            {!shown.length && <p className={s.none}>Nothing with this name</p>}
          </div>
        </div>
      </div>}
    </>
  );
}
