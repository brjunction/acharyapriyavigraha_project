"use client";
/* The Studio's choice list. It takes the same <option> and <optgroup> children as a plain <select> and answers onChange with e.target.value,
   but opens as a designed list: a search in long lists, a tick at the chosen one, arrow keys, Enter, Escape, and typing to jump. */
import { Children, Fragment, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";

type Opt = { value: string; label: string; off?: boolean; group?: string };
const cn = (...c: unknown[]) => c.filter(Boolean).join(" ");
const words = (n: ReactNode): string => (n == null || typeof n === "boolean" ? "" : Array.isArray(n) ? n.map(words).join("") : isValidElement(n) ? words((n.props as any).children) : String(n));
const read = (n: ReactNode, group?: string): Opt[] => Children.toArray(n).flatMap((c): Opt[] => {
  if (!isValidElement(c)) return []; const p = c.props as any;
  if (c.type === Fragment) return read(p.children, group);
  if (c.type === "optgroup") return read(p.children, p.label);
  const label = words(p.children); return p.hidden ? [] : [{ value: String(p.value ?? label), label, off: p.disabled, group }];
});
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "value"> & { value?: any; onChange?: (e: { target: { value: string } }) => void; children?: ReactNode };
export function Select({ value, onChange, children, className, disabled, base = "", ...rest }: SelectProps & { base?: string }) {
  const opts = useMemo(() => read(children), [children]); const now = String(value ?? ""); const cur = opts.find((o) => o.value === now);
  const [open, setOpen] = useState(false); const [q, setQ] = useState(""); const [at, setAt] = useState(0); const [box, setBox] = useState<{ left: number; width: number; top?: number; bottom?: number; max: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null); const list = useRef<HTMLDivElement>(null); const typed = useRef({ s: "", t: 0 }); const id = useId();
  const long = opts.length > 9; const shown = useMemo(() => (q ? opts.filter((o) => fold(o.label).includes(fold(q))) : opts), [opts, q]);
  const start = () => { if (disabled) return; setQ(""); setAt(Math.max(0, opts.findIndex((o) => o.value === now))); place(); setOpen(true); };
  const place = () => { const r = btn.current?.getBoundingClientRect(); if (!r) return; const w = Math.min(Math.max(r.width, 176), innerWidth - 16); const below = innerHeight - r.bottom - 12, over = r.top - 12; const up = below < 220 && over > below;
    setBox({ left: Math.max(8, Math.min(r.left, innerWidth - w - 8)), width: w, max: Math.min(340, up ? over : below), ...(up ? { bottom: innerHeight - r.top + 5 } : { top: r.bottom + 5 }) }); };
  const shut = (focus = true) => { setOpen(false); if (focus) btn.current?.focus({ preventScroll: true }); };
  const pick = (o?: Opt) => { if (!o || o.off) return; shut(); if (o.value !== now) { btn.current?.dispatchEvent(new Event("input", { bubbles: true })); onChange?.({ target: { value: o.value } }); } };
  useEffect(() => {
    if (!open) return;
    const out = (e: Event) => { const t = e.target as Node; if (!list.current?.contains(t) && !btn.current?.contains(t)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); shut(); } };
    const move = (e: Event) => { if (!list.current?.contains(e.target as Node)) setOpen(false); }; const size = () => setOpen(false);
    document.addEventListener("pointerdown", out, true); window.addEventListener("keydown", esc, true); window.addEventListener("scroll", move, true); window.addEventListener("resize", size);
    return () => { document.removeEventListener("pointerdown", out, true); window.removeEventListener("keydown", esc, true); window.removeEventListener("scroll", move, true); window.removeEventListener("resize", size); };
  }, [open]);
  useLayoutEffect(() => { if (open) list.current?.querySelector(`[data-i="${at}"]`)?.scrollIntoView({ block: "nearest" }); }, [open, at, shown]);
  const step = (d: number) => setAt((i) => { let n = i; do n += d; while (shown[n]?.off); return shown[n] ? n : i; });
  const keys = (e: React.KeyboardEvent) => {
    if (!open) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); start(); } return; }
    if (e.key === "ArrowDown") { e.preventDefault(); step(1); } else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
    else if (e.key === "Home" && !long) { e.preventDefault(); setAt(0); } else if (e.key === "End" && !long) { e.preventDefault(); setAt(shown.length - 1); }
    else if (e.key === "Enter" || (e.key === " " && !long)) { e.preventDefault(); pick(shown[at]); } else if (e.key === "Tab") shut();
    else if (!long && e.key.length === 1) { const t = Date.now(); typed.current = { s: t - typed.current.t < 700 ? typed.current.s + e.key : e.key, t }; const i = shown.findIndex((o) => fold(o.label).startsWith(fold(typed.current.s))); if (i >= 0) setAt(i); }
  };
  return (<>
    <button {...(rest as any)} ref={btn} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} disabled={disabled} onClick={(e) => { e.preventDefault(); if (open) shut(); else start(); }} onKeyDown={keys}
      className={cn(base, "tj-select inline-flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-default", className, open && "!border-[#b5764c]")}>
      <span className={cn("min-w-0 truncate", !now && cur && "text-zinc-600")}>{cur?.label || (now ? now : opts[0]?.label) || "\u00a0"}</span><ChevronDown className={cn("size-3.5 shrink-0 text-zinc-400 transition-transform", open && "rotate-180")} /></button>
    {open && box && createPortal(
      <div ref={list} onKeyDown={keys} onMouseDown={(e) => { if ((e.target as HTMLElement).tagName !== "INPUT") e.preventDefault(); }} style={{ position: "fixed", left: box.left, width: box.width, top: box.top, bottom: box.bottom, maxHeight: box.max }} className="z-[145] flex flex-col overflow-hidden rounded-xl border border-[#eadfd6] bg-white text-zinc-900 shadow-[0_18px_44px_-14px_rgba(60,28,6,.34)]">
        {long && <label className="flex items-center gap-2 border-b border-[#f1e8e0] px-3"><Search className="size-3.5 shrink-0 text-zinc-400" /><input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} placeholder="Find in the list" aria-label="Find in the list" className="h-9 w-full bg-transparent text-[13px] outline-none placeholder:text-zinc-400" /></label>}
        <div id={id} role="listbox" className="min-h-0 overflow-y-auto overscroll-contain p-1">
          {shown.map((o, i) => <Fragment key={`${o.value}${i}`}>
            {o.group && o.group !== shown[i - 1]?.group && <p className="px-2.5 pb-1 pt-2.5 text-[11.5px] font-medium text-zinc-500">{o.group}</p>}
            <div role="option" data-i={i} aria-selected={o.value === now} aria-disabled={o.off} onPointerMove={() => at !== i && setAt(i)} onClick={(e) => { e.stopPropagation(); pick(o); }} className={cn("flex min-h-[34px] cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] leading-snug", i === at && "bg-[#faf1ea]", o.value === now && "font-medium text-[#6d2b00]", o.off && "cursor-default opacity-45")}>
              <span className="min-w-0 flex-1 break-words">{o.label || "None"}</span>{o.value === now && <Check className="size-3.5 shrink-0 text-[#853500]" />}</div></Fragment>)}
          {!shown.length && <p className="px-2.5 py-3 text-[12.5px] text-zinc-500">Nothing with this name.</p>}
        </div></div>, document.querySelector(".admin") || document.body)}
  </>);
}
