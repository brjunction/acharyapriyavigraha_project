"use client";
/* Search everything (Ctrl K): the pages of the Studio, the things one can add, and every item in every section. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Headphones, Music, Clapperboard, FileText, Quote, NotebookPen, History, Archive, BookOpen, CornerDownLeft, Loader2 } from "lucide-react";
import { ADMIN_GROUPS, ADD } from "@/lib/admin-nav";
import { cn } from "./ui";

const ICON: Record<string, any> = { audio: Headphones, song: Music, video: Clapperboard, article: FileText, quote: Quote, diary: NotebookPen, event: History, archive: Archive, book: BookOpen };
const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
type Item = { key: string; title: string; sub: string; icon: any; href: string; group: string; hidden?: boolean };

export function Finder({ onClose, settings }: { onClose: () => void; settings: boolean }) {
  const router = useRouter(); const [q, setQ] = useState(""); const [hits, setHits] = useState<any[]>([]); const [busy, setBusy] = useState(false); const [at, setAt] = useState(0); const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); setBusy(false); return; }
    setBusy(true); const c = new AbortController();
    const t = setTimeout(() => fetch(`/api/admin/find?q=${encodeURIComponent(q)}`, { signal: c.signal }).then((r) => (r.ok ? r.json() : [])).then((r) => { setHits(r); setBusy(false); }).catch((e) => { if (e.name !== "AbortError") setBusy(false); }), 180);
    return () => { clearTimeout(t); c.abort(); };
  }, [q]);
  const items = useMemo<Item[]>(() => {
    const w = fold(q).split(/\s+/).filter(Boolean); const ok = (s: string) => w.every((x) => fold(s).includes(x));
    const pages = ADMIN_GROUPS.filter((g) => settings || g.key !== "settings").flatMap((g) => g.links.map((l) => ({ l, g }))).filter(({ l, g }) => ok(`${l.label} ${l.desc} ${l.more || ""} ${g.label}`)).slice(0, w.length ? 5 : 6).map(({ l, g }) => ({ key: l.href, title: l.label, sub: g.label, icon: l.icon, href: l.href, group: "Go to" }));
    const add = ADD.filter((a) => ok(`add new ${a.label} ${a.hint}`)).slice(0, w.length ? 4 : 8).map((a) => ({ key: "add" + a.href, title: `Add: ${a.label}`, sub: a.hint, icon: Plus, href: a.href, group: "Add" }));
    const found = hits.map((h) => ({ key: h.icon + h.id, title: h.title, sub: [h.kind, h.sub].filter(Boolean).join(" · "), icon: ICON[h.icon] || FileText, href: h.href, group: "On the website", hidden: !h.live }));
    return w.length ? [...pages, ...found, ...add] : [...add, ...pages];
  }, [q, hits, settings]);
  useEffect(() => setAt(0), [q]);
  useEffect(() => { list.current?.querySelector('[data-on="1"]')?.scrollIntoView({ block: "nearest" }); }, [at]);
  const go = (i?: Item) => { if (!i) return; onClose(); if (location.pathname === i.href.split("?")[0]) location.assign(i.href); else router.push(i.href); };
  let last = "";
  return (
    <div className="fixed inset-0 z-[120] bg-zinc-950/30 p-3 pt-[max(12px,9vh)] backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-label="Search the Studio" className="mx-auto flex max-h-[74vh] max-w-[620px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_32px_80px_-20px_rgba(40,20,5,.45)]">
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4"><Search className="size-[18px] shrink-0 text-zinc-400" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search lectures, videos, articles, photos, settings…" aria-label="Search the Studio" className="h-14 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-zinc-400"
            onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } else if (e.key === "ArrowDown") { e.preventDefault(); setAt((a) => Math.min(items.length - 1, a + 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setAt((a) => Math.max(0, a - 1)); } else if (e.key === "Enter") { e.preventDefault(); go(items[at]); } }} />
          {busy ? <Loader2 className="size-4 animate-spin text-zinc-400" /> : <button onClick={onClose} className="rounded-md border border-zinc-200 px-1.5 py-0.5 text-[11px] text-zinc-500 hover:bg-zinc-50">Esc</button>}</div>
        <div ref={list} className="min-h-0 flex-1 overflow-y-auto p-2">
          {items.map((i, n) => { const head = i.group !== last; last = i.group; return <div key={i.key}>{head && <p className="px-3 pb-1 pt-2.5 text-[11.5px] font-medium text-zinc-500">{i.group}</p>}
            <button data-on={n === at ? 1 : 0} onMouseMove={() => at !== n && setAt(n)} onClick={() => go(i)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left", n === at && "bg-[#faf1ea]")}><i.icon className={cn("size-[17px] shrink-0", n === at ? "text-[#853500]" : "text-zinc-400")} strokeWidth={1.75} /><span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium text-zinc-900">{i.title}</span><span className="block truncate text-[12px] text-zinc-500">{i.sub}</span></span>{i.hidden && <span className="text-[11.5px] text-zinc-400">Hidden</span>}{n === at && <CornerDownLeft className="size-3.5 text-[#853500]/60" />}</button></div>; })}
          {!items.length && !busy && <p className="px-3 py-10 text-center text-[13px] text-zinc-500">Nothing found for “{q}”. Try fewer or shorter words; the dots and lines on letters are not needed.</p>}
        </div>
      </div>
    </div>
  );
}
