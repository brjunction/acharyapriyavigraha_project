"use client";
import { useEffect, useState } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import { OpenBook } from "./open-link";

export type Row = { id: string; title: string; num: string; href: string; label: boolean; min: number; page: number; kids: Row[] };
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The contents of a book: every line opens the book there. Long books start folded; the place last read is marked. */
export function ContentsList({ slug, cover, rows, total }: { slug: string; cover?: string | null; rows: Row[]; total: number }) {
  const [q, setQ] = useState(""); const [here, setHere] = useState(""); const long = total > 45; const f = fold(q.trim());
  const [open, setOpen] = useState<Record<string, boolean>>({});
  useEffect(() => { try { const l = JSON.parse(localStorage.getItem(`tj_last_${slug}`) || "null"); if (l?.node) setHere(l.node); } catch {} }, [slug]);
  const flat = (rs: Row[]): Row[] => rs.flatMap((r) => [r, ...flat(r.kids)]);
  const has = (r: Row): boolean => r.id === here || r.kids.some(has);
  const line = (r: Row, d: number) => {
    const at = r.id === here && !r.label;
    const body = <><span className={`shrink-0 text-right text-[12px] tabular-nums text-ink-3 ${d ? "w-9" : "w-6"}`}>{r.num}</span>
      <span className={`min-w-0 flex-1 leading-snug underline-offset-2 group-hover/l:underline ${r.label ? "text-[14.5px] font-semibold text-ink" : d ? "text-[14px] text-ink-2 group-hover/l:text-ink" : "text-[14.5px] font-medium text-ink"}`}>{r.title}</span>
      {at && <span className="shrink-0 rounded-full bg-saffron-soft px-2 py-px text-[11px] font-medium text-saffron">You are here</span>}
      {r.min > 0 && <span className="shrink-0 text-[12px] tabular-nums text-ink-3">{r.min} min</span>}</>;
    return <OpenBook slug={slug} cover={cover} chapter={r.id} href={r.href} className="group/l flex min-w-0 flex-1 items-baseline gap-3.5 py-2.5 pr-1">{body}</OpenBook>; };
  const block = (r: Row, d: number): React.ReactNode => { const isOpen = open[r.id] ?? (!long || has(r));
    return <li key={r.id} className={d ? "" : "border-b border-line last:border-0"}>
      <div className="flex items-center">{line(r, d)}{r.kids.length > 0 && <button onClick={() => setOpen({ ...open, [r.id]: !isOpen })} aria-expanded={isOpen} aria-label={isOpen ? `Close ${r.title}` : `Show what is in ${r.title}`} className="ml-1 flex size-8 shrink-0 items-center justify-center rounded-full text-ink-3 transition hover:bg-band hover:text-ink"><ChevronRight size={15} className={`transition duration-200 ${isOpen ? "rotate-90" : ""}`} /></button>}</div>
      {r.kids.length > 0 && isOpen && <ol className={d ? "ml-4" : "mb-3"}>{r.kids.map((k) => block(k, d + 1))}</ol>}</li>; };
  const hits = f ? flat(rows).filter((r) => fold(r.title).includes(f)) : [];
  return (
    <section>
      <div className="flex items-center justify-between gap-4 border-b border-line-strong pb-3"><h2 className="text-[17px] font-semibold text-ink">Contents</h2>
        {total > 14 && <label className="relative w-full max-w-[220px]"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a chapter" className="h-8 w-full rounded-full border border-line bg-white pl-8 pr-7 text-[13px] outline-none focus:border-ink/40" />{q && <button onClick={() => setQ("")} aria-label="Clear" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3"><X size={13} /></button>}</label>}</div>
      {f ? hits.length ? <ol>{hits.map((r) => <li key={r.id} className="flex border-b border-line last:border-0">{line(r, 0)}</li>)}</ol> : <p className="py-8 text-[13.5px] text-ink-3">No chapter has “{q}” in its title.</p> : <ol>{rows.map((r) => block(r, 0))}</ol>}
    </section>);
}
