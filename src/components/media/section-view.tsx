"use client";
/* A section's own page: everything in it, in the Studio's order, with a word search and other orders. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Play, Search, Shuffle } from "lucide-react";
import { OptionList } from "@/components/ui/option-list";
import type { VSection } from "@/lib/video-home";
import { watchHref } from "@/lib/video-layouts";
import { SectionBlock, SectionBody } from "./video-home";

const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ORDERS = [["set", "In our order"], ["new", "Newest first"], ["old", "Oldest first"], ["short", "Shortest first"], ["long", "Longest first"]] as const;

export function SectionView({ s }: { s: VSection }) {
  const [f, setF] = useState(""); const [o, setO] = useState<(typeof ORDERS)[number][0]>("set"); const router = useRouter();
  const items = useMemo(() => {
    const x = f ? s.items.filter((v) => fold(v.title).includes(fold(f))) : s.items; if (o === "set") return x;
    return [...x].sort((a, b) => o === "short" ? (a.seconds || 1e9) - (b.seconds || 1e9) : o === "long" ? b.seconds - a.seconds : !a.date || !b.date ? (a.date ? -1 : b.date ? 1 : 0) : o === "new" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
  }, [f, o, s.items]);
  const holder = ["folder", "tabs", "playlists", "channels"].includes(s.layout); const q = `sec=${s.slug}`;
  const count = s.layout === "playlists" ? `${s.playlists.length} playlists` : s.layout === "channels" ? `${s.playlists.length} channels` : ["folder", "tabs"].includes(s.layout) ? "" : `${s.items.length.toLocaleString()} videos`;
  return (
    <div className={`acc-${s.color} mx-auto max-w-[1400px] px-4 pb-20 pt-7 sm:px-6 sm:pt-9`}>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0">
          {s.parent && <Link href={`/teachings/videos/s/${s.parent.slug}`} className="mb-1 block text-[13px] text-ink-3 hover:text-[var(--acc)]">{s.parent.name}</Link>}
          <h1 className="text-[25px] font-semibold leading-tight tracking-[-0.024em] text-ink sm:text-[32px]">{s.name}</h1>
          {s.intro && <p className="mt-2 max-w-2xl text-[14px] text-ink-2">{s.intro}</p>}{count && <p className="mt-1.5 text-[13.5px] text-ink-3">{count}</p>}
        </div>
        {!holder && s.items.length > 1 && <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {s.layout !== "shorts" && <><Link href={watchHref(s.items[0], q)} className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--acc)] px-5 text-[13.5px] font-semibold text-white hover:brightness-110"><Play size={14} fill="currentColor" />Play all</Link>
            <button onClick={() => router.push(watchHref(s.items[Math.floor(Math.random() * s.items.length)], q))} className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[13.5px] font-medium text-ink hover:border-[var(--acc)] hover:text-[var(--acc)]"><Shuffle size={14} />Surprise me</button></>}
          <OptionList label="Order" value={o} onChange={(v) => setO(v as typeof o)} options={ORDERS.map(([value, label]) => ({ value, label }))} className="h-10 rounded-full border border-line bg-white px-4 text-[13.5px] text-ink-2 hover:border-line-strong" />
          {s.items.length > 12 && <label className="relative min-w-0 flex-1 sm:w-60 sm:flex-none"><Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" /><input value={f} onChange={(e) => setF(e.target.value)} placeholder="Find a video here" aria-label={`Find in ${s.name}`} className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-4 text-[13.5px] outline-none focus:border-[var(--acc)]" /></label>}
        </div>}
      </header>
      {f && !items.length ? <p className="py-16 text-center text-[14px] text-ink-3">Nothing found for “{f}” in {s.name}.</p> : <>
        {!["folder", "tabs"].includes(s.layout) && <SectionBody s={{ ...s, items }} />}
        {s.children.length > 0 && <div className="space-y-12">{s.children.map((c) => <SectionBlock key={c.id} s={c} />)}</div>}
      </>}
    </div>
  );
}
