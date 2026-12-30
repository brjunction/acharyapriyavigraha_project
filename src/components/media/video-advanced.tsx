"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { OptionList } from "@/components/ui/option-list";
import type { AdvFilter, AdvResult } from "@/lib/video-advanced";
import { LENGTHS } from "@/lib/video-layouts";
import { VideoCard } from "./cards";

/* ---------- Advanced search: every filter at once, with counts ---------- */
export function AdvancedVideos({ f, r }: { f: AdvFilter; r: AdvResult }) {
  const router = useRouter(); const [open, setOpen] = useState(false); const [q, setQ] = useState(f.q || "");
  const go = (p: Partial<AdvFilter>) => { const n: Record<string, string> = {}; Object.entries({ ...f, page: undefined, ...p }).forEach(([k, v]) => { if (v) n[k] = String(v); }); router.push(`/teachings/videos/advanced${Object.keys(n).length ? `?${new URLSearchParams(n)}` : ""}`); };
  const on = Object.entries(f).filter(([k, v]) => v && !["page", "sort"].includes(k));
  const Sel = ({ k, label, opts, all = "All" }: { k: keyof AdvFilter; label: string; opts: { v: string; label: string; n?: number; depth?: number }[]; all?: string }) => (
    <div><span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">{label}</span>
      <OptionList label={label} all={all} value={(f[k] as string) || ""} onChange={(v) => go({ [k]: v || undefined })} options={opts.map((o) => ({ value: o.v, label: "\u00a0\u00a0".repeat(o.depth || 0) + o.label, note: o.n || undefined }))} className="h-9 w-full rounded-lg border border-line bg-white px-2.5 text-[13px]" /></div>);
  const panel = (
    <div className="space-y-3.5">
      <form onSubmit={(e) => { e.preventDefault(); go({ q: q.trim() || undefined }); }} className="flex items-center gap-2 rounded-lg border border-line bg-white pl-2.5 focus-within:border-saffron">
        <Search size={15} className="shrink-0 text-ink-3" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Words in the title" className="h-9 min-w-0 flex-1 bg-transparent text-[13px] outline-none" /><button className="h-9 shrink-0 rounded-r-lg bg-saffron px-3 text-[12.5px] font-semibold text-white">Go</button>
      </form>
      <Sel k="sec" label="Section" opts={r.facets.sections} all="All sections" />
      <Sel k="kind" label="Kind" opts={r.facets.kinds} all="All kinds" />
      <Sel k="lang" label="Language" opts={r.facets.langs} all="All languages" />
      <Sel k="year" label="Year" opts={r.facets.years} all="Any year" />
      <Sel k="place" label="Place" opts={r.facets.places} all="Any place" />
      <Sel k="src" label="Channel or playlist" opts={r.facets.sources.map((x) => ({ ...x, n: 0 }))} all="Any" />
      <Sel k="len" label="Length" opts={LENGTHS.map(([v, label]) => ({ v, label }))} all="Any length" />
      {on.length > 0 && <button onClick={() => router.push("/teachings/videos/advanced")} className="w-full rounded-lg border border-line py-2 text-[12.5px] font-medium text-ink-2 hover:border-ink-3">Clear all filters</button>}
    </div>);
  return (
    <div className="acc-saffron mx-auto max-w-[1400px] px-4 pb-16 pt-5 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden lg:block"><div className="sticky top-[130px] rounded-2xl bg-band/60 p-4">{panel}</div></aside>
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="mr-auto text-[14px] text-ink-2"><b className="font-semibold text-ink">{r.total.toLocaleString()}</b> videos</p>
            <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] font-medium lg:hidden"><SlidersHorizontal size={14} />Filters{on.length ? ` (${on.length})` : ""}</button>
            <OptionList label="Order" value={f.sort || "newest"} onChange={(v) => go({ sort: v === "newest" ? undefined : v })} options={[["newest", "Newest first"], ["oldest", "Oldest first"], ["longest", "Longest first"], ["shortest", "Shortest first"], ["az", "A to Z"]].map(([value, label]) => ({ value, label }))} className="h-8 rounded-full border border-line bg-white px-3 text-[12.5px]" />
          </div>
          {open && <div className="mb-5 rounded-2xl bg-band/60 p-4 lg:hidden">{panel}</div>}
          {on.length > 0 && <div className="mb-4 flex flex-wrap gap-1.5">{on.map(([k, v]) => <button key={k} onClick={() => go({ [k]: undefined })} className="flex items-center gap-1 rounded-full bg-saffron-soft px-2.5 py-1 text-[12px] text-ink">{k === "src" ? r.facets.sources.find((x) => x.v === v)?.label : k === "sec" ? r.facets.sections.find((x) => x.v === v)?.label : k === "kind" ? r.facets.kinds.find((x) => x.v === v)?.label || v : k === "len" ? LENGTHS.find(([x]) => x === v)?.[1] : String(v)}<X size={12} /></button>)}</div>}
          {!r.items.length ? <p className="py-16 text-center text-[14px] text-ink-3">No videos match. Try fewer filters.</p> : <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4">{r.items.map((v) => <VideoCard key={v.slug} v={v} />)}</div>}
          {r.pages > 1 && <div className="mt-8 flex items-center justify-center gap-2 text-[13px]">
            <button disabled={r.page <= 1} onClick={() => go({ ...f, page: String(r.page - 1) })} className="rounded-full border border-line px-4 py-2 disabled:opacity-40">Previous</button>
            <span className="px-2 text-ink-3">Page {r.page} of {r.pages}</span>
            <button disabled={r.page >= r.pages} onClick={() => go({ ...f, page: String(r.page + 1) })} className="rounded-full border border-line px-4 py-2 disabled:opacity-40">Next</button>
          </div>}
        </div>
      </div>
    </div>
  );
}
