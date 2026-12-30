"use client";
import { useRouter } from "next/navigation";
import { OptionList } from "@/components/ui/option-list";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search, X } from "lucide-react";

export type Option = { value: string; label: string; n?: number };
/** Narrow a list of quotations by words, subject, source and order. The address keeps the choice, so it can be shared. */
export function QuoteFilters({ base, keep = {}, q = "", picks, placeholder }: { base: string; keep?: Record<string, string>; q?: string; picks: { name: string; label: string; value: string; options: Option[] }[]; placeholder: string }) {
  const router = useRouter(); const [v, setV] = useState(q); const [busy, start] = useTransition(); const first = useRef(true);
  const go = (p: Record<string, string>) => { const u = new URLSearchParams(); Object.entries({ ...keep, q: v.trim(), ...Object.fromEntries(picks.map((x) => [x.name, x.value])), ...p }).forEach(([k, x]) => x && u.set(k, x)); const s = u.toString(); start(() => router.replace(`${base}${s ? `?${s}` : ""}`, { scroll: false })); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (first.current) { first.current = false; return; } if (v.trim() === q) return; const t = setTimeout(() => go({ q: v.trim() }), 350); return () => clearTimeout(t); }, [v]);
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); go({}); }} className="flex flex-wrap items-center gap-2">
      <label className="flex h-11 min-w-0 flex-[1_1_260px] items-center gap-2.5 rounded-full bg-white px-4 shadow-[0_0_0_1px_#e6dacb] transition focus-within:shadow-[0_0_0_2px_#c2621d] sm:h-10">
        <Search size={15} className={`shrink-0 text-[#c2621d] ${busy ? "animate-pulse" : ""}`} />
        <input name="q" value={v} onChange={(e) => setV(e.target.value)} aria-label={placeholder} placeholder={placeholder} autoComplete="off" className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#8d7a69] sm:text-[13.5px]" />
        {v && <button type="button" aria-label="Clear" onClick={() => setV("")} className="-mr-1.5 flex size-8 items-center justify-center text-[#8d7a69] hover:text-[#853500]"><X size={14} /></button>}
      </label>
      {picks.filter((x) => x.options.length > 1).map((x) => (
        <OptionList key={x.name} label={x.label} value={x.value} onChange={(v) => go({ [x.name]: v })} all={x.options[0].value === "" && x.name !== "sort" ? x.options[0].label : undefined} options={(x.options[0].value === "" && x.name !== "sort" ? x.options.slice(1) : x.options).map((o) => ({ value: o.value, label: o.label, note: o.n || undefined }))}
          className={`h-11 min-w-0 flex-[1_1_130px] rounded-full bg-white px-4 text-[13px] shadow-[0_0_0_1px_#e6dacb] transition hover:shadow-[0_0_0_1px_#c9a77f] sm:h-10 sm:max-w-[230px] sm:flex-none ${x.value ? "font-medium text-[#853500]" : "text-[#5f5148]"}`} />))}
    </form>);
}
