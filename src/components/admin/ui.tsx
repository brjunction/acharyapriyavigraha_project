"use client";
/* Studio building blocks: quiet greys, thin borders, one saffron accent, small type, lucide icons.
   ask() and askText() are the Studio's own “are you sure?” and “type a name” windows; both need <Toaster />, which the layout holds. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { Select as Choice, type SelectProps } from "./select";
import { Loader2, X, CheckCircle2, AlertCircle, Search } from "lucide-react";

export async function api<T = any>(url: string, method = "GET", body?: unknown): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { method, headers: body instanceof FormData ? undefined : { "content-type": "application/json" }, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) }); }
  catch { throw new Error("No connection to the website just now. Nothing was lost; please try again."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || (r.status === 413 ? "That is too large to send in one go. Please make it smaller." : r.status === 401 ? "Please sign in again." : "Something went wrong. Please try again."));
  return j as T;
}
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type Kind = "primary" | "ghost" | "danger" | "soft" | "outline" | "secondary";
const KIND: Record<Kind, string> = {
  primary: "bg-[#853500] text-white shadow-xs hover:bg-[#6d2b00]",
  outline: "border border-zinc-200 bg-white shadow-xs hover:bg-zinc-100 text-zinc-900",
  ghost: "border border-zinc-200 bg-white shadow-xs hover:bg-zinc-100 text-zinc-900",
  secondary: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200/80",
  soft: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200/80",
  danger: "border border-zinc-200 bg-white text-red-700 shadow-xs hover:border-red-200 hover:bg-red-50",
};
export function Btn({ children, onClick, kind = "ghost", busy, disabled, type = "button", className = "", title, size = "md" }: { children: ReactNode; onClick?: () => void; kind?: Kind; busy?: boolean; disabled?: boolean; type?: "button" | "submit"; className?: string; title?: string; size?: "sm" | "md" | "icon" }) {
  const sz = size === "sm" ? "h-8 px-3 text-[12.5px] gap-1.5" : size === "icon" ? "h-9 w-9" : "h-9 px-4 text-[13px] gap-2";
  return <button type={type} title={title} onClick={onClick} disabled={disabled || busy} className={cn("inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-[#853500]/25 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0", sz, KIND[kind], className)}>{busy && <Loader2 className="animate-spin" />}{children}</button>;
}
export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <label className={cn("grid content-start gap-1.5", className)}><span className="text-[12.5px] font-medium leading-none text-zinc-900">{label}</span>{children}{hint && <span className="text-[11.5px] text-zinc-500">{hint}</span>}</label>;
}
export const inputCls = "h-9 w-full min-w-0 rounded-lg border border-zinc-200 bg-white px-3 py-1 text-[13px] text-zinc-900 shadow-xs outline-none transition placeholder:text-zinc-400 hover:border-zinc-300 focus-visible:border-[#b5764c] focus-visible:ring-[3px] focus-visible:ring-[#853500]/15 disabled:opacity-50";
export const Input = (p: React.InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cn(inputCls, p.className)} />;
export const Select = (p: SelectProps) => <Choice {...p} base={inputCls} />;
export const Textarea = (p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...p} className={cn(inputCls, "h-auto min-h-[84px] py-2 leading-relaxed", p.className)} />;
export const Badge = ({ children, tone = "neutral", className = "" }: { children: ReactNode; tone?: "neutral" | "green" | "amber" | "red" | "blue" | "outline"; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11.5px] font-medium [&_svg]:size-3", { neutral: "bg-zinc-100 text-zinc-700", green: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20", amber: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20", red: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20", blue: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20", outline: "border border-zinc-200 text-zinc-700" }[tone], className)}>{children}</span>
);
export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={cn("rounded-xl border border-zinc-200 bg-white text-zinc-950 shadow-xs", className)}>{children}</div>;
export function PageHeader({ title, description, children, icon: I }: { title: string; description?: string; children?: ReactNode; icon?: any }) {
  return <div className="mb-6 flex flex-wrap items-start justify-between gap-x-8 gap-y-4"><div className="flex min-w-0 max-w-2xl flex-1 basis-[300px] items-start gap-3.5">{I && <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#faf1ea] text-[#853500]"><I className="size-5" strokeWidth={1.75} /></span>}<div className="min-w-0"><h1 className="text-[21px] font-semibold leading-tight tracking-[-0.02em] text-zinc-950">{title}</h1>{description && <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">{description}</p>}</div></div>{children && <div className="flex flex-wrap items-center gap-2">{children}</div>}</div>;
}
/** An on/off switch with a name a person can read aloud. */
export function Switch({ on, onChange, label, busy, tone = "green" }: { on: boolean; onChange: (v: boolean) => void; label: string; busy?: boolean; tone?: "green" | "saffron" }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} title={label} disabled={busy} onClick={(e) => { e.stopPropagation(); onChange(!on); }} className={cn("relative h-5 w-9 shrink-0 rounded-full outline-none transition focus-visible:ring-[3px] focus-visible:ring-[#853500]/25 disabled:opacity-50", on ? (tone === "green" ? "bg-emerald-600" : "bg-[#853500]") : "bg-zinc-300")}><span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow transition-transform", on && "translate-x-4")} /></button>;
}
/** A small menu that opens under its button. Items: [label, action, icon?, danger?] */
export function MenuButton({ label, items, kind = "ghost", size = "md", align = "right" }: { label: ReactNode; items: { label: string; hint?: string; icon?: any; on: () => void; danger?: boolean }[]; kind?: Kind; size?: "sm" | "md" | "icon"; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } }; document.addEventListener("mousedown", out); document.addEventListener("keydown", k, true); return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", k, true); }; }, [open]);
  return <div ref={box} className="relative"><Btn kind={kind} size={size} onClick={() => setOpen(!open)}>{label}</Btn>
    {open && <div role="menu" className={cn("absolute top-full z-50 mt-1.5 w-[290px] max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(24,16,8,.28)]", align === "right" ? "right-0" : "left-0")}>{items.map((m) => <button key={m.label} role="menuitem" onClick={() => { setOpen(false); m.on(); }} className={cn("flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-zinc-100", m.danger && "text-red-700 hover:bg-red-50")}>{m.icon && <m.icon className="mt-0.5 size-4 shrink-0 opacity-70" />}<span><span className="block text-[13px] font-medium">{m.label}</span>{m.hint && <span className="mt-0.5 block text-[12px] leading-snug text-zinc-500">{m.hint}</span>}</span></button>)}</div>}</div>;
}
/** A search box with its own clear button. */
export function SearchBox({ value, onChange, placeholder, className = "" }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return <div className={cn("relative", className)}><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" /><Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="pl-9 pr-8" />{value && <button type="button" aria-label="Clear the search" onClick={() => onChange("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-900"><X className="size-3.5" /></button>}</div>;
}
/** Grey lines while a list loads, so the page does not jump. */
export const Loading = ({ rows = 6 }: { rows?: number }) => <div className="divide-y divide-zinc-100" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="flex items-center gap-3 px-4 py-3.5"><span className="size-9 animate-pulse rounded-lg bg-zinc-100" /><span className="flex-1 space-y-2"><span className="block h-3 w-2/5 animate-pulse rounded bg-zinc-100" /><span className="block h-2.5 w-1/4 animate-pulse rounded bg-zinc-100" /></span></div>)}</div>;
export function Tabs({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: [string, ReactNode][] }) {
  return <div className="inline-flex h-9 max-w-full items-center overflow-x-auto rounded-lg bg-zinc-100 p-[3px] [scrollbar-width:none]">{items.map(([v, l]) => <button key={v} onClick={() => onChange(v)} className={cn("inline-flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-[13px] font-medium transition [&_svg]:size-4", value === v ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-600 hover:text-zinc-900")}>{l}</button>)}</div>;
}
/** Windows are placed above the whole Studio, wherever the button that opened them stands. */
const above = (n: ReactNode) => (typeof document === "undefined" ? null : createPortal(n, document.querySelector(".admin") || document.body));
/** What windows share: Escape closes only the one on top, and with `guard` a window with unsaved writing asks first. */
function useWindow(onClose: () => void, guard?: boolean) {
  const box = useRef<HTMLDivElement>(null); const touched = useRef(false); const asking = useRef(false); const latest = useRef(onClose); useEffect(() => { latest.current = onClose; });
  const close = async () => { if (asking.current) return; if (guard && touched.current) { asking.current = true; const yes = await ask("Close without saving? What you changed here would be lost.", "Close"); asking.current = false; if (!yes) return; } latest.current(); };
  const go = useRef(close); useEffect(() => { go.current = close; });
  useEffect(() => { const saved = () => { touched.current = false; }; const key = (e: KeyboardEvent) => { if (e.key !== "Escape" || e.defaultPrevented) return; const all = document.querySelectorAll("[data-window]"); if (all[all.length - 1] === box.current) go.current(); }; window.addEventListener("keydown", key); window.addEventListener("tj:saved", saved); return () => { window.removeEventListener("keydown", key); window.removeEventListener("tj:saved", saved); }; }, []);
  // a press that begins inside (selecting text) and ends outside does not close the window
  return { ref: box, "data-window": "", onMouseDown: (e: React.MouseEvent) => { if (e.target === e.currentTarget) close(); }, onInput: () => { touched.current = true; }, close };
}
export function Modal({ title, onClose, children, wide, description, guard }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; description?: string; guard?: boolean }) {
  const { close, ...win } = useWindow(onClose, guard);
  return above(
    <div {...win} role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto overscroll-contain bg-zinc-950/40 p-4 sm:p-10">
      <div className={cn("relative w-full rounded-2xl bg-white p-6 shadow-[0_24px_64px_-16px_rgba(24,16,8,.4)]", wide ? "max-w-4xl" : "max-w-lg")}>
        <button onClick={close} aria-label="Close" className="absolute right-4 top-4 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"><X className="size-4" /></button>
        <div className="mb-4 pr-8"><h2 className="text-[16px] font-semibold tracking-tight">{title}</h2>{description && <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">{description}</p>}</div>
        {children}
      </div>
    </div>
  );
}
export function Sheet({ title, onClose, children, width = "max-w-xl", actions, guard }: { title: ReactNode; onClose: () => void; children: ReactNode; width?: string; actions?: ReactNode; guard?: boolean }) {
  const { close, ...win } = useWindow(onClose, guard);
  return above(
    <div {...win} role="dialog" aria-modal="true" className="fixed inset-0 z-[90] flex justify-end bg-zinc-950/35">
      <aside className={cn("flex h-full w-full flex-col bg-white shadow-[-24px_0_64px_-24px_rgba(24,16,8,.35)]", width)}>
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 px-5"><div className="min-w-0 flex-1 truncate text-[14px] font-semibold">{title}</div>{actions}<button onClick={close} aria-label="Close" className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100"><X className="size-4" /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </aside>
    </div>
  );
}
/** The open thing keeps its address, so a refresh comes back to it; nothing is opened again because of it. */
let own = "";
export function stay(search = "") { own = search; history.replaceState(null, "", location.pathname + (search ? `?${search}` : "")); }
/** Opens what an address asks for: /admin/…?edit=<id> or ?new=1, also when the page is already open. */
export function useLink(open: (id: string, all: URLSearchParams) => void) {
  const sp = useSearchParams(); const q = sp?.toString() || ""; const f = useRef(open); useEffect(() => { f.current = open; });
  useEffect(() => { const u = new URLSearchParams(q); if (![...u.keys()].length || q === own) return; own = ""; f.current(u.get("edit") || (u.get("new") ? "new" : ""), u); if (!own) history.replaceState(null, "", location.pathname); }, [q]);
}
/** The bar that appears when something is ticked. */
export const TickedBar = ({ n, onClear, children }: { n: number; onClear: () => void; children: ReactNode }) => <div className="sticky top-[60px] z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#e7d3c4] bg-[#fdf6f0] px-3 py-2 text-[12.5px] shadow-[0_8px_24px_-14px_rgba(40,20,5,.3)] lg:top-2"><span className="font-medium">{n.toLocaleString("en")} ticked</span><span className="h-5 w-px bg-[#e7d3c4]" />{children}<button onClick={onClear} aria-label="Untick all" title="Untick all" className="ml-auto p-1 text-zinc-500 hover:text-zinc-900"><X className="size-4" /></button></div>;
export const Empty = ({ icon: I, title, text, children }: { icon?: any; title: string; text?: string; children?: ReactNode }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 px-6 py-14 text-center">{I && <span className="mb-3 flex size-11 items-center justify-center rounded-lg bg-zinc-100"><I className="size-5 text-zinc-600" /></span>}<p className="font-medium">{title}</p>{text && <p className="mt-1 max-w-sm text-[13px] text-zinc-500">{text}</p>}{children && <div className="mt-4">{children}</div>}</div>
);

let pushToast: (m: string, bad?: boolean) => void = () => {};
export const toast = (m: string, bad = false) => { if (!bad && /^saved/i.test(m)) window.dispatchEvent(new Event("tj:saved")); pushToast(m, bad); };

type Ask = { text: string; yes: string; danger: boolean; input?: string; multi?: boolean; done: (v: any) => void };
let pushAsk: ((a: Ask) => void) | null = null;
const words = (text: string, yes?: string): [string, boolean] => { const d = /^(delete|remove|throw away|empty)/i.exec(text.trim()); return [yes || (d ? d[1][0].toUpperCase() + d[1].slice(1).toLowerCase() : /leave/i.test(text) ? "Leave" : "Yes, continue"), !!d]; };
/** “Are you sure?” in the Studio’s own window: if (!(await ask("Delete this?"))) return; */
export const ask = (text: string, yes?: string): Promise<boolean> => new Promise((done) => { if (!pushAsk) return done(window.confirm(text)); const [y, danger] = words(text, yes); pushAsk({ text, yes: y, danger, done }); });
/** Asks for a short text; null when cancelled. */
export const askText = (text: string, value = "", yes = "Save"): Promise<string | null> => new Promise((done) => { if (!pushAsk) return done(window.prompt(text, value)); pushAsk({ text, yes, danger: false, input: value, done }); });

function AskBox({ a, close }: { a: Ask; close: () => void }) {
  const [v, setV] = useState(a.input ?? ""); const first = useRef<HTMLButtonElement>(null);
  const end = (x: any) => { close(); a.done(x); }; const no = () => end(a.input === undefined ? false : null);
  useEffect(() => { const back = document.activeElement as HTMLElement | null; if (a.input === undefined) first.current?.focus(); return () => back?.focus?.(); }, []); // eslint-disable-line
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); no(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); });
  const [head, ...rest] = a.text.split(/(?<=[?.:…])\s+/);
  return <div role="alertdialog" aria-modal="true" aria-label={head} className="fixed inset-0 z-[140] grid place-items-center bg-zinc-950/35 p-4 backdrop-blur-[1px]" onMouseDown={(e) => e.target === e.currentTarget && no()}>
    <form onSubmit={(e) => { e.preventDefault(); end(a.input === undefined ? true : v); }} className="w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-[0_24px_64px_-16px_rgba(24,16,8,.4)]">
      <p className="text-[15.5px] font-semibold leading-snug tracking-tight text-zinc-950">{head}</p>{rest.length > 0 && <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-500">{rest.join(" ")}</p>}
      {a.input !== undefined && <Input autoFocus value={v} onChange={(e) => setV(e.target.value)} onFocus={(e) => e.target.select()} className="mt-4" />}
      <div className="mt-6 flex justify-end gap-2"><Btn onClick={no}>Cancel</Btn><button ref={first} type="submit" className={cn("inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-medium text-white outline-none focus-visible:ring-[3px]", a.danger ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-600/25" : "bg-[#853500] hover:bg-[#6d2b00] focus-visible:ring-[#853500]/25")}>{a.yes}</button></div>
    </form></div>;
}
export function Toaster() {
  const [t, setT] = useState<{ m: string; bad: boolean; k: number } | null>(null); const [a, setA] = useState<Ask | null>(null);
  useEffect(() => { pushAsk = (x) => setA(x); pushToast = (m, bad = false) => { const k = Date.now(); setT({ m, bad, k }); setTimeout(() => setT((x) => (x?.k === k ? null : x)), bad ? 7000 : 3600); }; return () => { pushAsk = null; }; }, []);
  return <>{a && <AskBox key={a.text} a={a} close={() => setA(null)} />}
    <div aria-live="polite" className="fixed bottom-5 left-1/2 z-[150] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2">{t && <div className={cn("flex max-w-md items-start gap-2.5 rounded-xl px-4 py-3 text-[13px] text-white shadow-[0_16px_40px_-12px_rgba(24,16,8,.45)]", t.bad ? "bg-red-700" : "bg-zinc-900")}>{t.bad ? <AlertCircle className="mt-0.5 size-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />}<span>{t.m}</span><button aria-label="Close" onClick={() => setT(null)} className="ml-1 opacity-60 hover:opacity-100"><X className="mt-0.5 size-3.5" /></button></div>}</div></>;
}

/** One clear place to give a file: click, or drop it. */
export function FileBox({ accept, onFile, hint }: { accept: string; onFile: (f: File) => void; hint?: string }) {
  const [name, setName] = useState(""); const [over, setOver] = useState(false); const take = (f?: File | null) => { if (f) { setName(f.name); onFile(f); } };
  return <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]); }} className={`mt-1 flex cursor-pointer flex-col items-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors focus-within:border-[#853500] ${over ? "border-[#853500] bg-[#fdf6f0]" : "border-zinc-300 bg-[#fdfaf7] hover:border-[#c99b78]"}`}>
    <span className="max-w-full truncate text-[13.5px] font-medium text-zinc-900">{name || "Choose a file, or drop it here"}</span><span className="mt-1 text-[12px] text-zinc-500">{name ? "Choose another file" : hint || accept.split(",").join(", ")}</span>
    <input type="file" accept={accept} className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = ""; }} /></label>;
}
