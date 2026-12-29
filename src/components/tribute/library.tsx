"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { ROOMS, bare, fold, isPerson, type Entry, type RoomKey } from "@/lib/content/tribute-shared";
import { FilmCard, Quote, Written, isFilm } from "./cards";
import { Garland } from "./garland";

type Chip = [key: string, label: string, test: (e: Entry) => boolean];
/** The few choices that make sense in each room; one without anything in it is not shown. */
const CHIPS: Record<RoomKey, Chip[]> = {
  "vyasa-puja": [["", "Letters & writings", (e) => !isFilm(e)], ["poems", "Poems", (e) => e.kind === "poem"], ["articles", "Articles & books", (e) => e.kind === "article" || e.kind === "book"], ["films", "Films of the festivals", isFilm], ["all", "Everything", () => true]],
  glorifications: [["disappearance", "Disappearance day", (e) => e.occasion === "disappearance"], ["sannyasa", "50 years of sannyāsa", (e) => e.occasion === "sannyasa"], ["other", "Other occasions", (e) => e.occasion === "other" && e.kind !== "poem"], ["writings", "Letters & articles", (e) => e.kind === "offering" || e.kind === "article" || e.kind === "book"], ["poems", "Poems", (e) => e.kind === "poem"]],
  pastimes: [["written", "In writing", (e) => e.kind === "account"], ["english", "Films in English", (e) => isFilm(e) && e.lang === "English"], ["hindi", "Films in Hindi", (e) => isFilm(e) && e.lang === "Hindi"], ["films", "Other films", (e) => isFilm(e) && e.lang !== "English" && e.lang !== "Hindi"]],
  memories: [["words", "In their words", (e) => !!e.text], ["films", "Films", (e) => !e.text]],
};
const text = (e: Entry) => fold([e.title, e.by, e.role, e.year, e.when, e.place, e.text, e.lang, e.src, e.group].filter(Boolean).join(" "));

export function SearchBox({ value, onChange, label, big }: { value: string; onChange: (v: string) => void; label: string; big?: boolean }) {
  return (
    <span className="relative block">
      <Search size={big ? 17 : 15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
      <input value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} placeholder={label} className={`w-full rounded-full border border-[#e0d0b2] bg-white pr-10 outline-none transition placeholder:text-ink-3 focus:border-[#853500] ${big ? "h-12 pl-11 text-[15px]" : "h-10 pl-10 text-[14px]"}`} />
      {value && <button onClick={() => onChange("")} aria-label="Clear" className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-3 hover:bg-band hover:text-ink"><X size={15} /></button>}
    </span>
  );
}

/** Everything in one room: search, by whom, what kind; put under its years where years matter. */
export function Library({ room, entries }: { room: RoomKey; entries: Entry[] }) {
  const byYear = room === "vyasa-puja" || room === "glorifications";
  const [q, setQ] = useState(""), [kind, setKind] = useState(""), [by, setBy] = useState(""), [year, setYear] = useState<number | null>(null), [early, setEarly] = useState(false), [open, setOpen] = useState<Record<string, number>>({}), [ready, setReady] = useState(false);
  useEffect(() => { const p = new URLSearchParams(location.search); setQ(p.get("q") || ""); setKind(p.get("kind") || ""); setBy(p.get("by") || ""); setYear(Number(p.get("year")) || null); setReady(true); }, []);
  useEffect(() => { if (!ready) return; const p = new URLSearchParams(Object.entries({ q, kind, by, year: year ? String(year) : "" }).filter(([, v]) => v)); history.replaceState(history.state, "", `${location.pathname}${p.size ? `?${p}` : ""}${location.hash}`); }, [q, kind, by, year, ready]);
  const chips = CHIPS[room].filter(([, , t]) => entries.some(t));
  const people = useMemo(() => [...new Set(entries.map((e) => e.by).filter(isPerson))].sort((a, b) => bare(a).localeCompare(bare(b))), [entries]);
  const years = useMemo(() => { const m = new Map<number, number>(); for (const e of entries) if (e.year) m.set(e.year, (m.get(e.year) || 0) + 1); return [...m].map(([y, n]) => ({ year: y, n })); }, [entries]);
  const test = chips.find(([k]) => k === kind)?.[2], needle = fold(q.trim());
  const shown = useMemo(() => entries.filter((e) => (!test || test(e)) && (!by || e.by === by) && (!year || e.year === year) && (!needle || needle.split(/\s+/).every((w) => text(e).includes(w)))), [entries, test, by, year, needle]);
  const groups: [string, string, Entry[]][] = byYear
    ? [...new Set(shown.map((e) => e.year))].sort((a, b) => (b || 0) - (a || 0)).map((y) => [String(y || "none"), y ? String(y) : "Year not known", shown.filter((e) => e.year === y)])
    : chips.map(([k, l, t]) => [k, l, shown.filter(t)] as [string, string, Entry[]]).filter(([, , xs]) => xs.length);
  const clear = () => { setQ(""); setKind(""); setBy(""); setYear(null); };
  const any = q || kind || by || year;
  const cut = byYear && !early && !any && groups.length > 6;
  const narrow = !!(needle || by || (byYear && year) || (!byYear && kind)); // a chosen part is opened wide at once
  return (
    <div>
      {room === "vyasa-puja" && <div className="mb-9"><Garland years={years} value={year} onPick={(y) => { setYear(y); if (y) setKind("all"); else setKind(""); }} /></div>}
      <div className="sticky top-[52px] z-20 -mx-4 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:top-[58px] sm:mx-0 sm:px-0">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-5">
          <div className="-mx-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
            {[...(chips[0]?.[0] === "" ? [] : [["", "All"] as const]), ...chips.map(([k, l]) => [k, l] as const)].map(([k, l]) => <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition ${kind === k ? "bg-[#853500] text-white" : "text-ink-2 hover:bg-[#fbf3e6] hover:text-ink"}`}>{l}</button>)}
          </div>
          <div className="flex shrink-0 gap-2">
            {people.length > 4 && <span className="relative min-w-0 flex-1 lg:flex-none"><select value={by} onChange={(e) => { setBy(e.target.value); if (room === "vyasa-puja") setKind("all"); }} aria-label="Choose a devotee" className="h-10 w-full appearance-none truncate rounded-full border border-[#e0d0b2] bg-white pl-4 pr-9 text-[13.5px] text-ink outline-none focus:border-[#853500] lg:w-[160px]"><option value="">All devotees</option>{people.map((p) => <option key={p}>{p}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-3" /></span>}
            <span className="min-w-0 flex-1 lg:w-[190px] lg:flex-none"><SearchBox value={q} onChange={(v) => { setQ(v); if (room === "vyasa-puja" && v) setKind("all"); }} label="Search" /></span>
          </div>
        </div>
      </div>
      {any && <p className="mt-5 flex flex-wrap items-center gap-x-3 text-[13px] text-ink-3" aria-live="polite">{shown.length ? `${shown.length} ${shown.length === 1 ? "entry" : "entries"}${year ? ` from ${year}` : ""}${by ? `, ${by}` : ""}` : "Nothing was found."}<button onClick={clear} className="font-medium text-saffron hover:underline">Clear</button></p>}
      <div className={byYear ? "" : "space-y-14 pt-10"}>
        {(cut ? groups.slice(0, 5) : groups).map(([k, label, xs]) => {
          const quotes = room === "memories" ? xs.filter((e) => e.text) : [], films = xs.filter((e) => isFilm(e) && !quotes.includes(e)), words = xs.filter((e) => !isFilm(e) && !quotes.includes(e));
          const w = open[k] || 0, fMax = narrow ? 24 + w * 24 : byYear ? (w ? w * 24 : 3) : 9 + w * 24, wMax = narrow || w || room === "vyasa-puja" || room === "pastimes" ? 999 : 8;
          const rest = Math.max(0, films.length - fMax) + Math.max(0, words.length - wMax);
          return (
            <section key={k} className={byYear ? "gap-8 border-b border-line py-9 last:border-0 lg:grid lg:grid-cols-[132px_minmax(0,1fr)]" : ""}>
              <h2 className={byYear ? `mb-5 leading-none text-ink lg:sticky lg:top-[150px] lg:mb-0 lg:self-start ${k === "none" ? "text-[17px] leading-snug" : "text-[26px] tabular-nums"}` : "mb-5 text-[20px] text-ink"}>{label}</h2>
              <div className="min-w-0 space-y-7">
                {quotes.length > 0 && <div className="grid gap-4 md:grid-cols-2">{quotes.map((e) => <Quote key={e.id} e={e} />)}</div>}
                {words.length > 0 && (room === "pastimes" ? <Accounts xs={words} /> : <div className="grid gap-x-10 border-t border-line sm:grid-cols-2">{words.slice(0, wMax).map((e) => <Written key={e.id} e={e} />)}</div>)}
                {films.length > 0 && <div className="grid gap-x-5 gap-y-5 sm:gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{films.slice(0, fMax).map((e) => <FilmCard key={e.id} e={e} />)}</div>}
                {rest > 0 && <button onClick={() => setOpen((o) => ({ ...o, [k]: w + 1 }))} className="inline-flex h-10 items-center gap-2 rounded-full border border-[#e0d0b2] px-5 text-[13.5px] font-medium text-ink transition hover:border-[#853500] hover:text-saffron">{byYear && k !== "none" ? `Show all from ${label}` : "Show more"}<ChevronDown size={15} /></button>}
              </div>
            </section>);
        })}
        {cut && <button onClick={() => setEarly(true)} className="mt-9 inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00] lg:ml-[164px]">Show earlier years<ChevronDown size={16} /></button>}
      </div>
    </div>
  );
}

/** Written accounts under their own small headings: with Śrīla Prabhupāda, his life, his last days. */
function Accounts({ xs }: { xs: Entry[] }) {
  return <div className="gap-x-12 md:columns-2">{[...new Set(xs.map((e) => e.group))].map((g) => <div key={g} className="mb-9 break-inside-avoid"><h3 className="border-b border-line pb-2.5 text-[14px] font-semibold text-ink">{g}</h3>{xs.filter((e) => e.group === g).map((e) => <Written key={e.id} e={e} />)}</div>)}</div>;
}

/** The front page: one search over all four rooms. While nothing is typed, the page itself is shown. */
export function SearchAll({ entries, children }: { entries: Entry[]; children: React.ReactNode }) {
  const [q, setQ] = useState(""); const needle = fold(q.trim());
  const found = useMemo(() => needle.length < 2 ? [] : entries.filter((e) => needle.split(/\s+/).every((w) => text(e).includes(w))), [entries, needle]);
  return (
    <>
      <div className="mt-6 max-w-[520px]"><SearchBox big value={q} onChange={setQ} label="Search a devotee, a year or a pastime" /></div>
      {needle.length < 2 ? children : (
        <div className="mt-8 space-y-12 pb-6" aria-live="polite">
          {!found.length && <p className="text-[14px] text-ink-2">Nothing was found for “{q}”.</p>}
          {ROOMS.map((r) => { const xs = found.filter((e) => e.room === r.key); if (!xs.length) return null; const films = xs.filter(isFilm), words = xs.filter((e) => !isFilm(e)); return (
            <section key={r.key}>
              <div className="mb-3 flex items-baseline justify-between gap-4"><h2 className="text-[20px] text-ink">{r.title}</h2><a href={`${r.href}?q=${encodeURIComponent(q.trim())}`} className="text-[13px] font-medium text-saffron hover:underline">{xs.length > 9 ? `See all ${xs.length}` : "Open there"}</a></div>
              {words.length > 0 && <div className="mb-6 grid gap-x-10 sm:grid-cols-2">{words.slice(0, 6).map((e) => <Written key={e.id} e={e} />)}</div>}
              {films.length > 0 && <div className="grid gap-x-5 gap-y-5 sm:gap-y-7 sm:grid-cols-2 lg:grid-cols-3">{films.slice(0, 6).map((e) => <FilmCard key={e.id} e={e} />)}</div>}
            </section>); })}
        </div>)}
    </>
  );
}
