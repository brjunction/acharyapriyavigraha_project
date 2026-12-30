"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Quote, Search, X } from "lucide-react";

export type FindTopic = { name: string; slug: string; parent: string | null; n: number; also?: string };
type Found = { topics: FindTopic[]; quotes: { slug: string; text: string; source: string }[]; total: number };
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[’'`]/g, "").toLowerCase();

/** Find a subject or a quotation while typing. Subjects answer at once; the quotations come from the database, however many there are. */
export function Finder({ topics, big, placeholder = "Search a subject or his words" }: { topics: FindTopic[]; big?: boolean; placeholder?: string }) {
  const [q, setQ] = useState(""); const [open, setOpen] = useState(false); const [at, setAt] = useState(-1); const [got, setGot] = useState<(Found & { q: string }) | null>(null);
  const box = useRef<HTMLDivElement>(null); const id = useId(); const router = useRouter(); const f = fold(q.trim());
  const keyed = useMemo(() => topics.map((t) => ({ t, k: fold(t.name), a: fold(t.also || "") })), [topics]);
  useEffect(() => { setAt(-1); if (f.length < 2) { setGot(null); return; } const ab = new AbortController(); const w = setTimeout(async () => { try { const r = await fetch(`/api/tattva?q=${encodeURIComponent(f)}`, { signal: ab.signal }); if (r.ok) setGot({ ...(await r.json()), q: f }); } catch { /* typed on */ } }, 170); return () => { clearTimeout(w); ab.abort(); }; }, [f]);
  useEffect(() => { const h = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("pointerdown", h); return () => document.removeEventListener("pointerdown", h); }, []);
  const near = useMemo(() => { if (!f) return []; const w = f.split(/\s+/); const hit = keyed.filter((x) => w.every((y) => x.k.includes(y) || x.a.includes(y))).sort((a, b) => Number(b.k.startsWith(f)) - Number(a.k.startsWith(f)) || Number(b.k.includes(f)) - Number(a.k.includes(f)) || b.t.n - a.t.n).map((x) => x.t); const more = (got?.q === f ? got.topics : []).filter((x) => !hit.some((y) => y.slug === x.slug)); return [...hit, ...more].slice(0, 6); }, [f, keyed, got]);
  const quotes = got?.quotes || []; const all = `/teachings/quotes?q=${encodeURIComponent(q.trim())}`;
  const links = [...near.map((t) => `/tattva/${t.slug}`), ...quotes.map((x) => `/teachings/quotes/${x.slug}`), ...(f ? [got && got.total > quotes.length ? all : `/search?q=${encodeURIComponent(q.trim())}`] : [])];
  const go = (h: string) => { setOpen(false); router.push(h); };
  const row = (i: number) => `flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${at === i ? "bg-[#fdf3e6]" : "hover:bg-[#fdf7ee]"}`;
  return (
    <div ref={box} className="relative">
      <label className={`flex items-center gap-3 bg-white transition ${big ? "h-[52px] rounded-2xl px-5 shadow-[0_0_0_1px_rgb(133_53_0/.12),0_22px_44px_-30px_rgb(110_50_5/.6)] focus-within:shadow-[0_0_0_2px_#c2621d,0_22px_44px_-30px_rgb(110_50_5/.6)]" : "h-10 rounded-xl px-3.5 shadow-[0_0_0_1px_#e9dfd2] focus-within:shadow-[0_0_0_2px_#c2621d]"}`}>
        <Search size={big ? 18 : 15} className="shrink-0 text-[#c2621d]" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} role="combobox" aria-expanded={open && !!f} aria-controls={id} aria-autocomplete="list" aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined} aria-label={placeholder} placeholder={placeholder} autoComplete="off" spellCheck={false}
          onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setAt((v) => { const n = links.length; return n ? (v + (e.key === "ArrowDown" ? 1 : v < 0 ? 0 : -1) + n) % n : -1; }); } else if (e.key === "Enter" && f) { e.preventDefault(); go(links[Math.max(0, at)] || all); } else if (e.key === "Escape") { if (open && f) setOpen(false); else setQ(""); } }}
          className={`min-w-0 flex-1 bg-transparent text-[#1a1a1a] outline-none placeholder:text-[#8d7a69] ${big ? "text-[16px] sm:text-[15px]" : "text-[16px] sm:text-[13px]"}`} />
        {q && <button type="button" onClick={() => setQ("")} aria-label="Clear" className="-mr-1 flex size-8 items-center justify-center rounded-full text-[#8d7a69] hover:text-[#853500]"><X size={15} /></button>}
      </label>
      {open && f && (
        <div id={id} role="listbox" aria-label="Results" className={`absolute left-0 top-full z-40 mt-2 max-h-[min(440px,64dvh)] overflow-y-auto rounded-2xl bg-white p-2 text-left shadow-[0_0_0_1px_rgb(133_53_0/.1),0_30px_60px_-26px_rgb(80_36_4/.5)] ${big ? "right-0" : "w-[min(380px,calc(100vw-40px))]"}`}>
          {near.length > 0 && <p className="px-3 pb-1 pt-1.5 text-[11.5px] font-medium text-[#8d7a69]">Subjects</p>}
          {near.map((t, i) => <Link key={t.slug} id={`${id}-${i}`} role="option" aria-selected={at === i} href={`/tattva/${t.slug}`} onClick={() => setOpen(false)} className={row(i)}><span className="min-w-0 flex-1 truncate text-[14px] text-[#1a1a1a]">{t.name}{t.parent && <span className="ml-2 text-[12px] text-[#8d7a69]">in {t.parent}</span>}</span>{t.n > 0 && <span className="text-[12px] tabular-nums text-[#8d7a69]">{t.n.toLocaleString()}</span>}</Link>)}
          {quotes.length > 0 && <p className="px-3 pb-1 pt-2.5 text-[11.5px] font-medium text-[#8d7a69]">His words</p>}
          {quotes.map((x, j) => { const i = near.length + j; return <Link key={x.slug} id={`${id}-${i}`} role="option" aria-selected={at === i} href={`/teachings/quotes/${x.slug}`} onClick={() => setOpen(false)} className={`${row(i)} !items-start`}><Quote size={13} className="mt-1 shrink-0 text-[#c2621d]" /><span className="min-w-0"><span className="line-clamp-2 text-[14.5px] leading-snug text-[#2a1c12]" style={{ fontFamily: "var(--font-reading-serif)" }}>{x.text}</span><span className="text-[11.5px] text-[#8d7a69]">{x.source}</span></span></Link>; })}
          {(() => { const i = links.length - 1; const more = got && got.total > quotes.length; return <Link id={`${id}-${i}`} role="option" aria-selected={at === i} href={links[i]} onClick={() => setOpen(false)} className={`${row(i)} mt-1 text-[13px] font-medium text-[#853500]`}>{more ? `All ${got.total.toLocaleString()} quotes with these words` : near.length || quotes.length || f.length < 2 || got?.q !== f ? "Search the whole archive" : "Not found here. Search the whole archive"}<ArrowRight size={14} className="ml-auto" /></Link>; })()}
        </div>)}
    </div>);
}
