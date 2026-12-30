"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Archive, Bot, ChevronDown, ChevronLeft, ChevronRight, Check, Download, ExternalLink, Eye, EyeOff, FileSpreadsheet, FileText, FileUp, Headphones, Layers, Link2, ListFilter, MapPin, Merge, MoreHorizontal, Music, Pause, Pencil, Play, Plus, Search, Tag, Trash2, Upload, X } from "lucide-react";
import { AUDIO_KINDS, AUDIO_LANGS, SCRIPTURES, CC_LILA, verseRef, parseRef, durText, parseDur, isSong, fold } from "@/lib/content/text";
import { fileTitle, placeCode } from "@/lib/content/audio-names-core";
import { AiAssist } from "../ai-assist";
import { fileToBlocks } from "../docx";
import { BatchTranscripts } from "./batch";
import { LinksImport } from "./links";
import { Combo, soundLength, uploadSound } from "./parts";
import { playUrl } from "@/lib/archive-url";
import { FileBox, Btn, Badge, Card, Field, Input, Select, Textarea, PageHeader, Sheet, Tabs, Empty, Switch, MenuButton, SearchBox, Loading, useLink, Modal, api, toast, cn, ask, askText } from "../ui";
import { Select as Choice } from "../select";

const NotionEditor = dynamic(() => import("../notion/editor"), { ssr: false });
type Row = { id: string; slug: string; kind: string; type?: string | null; title: string; date: string | null; date_note: string | null; place: string | null; country: string | null; scripture: string | null; canto: number | null; chapter: number | null; verse: string | null; series: string | null; topics: string[]; duration_sec: number | null; audio_url: string | null; transcript_status: string; status: string };
type List = { rows: Row[]; total: number; years: { year: number; n: number }[]; places: { name: string; n: number }[]; series: { name: string; n: number }[]; totals: { all: number; no_audio: number; no_text: number; no_date: number } };
type V = { id: string; kind: string; name: string; used: number; extra: any };
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");

export function AudioPanel({ songs = false }: { songs?: boolean }) {
  const [tab, setTab] = useState<"list" | "series" | "names">("list"); const [edit, setEdit] = useState<string | null>(null); const [many, setMany] = useState<null | "links" | "excel" | "text">(null); const [into, setInto] = useState(""); const [seed, setSeed] = useState<Record<string, string>>({}); const [n, setN] = useState(0);
  const again = useCallback(() => setN((x) => x + 1), []);
  useLink((_, u) => { if (u.get("edit")) setEdit(u.get("edit")); else if (u.get("new") === "links") setMany("links"); else if (u.get("new")) setEdit("new"); const s: Record<string, string> = {}; for (const k of ["need", "status", "series"]) if (u.get(k)) s[k] = u.get(k)!; if (Object.keys(s).length) { setSeed(s); setN((x) => x + 1); } });
  const close = () => { setEdit(null); };
  const refresh = async () => { toast("Asking Archive.org…"); try { const r = await api<{ refreshed: number }>("/api/admin/audios/archive", "POST", { refresh: true }); toast(`${r.refreshed} Archive.org links are fresh again.`); } catch (e: any) { toast(e.message, true); } };
  return (
    <div>
      <PageHeader icon={songs ? Music : Headphones} title={songs ? "Kīrtanas & bhajanas" : "Audio lectures"} description={songs ? "Songs he sang and led, with their words, writer and singer." : "Every recorded lecture, with its details and transcription."}>
        <a href={songs ? "/teachings/kirtans" : "/teachings/audio"} target="_blank"><Btn><ExternalLink />View on website</Btn></a>
        <MenuButton size="icon" label={<MoreHorizontal />} items={[...(songs ? [] : [{ label: "Automatic transcriptions, many at once", hint: "Bring in TwinMind files and let the assistant tidy them", icon: Bot, on: () => setMany("text") }]), { label: "Excel template", hint: "A sheet to fill in, one line for each recording", icon: Download, on: () => { location.href = `/api/admin/audios/sheet${songs ? "?songs=1" : ""}`; } }, { label: "Refresh the Archive.org links", hint: "Happens by itself every night", icon: Archive, on: refresh }]} />
        <MenuButton kind="primary" label={<><Plus />{songs ? "Add a kīrtana" : "Add a lecture"}<ChevronDown /></>} items={[{ label: songs ? "One kīrtana or bhajana" : "One lecture", hint: "From an MP3 link, or an MP3 on this device", icon: Plus, on: () => setEdit("new") }, { label: "Many, from links or a folder", hint: "ISKCON Desire Tree, Archive.org or any MP3 links", icon: Link2, on: () => { setInto(""); setMany("links"); } }, { label: "Many, from Excel", hint: "With all details in columns", icon: FileSpreadsheet, on: () => setMany("excel") }]} />
      </PageHeader>
      <div className="mb-5"><Tabs value={tab} onChange={(v) => setTab(v as any)} items={[["list", songs ? "All songs" : "All lectures"], ["series", "Series & cassettes"], ["names", "Places, languages, topics"]]} /></div>
      {tab === "list" ? <Recordings key={`r${JSON.stringify(seed)}`} songs={songs} seed={seed} again={n} onEdit={setEdit} onLinks={() => { setInto(""); setMany("links"); }} /> : tab === "series" ? <SeriesList songs={songs} again={n} onOpen={(name) => { setSeed({ series: name }); setTab("list"); }} onAdd={(name) => { setInto(name); setMany("links"); }} /> : <Names songs={songs} />}
      {edit && <Editor key={edit} id={edit} songs={songs} onClose={close} onSaved={again} />}
      {many === "links" && <LinksImport songs={songs} series={into} onClose={() => setMany(null)} onDone={again} />}
      {many === "excel" && <Importer songs={songs} onClose={() => setMany(null)} onDone={() => { setMany(null); again(); }} />}
      {many === "text" && <BatchTranscripts onClose={() => { setMany(null); again(); }} />}
    </div>
  );
}

function Names({ songs }: { songs: boolean }) {
  const all: [string, string][] = [["place", "Places"], ["language", "Languages"], ["topic", "Topics"], [songs ? "stype" : "atype", "Types"]]; const [k, setK] = useState("place");
  return <div><div className="mb-4 flex flex-wrap gap-1.5">{all.map(([v, l]) => <button key={v} onClick={() => setK(v)} aria-pressed={k === v} className={cn("h-8 rounded-full border px-3.5 text-[12.5px] font-medium", k === v ? "border-[#853500] bg-[#faf1ea] text-[#6d2b00]" : "border-zinc-200 text-zinc-600 hover:border-zinc-300")}>{l}</button>)}</div><Vocab key={k} kind={k} /></div>;
}

/** Series and cassettes: one line each, with one switch for everything inside. */
function SeriesList({ songs, again, onOpen, onAdd }: { songs: boolean; again: number; onOpen: (name: string) => void; onAdd: (name: string) => void }) {
  type S = { name: string; n: number; live: number; no_audio: number; secs: number; y1: number | null; y2: number | null };
  const [d, setD] = useState<{ rows: S[]; none: number } | null>(null); const [q, setQ] = useState(""); const [busy, setBusy] = useState(""); const kind = songs ? "songs" : "lectures";
  const load = useCallback(() => api(`/api/admin/audios/series?kind=${kind}`).then(setD).catch((e) => toast(e.message, true)), [kind]); useEffect(() => { load(); }, [load, again]);
  const act = async (s: S, op: string, to?: string) => { setBusy(s.name); try { const r = await api<{ n: number }>("/api/admin/audios/series", "POST", { name: s.name, op, to, kind }); toast(op === "live" ? `All ${r.n} are on the website.` : op === "hide" ? `All ${r.n} are hidden.` : op === "rename" ? "Renamed everywhere." : "The series is taken apart. Its recordings are all still here."); await load(); } catch (e: any) { toast(e.message, true); } setBusy(""); };
  const word = songs ? "song" : "lecture"; const shown = (d?.rows || []).filter((s) => fold(s.name).includes(fold(q)));
  const make = async () => { const n = await askText("Name of the new series or cassette", "", "Next"); if (n?.trim()) onAdd(n.trim()); };
  return <div>
    <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={q} onChange={setQ} placeholder="Search the series" className="min-w-[200px] flex-1" /><Btn onClick={make}><Plus />New series from links</Btn></div>
    {d && !d.rows.length ? <Empty icon={Layers} title="No series yet" text={`To make one, tick some ${word}s in the list and choose “Put in a series”, or bring in a whole folder of links as a new series.`}><Btn kind="primary" onClick={make}><Plus />New series from links</Btn></Empty> :
      <Card>{!d ? <Loading rows={4} /> : <div className="divide-y divide-zinc-100">{shown.map((s) => { const all = s.live === s.n; return <div key={s.name} className="flex items-center gap-3 px-4 py-3">
        <button onClick={() => onOpen(s.name)} className="min-w-0 flex-1 text-left"><span className="block truncate text-[13.5px] font-medium hover:text-[#853500]">{s.name}</span><span className="block truncate text-[12px] text-zinc-500">{[`${s.n} ${s.n === 1 ? word : word + "s"}`, s.y1 && (s.y1 === s.y2 ? s.y1 : `${s.y1} to ${s.y2}`), s.secs > 3600 && `${Math.round(s.secs / 3600)} hours`, s.no_audio && `${s.no_audio} without MP3`].filter(Boolean).join(", ")}</span></button>
        <span className="text-[12px] text-zinc-500 max-sm:hidden">{all ? "All live" : s.live ? `${s.live} of ${s.n} live` : "Hidden"}</span><Switch on={s.live > 0} busy={busy === s.name} label={s.live > 0 ? `Hide all of ${s.name}` : `Make all of ${s.name} live`} onChange={async (v) => { if (!v && !(await ask(`Hide all ${s.n} recordings of “${s.name}”? They stay here and can be shown again.`, "Hide them"))) return; act(s, v ? "live" : "hide"); }} />
        <MenuButton size="icon" label={<MoreHorizontal />} items={[{ label: `See its ${word}s`, icon: ListFilter, on: () => onOpen(s.name) }, { label: "Add more from links", icon: Link2, on: () => onAdd(s.name) }, ...(s.live && !all ? [{ label: `Make all ${s.n} live`, icon: Eye, on: () => act(s, "live") }] : []), { label: "Rename, or join with another", hint: "Use another series’ name to join the two", icon: Pencil, on: async () => { const to = await askText("New name of the series", s.name); if (to?.trim() && to.trim() !== s.name) act(s, "rename", to.trim()); } }, { label: "Take the series apart", hint: "The recordings stay, without a series", icon: X, on: async () => { if (await ask(`Take “${s.name}” apart? Its ${s.n} recordings stay on the website.`, "Take apart")) act(s, "undo"); } }]} /></div>; })}{!shown.length && <p className="p-8 text-center text-[13px] text-zinc-500">Nothing matches.</p>}</div>}</Card>}
    {d && d.rows.length > 0 && d.none > 0 && <button onClick={() => onOpen("-")} className="mt-3 text-[12.5px] text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline">{d.none.toLocaleString("en")} {d.none === 1 ? word : word + "s"} in no series</button>}
  </div>;
}

function Recordings({ songs, seed, again, onEdit, onLinks }: { songs: boolean; seed: Record<string, string>; again: number; onEdit: (id: string) => void; onLinks: () => void }) {
  const [f, setF] = useState<Record<string, string>>({ sort: "new", ...seed }); const [page, setPage] = useState(1); const [data, setData] = useState<List | null>(null); const [wait, setWait] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set()); const last = useRef<number | null>(null); const [q, setQ] = useState(""); const qt = useRef<any>(null); const seen = useRef(0); const [more, setMore] = useState(false);
  const query = useCallback(() => new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), kind: songs ? "songs" : "lectures" }), [f, songs]);
  const load = useCallback(() => { const me = ++seen.current; const u = query(); u.set("page", String(page)); setWait(true); return api<List>(`/api/admin/audios?${u}`).then((r) => { if (me === seen.current) setData(r); }).catch((e) => toast(e.message, true)).finally(() => me === seen.current && setWait(false)); }, [query, page]);
  useEffect(() => { load(); }, [load, again]);
  const setFilter = (k: string, v: string) => { setPage(1); setSel(new Set()); last.current = null; setF((p) => ({ ...p, [k]: v })); };
  const send = async (body: any) => { const ids = [...sel]; for (let i = 0; i < ids.length; i += 500) await api("/api/admin/audios/bulk", "POST", { ids: ids.slice(i, i + 500), ...body }); };
  const bulk = async (body: any, msg: string) => { try { await send(body); toast(msg); setSel(new Set()); await load(); } catch (e: any) { toast(e.message, true); } };
  const chooseAll = async () => { try { const u = query(); u.set("ids", "1"); setSel(new Set((await api<{ ids: string[] }>(`/api/admin/audios?${u}`)).ids)); } catch (e: any) { toast(e.message, true); } };
  const flip = async (r: Row, on: boolean) => { const put = (s: string) => setData((d) => d && { ...d, rows: d.rows.map((x) => (x.id === r.id ? { ...x, status: s } : x)) }); put(on ? "published" : "draft"); try { await api("/api/admin/audios/bulk", "POST", { ids: [r.id], set: { status: on ? "published" : "draft" } }); } catch (e: any) { put(r.status); toast(e.message, true); } };
  const tick = (i: number, shift: boolean) => { const rows = data!.rows; const on = !sel.has(rows[i].id); const [a, b] = shift && last.current !== null ? [Math.min(last.current, i), Math.max(last.current, i)] : [i, i]; setSel((s) => { const n = new Set(s); for (let k = a; k <= b; k++) if (on) n.add(rows[k].id); else n.delete(rows[k].id); return n; }); last.current = i; };
  // one player for the whole list
  const au = useRef<HTMLAudioElement | null>(null); const [now, setNow] = useState<{ id: string; title: string; at: number; len: number; on: boolean } | null>(null);
  useEffect(() => () => { au.current?.pause(); au.current = null; }, []);
  const play = (r: Row) => {
    if (!au.current) { const a = (au.current = new Audio()); a.ontimeupdate = () => setNow((n) => n && { ...n, at: a.currentTime, len: isFinite(a.duration) ? a.duration : n.len }); a.onpause = () => setNow((n) => n && { ...n, on: false }); a.onplay = () => setNow((n) => n && { ...n, on: true }); }
    const a = au.current; if (now?.id === r.id) { if (a.paused) a.play().catch(() => {}); else a.pause(); return; }
    a.src = playUrl(r.audio_url, (r as any).audio_direct) || ""; setNow({ id: r.id, title: r.title, at: 0, len: r.duration_sec || 0, on: true }); a.play().catch((e) => { if (e.name !== "AbortError") { setNow(null); toast("This link does not play. Open the recording and check its MP3 link.", true); } });
  };
  const rows = data?.rows || []; const on = rows.filter((r) => sel.has(r.id)).length; const pages = data ? Math.max(1, Math.ceil(data.total / 50)) : 1; const filtered = Object.entries(f).some(([k, v]) => v && k !== "sort"); const word = songs ? ["song", "songs"] : ["lecture", "lectures"];
  const nn = [f.year, f.place, f.scripture, f.series, f.status].filter(Boolean).length; const tot = data?.totals as any;
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-1.5">{([["", "All", tot?.all], ["audio", "No MP3", tot?.no_audio], ["transcript", "Needs transcription", tot?.no_text], ["date", "No date", tot?.no_date]] as [string, string, number | undefined][]).filter(([k, , n]) => !(songs && k === "transcript") && (!k || n || f.need === k)).map(([k, l, n]) => <button key={k} onClick={() => setFilter("need", k)} aria-pressed={(f.need || "") === k} className={cn("h-8 rounded-full border px-3.5 text-[12.5px] font-medium", (f.need || "") === k ? "border-[#853500] bg-[#faf1ea] text-[#6d2b00]" : "border-zinc-200 text-zinc-600 hover:border-zinc-300")}>{l}{n !== undefined && <span className="ml-1.5 font-normal opacity-70">{Number(n).toLocaleString("en")}</span>}</button>)}
        {!!tot?.hidden && <button onClick={() => setFilter("status", f.status === "draft" ? "" : "draft")} aria-pressed={f.status === "draft"} className={cn("h-8 rounded-full border px-3.5 text-[12.5px] font-medium", f.status === "draft" ? "border-[#853500] bg-[#faf1ea] text-[#6d2b00]" : "border-zinc-200 text-zinc-600 hover:border-zinc-300")}>Hidden<span className="ml-1.5 font-normal opacity-70">{tot.hidden}</span></button>}</div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(v) => { setQ(v); clearTimeout(qt.current); qt.current = setTimeout(() => setFilter("q", v), 250); }} placeholder={songs ? "Search song, singer, place…" : "Search title, place, verse, topic…"} className="min-w-[200px] flex-1" />
        <Btn className="sm:hidden" onClick={() => setMore(!more)}><ListFilter />Filters{nn ? ` ${nn}` : ""}</Btn>
        <div className={cn("flex-wrap items-center gap-2 max-sm:w-full sm:flex", more ? "flex" : "hidden")}>
          <Mini value={f.series || ""} onChange={(v) => setFilter("series", v)} all="Any series" opts={[...(data?.series || []).map((p) => [p.name, `${p.name} (${p.n})`] as [string, string]), ["-", "In no series"]]} />
          <Mini value={f.year || ""} onChange={(v) => setFilter("year", v)} all="Any year" opts={(data?.years || []).map((y) => [String(y.year), `${y.year} (${y.n})`])} />
          <Mini value={f.place || ""} onChange={(v) => setFilter("place", v)} all="Any place" opts={(data?.places || []).map((p) => [p.name, `${p.name} (${p.n})`])} />
          {!songs && <Mini value={f.scripture || ""} onChange={(v) => setFilter("scripture", v)} all="Any scripture" opts={Object.entries(SCRIPTURES)} />}
          <Mini value={f.sort} onChange={(v) => setFilter("sort", v)} opts={[["new", "Newest first"], ["old", "Oldest first"], ["title", "A to Z"], ["updated", "Last changed"]]} /></div>
        {filtered && <button onClick={() => { setQ(""); setPage(1); setSel(new Set()); setF({ sort: f.sort }); }} className="text-[12.5px] text-zinc-500 hover:text-zinc-900">Clear all</button>}
      </div>
      {sel.size > 0 && <BulkBar n={sel.size} total={data?.total || 0} onAll={chooseAll} onClear={() => setSel(new Set())} bulk={bulk} songs={songs} />}
      <Card className={cn("overflow-hidden transition-opacity", wait && data && "opacity-70")}>
        {!data ? <Loading rows={8} /> : !rows.length ? <div className="p-6"><Empty icon={songs ? Music : Headphones} title={filtered ? "Nothing matches" : `No ${word[1]} yet`} text={filtered ? "Try fewer words or another filter." : "Add one, or bring in a whole folder of links."}>{!filtered && <div className="flex gap-2"><Btn kind="primary" onClick={() => onEdit("new")}><Plus />Add one</Btn><Btn onClick={onLinks}><Link2 />From links</Btn></div>}</Empty></div> : <>
          <label className="flex items-center gap-3 border-b border-zinc-100 px-4 py-2 text-[12px] text-zinc-500"><input type="checkbox" checked={on === rows.length} ref={(el) => { if (el) el.indeterminate = on > 0 && on < rows.length; }} onChange={() => setSel((s) => { const n = new Set(s); rows.forEach((r) => (on === rows.length ? n.delete(r.id) : n.add(r.id))); return n; })} />{data.total.toLocaleString("en")} {data.total === 1 ? word[0] : word[1]}<span className="ml-auto max-sm:hidden">Live</span></label>
          <div className="divide-y divide-zinc-100">{rows.map((r, i) => { const me = now?.id === r.id; return (
            <div key={r.id} className={cn("group flex items-center gap-3 px-4 py-2 hover:bg-[#fdfaf7]", sel.has(r.id) && "bg-[#fdf6f0]")}>
              <input type="checkbox" aria-label={`Tick ${r.title}`} checked={sel.has(r.id)} onChange={(e) => tick(i, (e.nativeEvent as MouseEvent).shiftKey)} />
              <button disabled={!r.audio_url} onClick={() => play(r)} aria-label={me && now?.on ? "Pause" : `Listen to ${r.title}`} title={r.audio_url ? "Listen" : "No MP3 yet"} className={cn("flex size-8 shrink-0 items-center justify-center rounded-full transition disabled:opacity-30", me ? "bg-[#853500] text-white" : "bg-zinc-100 text-zinc-600 hover:bg-[#f3e4d8] hover:text-[#853500]")}>{me && now?.on ? <Pause className="size-3.5 fill-current" /> : <Play className="ml-0.5 size-3.5 fill-current" />}</button>
              <button onClick={() => onEdit(r.id)} className="min-w-0 flex-1 py-0.5 text-left"><span className={cn("block truncate text-[13.5px] font-medium", r.status === "published" ? "text-zinc-900" : "text-zinc-500")}>{r.title}</span><span className="block truncate text-[12px] text-zinc-500">{[r.date ? fmt(r.date) : r.date_note || "No date", r.place, songs ? r.type : verseRef(r), durText(r.duration_sec), r.series].filter(Boolean).join(" · ")}</span></button>
              <span className="flex shrink-0 items-center gap-1.5 max-md:hidden">{!r.audio_url && <Badge tone="amber">No MP3</Badge>}{!songs && (r.transcript_status === "done" ? <Badge tone="green">Transcribed</Badge> : r.transcript_status === "draft" ? <Badge>Transcribing</Badge> : null)}</span>
              <Switch on={r.status === "published"} onChange={(v) => flip(r, v)} label={r.status === "published" ? `“${r.title}” is on the website. Click to hide` : `“${r.title}” is hidden. Click to show`} />
            </div>); })}</div></>}
        {data && pages > 1 && <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-2.5 text-[12.5px] text-zinc-500"><span>{((page - 1) * 50 + 1).toLocaleString("en")} to {Math.min(page * 50, data.total).toLocaleString("en")} of {data.total.toLocaleString("en")}</span><span className="flex items-center gap-1.5"><Btn size="sm" title="Previous page" disabled={page <= 1} onClick={() => { setPage(page - 1); last.current = null; }}><ChevronLeft /></Btn>{page} / {pages}<Btn size="sm" title="Next page" disabled={page >= pages} onClick={() => { setPage(page + 1); last.current = null; }}><ChevronRight /></Btn></span></div>}
      </Card>
      {now && <div className="sticky bottom-3 z-20 mt-3 flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2 shadow-[0_16px_40px_-14px_rgba(40,20,5,.35)]"><button aria-label={now.on ? "Pause" : "Play"} onClick={() => (au.current?.paused ? au.current.play().catch(() => {}) : au.current?.pause())} className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#853500] text-white">{now.on ? <Pause className="size-3.5 fill-current" /> : <Play className="ml-0.5 size-3.5 fill-current" />}</button><span className="min-w-0 max-w-[36%] truncate text-[13px] font-medium">{now.title}</span><input type="range" aria-label="Position" min={0} max={now.len || 1} value={now.at} onChange={(e) => { if (au.current) au.current.currentTime = Number(e.target.value); }} className="min-w-0 flex-1 accent-[#853500]" /><span className="text-[12px] tabular-nums text-zinc-500 max-sm:hidden">{durText(Math.floor(now.at)) || "0:00"} / {durText(Math.floor(now.len))}</span><button aria-label="Close the player" onClick={() => { au.current?.pause(); setNow(null); }} className="p-1 text-zinc-400 hover:text-zinc-900"><X className="size-4" /></button></div>}
    </>
  );
}

function Mini({ value, onChange, opts, all }: { value: string; onChange: (v: string) => void; opts: [string, string][]; all?: string }) {
  return <Choice aria-label={all || "Order"} value={value} onChange={(e) => onChange(e.target.value)} className={cn("h-9 max-w-[150px] rounded-lg border bg-white px-2 text-[12.5px] shadow-xs outline-none", value && all ? "border-[#853500] font-medium text-[#6d2b00]" : "border-zinc-200 text-zinc-600")}>{all && <option value="">{all}</option>}{value && !opts.some(([k]) => k === value) && <option value={value}>{value}</option>}{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Choice>;
}

function BulkBar({ n, total, onAll, onClear, bulk, songs }: { n: number; total: number; onAll: () => void; onClear: () => void; bulk: (b: any, m: string) => Promise<void>; songs: boolean }) {
  const [mode, setMode] = useState<"" | "place" | "series" | "topic" | "type" | "language">(""); const [v, setV] = useState(""); const [busy, setBusy] = useState(false); const w = n === 1 ? "recording" : "recordings";
  const run = async (b: any, m: string) => { setBusy(true); await bulk(b, m); setBusy(false); };
  const go = () => { if (!v.trim()) return; if (mode === "topic") run({ addTopic: v.trim() }, `Topic added to ${n} ${w}.`); else if (mode === "type") run({ set: { type: v, kind: songs ? (fold(v).startsWith("bhaj") ? "bhajan" : "kirtan") : AUDIO_KINDS.find(([k, l]) => !isSong(k) && fold(l) === fold(v))?.[0] || "other" } }, `Type changed for ${n} ${w}.`); else run({ set: { [mode]: v.trim() } }, mode === "series" ? `${n} ${w} put in “${v.trim()}”.` : `Changed for ${n} ${w}.`); };
  const set = (m: typeof mode) => { setV(""); setMode(m); };
  return (
    <div className="sticky top-[60px] z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#e7d3c4] bg-[#fdf6f0] px-3 py-2 text-[12.5px] shadow-[0_8px_24px_-14px_rgba(40,20,5,.3)] lg:top-2">
      <span className="font-medium">{n.toLocaleString("en")} ticked</span>{n < total && <button onClick={onAll} className="text-[#853500] underline-offset-2 hover:underline">Tick all {total.toLocaleString("en")}</button>}<span className="h-5 w-px bg-[#e7d3c4]" />
      {mode ? <><div className="w-60">{mode === "type" ? <Pick kind={songs ? "stype" : "atype"} base={AUDIO_KINDS.filter(([k]) => isSong(k) === songs && k !== "other").map(([, l]) => l)} value={v} onChange={setV} empty="Choose a type" addLabel="type" /> : mode === "language" ? <Pick kind="language" base={AUDIO_LANGS} value={v} onChange={setV} empty="Choose a language" addLabel="language" /> : <Combo kind={mode} value={v} onChange={setV} placeholder={mode === "place" ? "Name of the place" : mode === "series" ? "Name of the series or cassette" : "Topic to add"} />}</div><Btn size="sm" kind="primary" busy={busy} disabled={!v.trim()} onClick={go}>Apply</Btn><Btn size="sm" onClick={() => setMode("")}>Cancel</Btn></>
        : <><Btn size="sm" busy={busy} onClick={() => run({ set: { status: "published" } }, `${n} ${w} on the website.`)}><Eye />Make live</Btn><Btn size="sm" disabled={busy} onClick={() => run({ set: { status: "draft" } }, `${n} ${w} hidden.`)}><EyeOff />Hide</Btn><Btn size="sm" onClick={() => set("series")}><Layers />Put in a series</Btn>
          <MenuButton size="sm" align="left" label={<>Change<ChevronDown /></>} items={[{ label: "Place", icon: MapPin, on: () => set("place") }, { label: "Add a topic", icon: Tag, on: () => set("topic") }, { label: "Type", icon: ListFilter, on: () => set("type") }, { label: "Language", icon: FileText, on: () => set("language") }, { label: "Take out of the series", icon: X, on: () => run({ set: { series: "" } }, `${n} ${w} taken out of the series.`) }]} />
          <Btn size="sm" kind="danger" disabled={busy} onClick={async () => { if (await ask(`Delete ${n} ${w}? They wait in Recently deleted for 60 days.`)) run({ delete: true }, "Deleted. They wait in Recently deleted."); }}><Trash2 />Delete</Btn></>}
      <button onClick={onClear} aria-label="Untick all" title="Untick all" className="ml-auto p-1 text-zinc-500 hover:text-zinc-900"><X className="size-4" /></button>
    </div>
  );
}

function Topics({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [t, setT] = useState(""); const [opts, setOpts] = useState<string[]>([]);
  useEffect(() => { api<V[]>("/api/admin/vocab?kind=topic").then((r) => setOpts(r.map((x) => x.name))).catch(() => {}); }, []);
  const add = (x: string) => { const y = x.trim(); if (y && !value.includes(y)) onChange([...value, y]); setT(""); };
  return (
    <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 py-1.5 shadow-xs focus-within:ring-[3px] focus-within:ring-zinc-400/30">
      {value.map((x) => <Badge key={x} tone="outline">{x}<button onClick={() => onChange(value.filter((y) => y !== x))}><X /></button></Badge>)}
      <input list="v-topics" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(t); } }} onBlur={() => t && add(t)} placeholder={value.length ? "" : "Type a topic and press Enter"} className="min-w-[140px] flex-1 bg-transparent text-[13px] outline-none" />
      <datalist id="v-topics">{opts.filter((o) => !value.includes(o)).map((o) => <option key={o} value={o} />)}</datalist>
    </div>
  );
}

type Tab = "basics" | "text" | "verse" | "more";
/** One recording, in four calm tabs: Basics · Transcriptions · Verse & topics · More. Every option is here, nothing crowds. */
function Editor({ id, songs, onClose, onSaved }: { id: string; songs: boolean; onClose: () => void; onSaved: () => void }) {
  const [a, setA] = useState<any>(id === "new" ? { kind: songs ? "kirtan" : "lecture", type: songs ? "Kīrtana" : "Lecture", topics: [], status: "published", transcript_status: "none", transcript_show: "best" } : null);
  const at = useRef(id); const [dirty, setDirty] = useState(false); const [up, setUp] = useState(0); const [busy, setBusy] = useState(false); const [text, setText] = useState<"" | "own" | "machine">(""); const [playing, setPlaying] = useState(false);
  const [unk, setUnk] = useState(false); const [rev, setRev] = useState(0); const [tab, setTab] = useState<Tab>("basics");
  const audio = useRef<HTMLAudioElement | null>(null); const transcript = useRef<any[] | null>(null); const machine = useRef<any[] | null>(null);
  useEffect(() => { if (id !== "new") api(`/api/admin/audios/${id}`).then((r) => { setA({ ...r, date: r.date?.slice(0, 10) || "", type: r.type || AUDIO_KINDS.find(([k]) => k === r.kind)?.[1] || "", transcript_show: r.transcript_show || "best" }); setUnk(!r.date); }).catch((e) => toast(e.message, true)); return () => audio.current?.pause(); }, [id]);
  if (!a) return <Sheet width="max-w-3xl" title="Opening…" onClose={onClose}><Loading /></Sheet>;
  const set = (k: string, v: any) => { setDirty(true); setA((p: any) => ({ ...p, [k]: v })); };
  const leave = async () => { if (dirty && !(await ask("Leave without saving? The changes to this recording would be lost.", "Leave"))) return; onClose(); };
  const mp3 = async (f: File) => { setUp(1); try { const len = await soundLength(URL.createObjectURL(f)); const url = await uploadSound(f, setUp); set("audio_url", url); setA((p: any) => ({ ...p, duration_sec: len || p.duration_sec, title: p.title || f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") })); toast("The MP3 is uploaded. Press Save to keep it with this recording."); } catch (e: any) { toast(e.message, true); } setUp(0); };
  const own = transcript.current || a.transcript || []; const mach = machine.current || a.machine_transcript || [];
  const save = async (close = true) => {
    if (!a.title?.trim()) { setTab("basics"); return toast("Please give a title.", true); } setBusy(true);
    try {
      const extra = { ...(transcript.current ? { transcript: transcript.current } : {}), ...(machine.current ? { machine_transcript: machine.current } : {}), machine_source: a.machine_source || "", transcript_show: a.transcript_show };
      const body = { ...a, ...extra };
      if (at.current === "new") { const r = await api<{ id: string; slug: string }>("/api/admin/audios", "POST", body); at.current = r.id; setA((p: any) => ({ ...p, id: r.id, slug: r.slug })); if (transcript.current || machine.current) await api(`/api/admin/audios/${r.id}`, "PATCH", extra); }
      else await api(`/api/admin/audios/${at.current}`, "PATCH", body);
      setDirty(false); toast("Saved."); onSaved(); if (close) onClose();
    } catch (e: any) { toast(e.message, true); } finally { setBusy(false); }
  };
  const test = () => { if (!a.audio_url) return; if (!audio.current) { audio.current = new Audio(); audio.current.addEventListener("loadedmetadata", () => { if (audio.current && !a.duration_sec) set("duration_sec", Math.round(audio.current.duration)); }); audio.current.addEventListener("pause", () => setPlaying(false)); }
    if (playing) { audio.current.pause(); return; } audio.current.src = playUrl(a.audio_url, a.audio_direct) || ""; audio.current.play().then(() => setPlaying(true)).catch(() => toast("That link does not play. Check it is a direct link to an MP3 file.", true)); };
  const song = songs || isSong(a.kind);
  const typeOf = (t: string) => (songs ? (fold(t || "").startsWith("bhaj") ? "bhajan" : "kirtan") : AUDIO_KINDS.find(([k, l]) => !isSong(k) && fold(l) === fold(t || ""))?.[0] || (t ? "other" : "lecture"));
  const word = async (f: File, target: "own" | "machine" = "own") => {
    try {
      const blocks = await fileToBlocks(f);
      if (target === "own") { transcript.current = blocks; setA((p: any) => ({ ...p, transcript: blocks, transcript_status: p.transcript_status === "none" ? "draft" : p.transcript_status })); }
      else { machine.current = blocks; setA((p: any) => ({ ...p, machine_transcript: blocks, machine_source: p.machine_source || "TwinMind" })); }
      setRev((n) => n + 1); toast(`Brought in ${blocks.length} paragraphs from ${f.name}. Check them, then Save.`);
    } catch (e: any) { toast(e.message || "This file could not be read.", true); }
  };
  const useAuto = async () => { if (!mach.length) return; if (own.length && !(await ask("Replace the devotee transcription with a copy of the automatic one?"))) return; const copy = JSON.parse(JSON.stringify(mach)); transcript.current = copy; setA((p: any) => ({ ...p, transcript: copy, transcript_status: p.transcript_status === "none" ? "draft" : p.transcript_status })); setRev((n) => n + 1); toast("Copied. The devotee transcription can now be checked and edited."); };
  const clearOne = async (target: "own" | "machine") => { if (!(await ask(target === "own" ? "Remove the devotee transcription?" : "Remove the automatic transcription?"))) return; if (target === "own") { transcript.current = []; setA((p: any) => ({ ...p, transcript: [], transcript_status: "none" })); } else { machine.current = []; setA((p: any) => ({ ...p, machine_transcript: [] })); } };
  const words = (bl: any[]) => { let n = 0; const walk = (x: any) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") { if (typeof x.text === "string") n += x.text.split(/\s+/).filter(Boolean).length; walk(x.content); walk(x.children); } }; walk(bl); return n; };
  const TABS: [Tab, string][] = [["basics", "Basics"], ["text", song ? "Words" : "Transcriptions"], ["verse", song ? "Song & topics" : "Verse & topics"], ["more", "More"]];
  const live = a.status === "published";
  const card = "rounded-xl border border-zinc-200 bg-white";
  const fileBtn = (label: string, target: "own" | "machine", accept: string) => <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-[12.5px] font-medium hover:bg-zinc-50"><FileUp className="size-4" />{label}<input type="file" accept={accept} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) word(f, target); e.target.value = ""; }} /></label>;
  return (
    <Sheet width="max-w-3xl" onClose={text ? () => {} : leave} title={at.current === "new" ? (songs ? "New kīrtana" : "New lecture") : a.title}
      actions={<>{id !== "new" && live && <a href={a.code ? `/audios/${a.code}` : `/teachings/audio/${a.slug}`} target="_blank" className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100" title="View on website"><ExternalLink className="size-4" /></a>}<Btn size="sm" kind="primary" busy={busy} onClick={() => save()}>Save</Btn></>}>
      {/* tabs and the one switch that matters most */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-5 py-2">
        <div className="flex gap-1 overflow-x-auto">{TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={cn("whitespace-nowrap rounded-md px-3 py-1.5 text-[13px]", tab === k ? "bg-[#f3e4d8] font-medium text-[#6d2b00]" : "text-zinc-600 hover:bg-zinc-100")}>{l}</button>)}</div>
        <span className="flex items-center gap-2.5 text-[12.5px] text-zinc-600">{live ? "On the website" : "Hidden"}<Switch on={live} onChange={(v) => set("status", v ? "published" : "draft")} label="On the website" /></span>
      </div>
      <div className="space-y-5 p-5">
        {tab === "basics" && <>
          <Field label="Title"><Input autoFocus={id === "new"} value={a.title || ""} onChange={(e) => set("title", e.target.value)} placeholder={song ? "e.g. Śrī Guru-vandanā" : "e.g. The mercy of Śrīla Prabhupāda"} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type"><Pick kind={songs ? "stype" : "atype"} base={AUDIO_KINDS.filter(([k]) => isSong(k) === songs && k !== "other").map(([, l]) => l)} value={a.type || ""} onChange={(v) => setA((p: any) => ({ ...p, type: v, kind: typeOf(v) }))} empty="Choose a type" addLabel="type" /></Field>
            <Field label="Language"><Pick kind="language" base={AUDIO_LANGS} value={a.language || ""} onChange={(v) => set("language", v)} empty="Not set" addLabel="language" /></Field>
            <Field label="Date">
              {unk ? <Input value={a.date_note || ""} onChange={(e) => set("date_note", e.target.value)} placeholder="Unknown (or what is known, e.g. Summer 1993)" /> : <Input type="date" value={a.date || ""} onChange={(e) => set("date", e.target.value)} />}
              <label className="mt-1.5 flex items-center gap-2 text-[12px] text-zinc-600"><input type="checkbox" checked={unk} onChange={(e) => { setUnk(e.target.checked); if (e.target.checked) set("date", ""); else set("date_note", ""); }} className="size-3.5 accent-[#853500]" />Date unknown</label>
            </Field>
            <Field label="Place"><Pick kind="place" base={[]} value={a.place || ""} onChange={(v) => set("place", v)} empty="Unknown" addLabel="place" /></Field>
          </div>
          <Field label="MP3" hint="Paste a direct link from ISKCON Desire Tree, Archive.org or any other place. Or upload an MP3 of up to 45 MB.">
            <div className="flex gap-2"><Input value={a.audio_url || ""} onChange={(e) => set("audio_url", e.target.value)} placeholder="https://audio.iskcondesiretree.com/…/lecture.mp3" /><Btn onClick={test} disabled={!a.audio_url}>{playing ? <Pause /> : <Play />}{playing ? "Stop" : "Listen"}</Btn><label className={cn("inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 text-[13px] font-medium shadow-xs hover:bg-zinc-100", up > 0 && "pointer-events-none opacity-60")}><Upload className="size-4" />{up ? `${up}%` : "Upload"}<input type="file" accept="audio/*,.mp3" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) mp3(f); e.target.value = ""; }} /></label></div>
            {a.duration_sec ? <p className="mt-1 text-[12px] text-zinc-500">Length {durText(a.duration_sec)}</p> : null}
          </Field>
          <Field label="Short summary" hint="Two or three lines shown in lists and search results."><Textarea value={a.summary || ""} onChange={(e) => set("summary", e.target.value)} /></Field>
        </>}

        {tab === "text" && <>
          {!song && <div className={`${card} p-4`}>
            <p className="text-[13px] font-semibold">On the website, show</p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">{([["best", "Both, devotees first", "A Devotees / AI switch; the devotee transcription opens first (or the automatic one, when it is the only one)"], ["both", "Both, AI first", "The same switch; the automatic transcription opens first"], ["devotee", "Devotee transcription only", "The automatic one stays hidden"], ["machine", "Automatic transcription only", "Marked as automatic for visitors"]] as const).map(([k, l, d]) => <button key={k} onClick={() => set("transcript_show", k)} className={cn("rounded-lg border p-2.5 text-left", a.transcript_show === k ? "border-[#853500] bg-[#fdf6f0]" : "border-zinc-200 hover:border-zinc-300")}><span className="flex items-center justify-between text-[13px] font-medium">{l}{a.transcript_show === k && <Check className="size-4" />}</span><span className="block text-[11.5px] text-zinc-500">{d}</span></button>)}</div>
          </div>}
          {/* the devotees' transcription */}
          <div className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3"><p className="text-[13.5px] font-semibold">{song ? "Words of the song" : "Devotee transcription"}</p><span className="text-[12px] text-zinc-500">{own.length ? `${words(own).toLocaleString()} words` : "Empty"}</span></div>
            <div className="flex flex-wrap items-center gap-2 p-4">
              <Btn kind="primary" size="sm" onClick={() => setText("own")}><FileText />{own.length ? "Open and edit" : "Write"}</Btn>
              {fileBtn("Bring in Word / text file", "own", ".docx,.txt,.md")}
              {!song && <Select value={a.transcript_status} onChange={(e) => set("transcript_status", e.target.value)} className="!h-8 !w-auto text-[12.5px]"><option value="none">Not started</option><option value="draft">In progress</option><option value="done">Finished</option></Select>}
              {own.length > 0 && <button onClick={() => clearOne("own")} className="ml-auto text-[12px] text-zinc-400 hover:text-red-600">Remove</button>}
            </div>
          </div>
          {/* the automatic one */}
          {!song && <div className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3"><p className="text-[13.5px] font-semibold">Automatic transcription</p><span className="flex items-center gap-2 text-[12px] text-zinc-500">From <Input value={a.machine_source || ""} onChange={(e) => set("machine_source", e.target.value)} placeholder="TwinMind" className="!h-7 !w-36 text-[12px]" />{mach.length ? ` · ${words(mach).toLocaleString()} words` : " · Empty"}</span></div>
            <div className="flex flex-wrap items-center gap-2 p-4">
              <Btn size="sm" onClick={() => setText("machine")}><FileText />{mach.length ? "Open and edit" : "Write"}</Btn>
              {fileBtn("Bring in TwinMind file", "machine", ".docx,.txt,.md")}
              <Btn size="sm" onClick={useAuto} disabled={!mach.length} title="Copy it into the devotee transcription, to check and correct there">Use as devotee transcription</Btn>
              {mach.length > 0 && <button onClick={() => clearOne("machine")} className="ml-auto text-[12px] text-zinc-400 hover:text-red-600">Remove</button>}
            </div>
            <p className="px-4 pb-3 text-[11.5px] text-zinc-500">Bring in the file you downloaded from TwinMind (Word, text or Markdown). Inside the editor, the AI assistant can structure and tidy it.</p>
          </div>}
        </>}

        {tab === "verse" && <>
          {!song && <div>
            <div className="grid gap-4 sm:grid-cols-4">
              <Field label="Scripture" className="sm:col-span-2"><Select value={a.scripture || ""} onChange={(e) => set("scripture", e.target.value || null)}><option value="">None</option>{Object.entries(SCRIPTURES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
              {a.scripture === "SB" && <Field label="Canto"><Input type="number" min={1} max={12} value={a.canto ?? ""} onChange={(e) => set("canto", e.target.value)} /></Field>}
              {a.scripture === "CC" && <Field label="Līlā"><Select value={a.canto ?? ""} onChange={(e) => set("canto", e.target.value)}><option value="" />{CC_LILA.map((l, i) => <option key={l} value={i + 1}>{l}</option>)}</Select></Field>}
              {a.scripture && a.scripture !== "OTHER" && <Field label="Chapter"><Input type="number" min={1} value={a.chapter ?? ""} onChange={(e) => set("chapter", e.target.value)} /></Field>}
              {a.scripture && <Field label={a.scripture === "OTHER" ? "Reference" : "Verse"} className={a.scripture === "OTHER" ? "sm:col-span-2" : ""}><Input value={a.verse || ""} onChange={(e) => set("verse", e.target.value)} placeholder={a.scripture === "OTHER" ? "e.g. Śikṣāṣṭakam 3" : "e.g. 6 or 6-7"} /></Field>}
            </div>
            <p className="mt-2 text-[12px] text-zinc-500">Shown as <b className="text-zinc-800">{verseRef(a) || "not set yet"}</b>. Or type a reference: <input onKeyDown={(e) => { if (e.key === "Enter") { const p = parseRef((e.target as HTMLInputElement).value); setA((x: any) => ({ ...x, ...p })); (e.target as HTMLInputElement).value = ""; } }} placeholder="SB 1.2.6 ↵" className="ml-1 w-28 rounded border border-zinc-200 px-1.5 py-0.5 text-[11.5px] outline-none" /></p>
          </div>}
          {song && <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Song or bhajana"><Input value={a.song || ""} onChange={(e) => set("song", e.target.value)} placeholder="e.g. Gurudeva kṛpā-bindu diyā" /></Field>
            <Field label="Written by"><Input value={a.song_author || ""} onChange={(e) => set("song_author", e.target.value)} placeholder="e.g. Bhaktivinoda Ṭhākura" /></Field>
            <Field label="Sung by"><Combo kind="singer" value={a.singer} onChange={(v) => set("singer", v)} /></Field>
          </div>}
          <Field label="Topics"><Topics value={a.topics || []} onChange={(v) => set("topics", v)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Series"><Combo kind="series" value={a.series} onChange={(v) => set("series", v)} placeholder="e.g. Bhubaneswar 1993 SB class" /></Field>
            <Field label="Occasion"><Combo kind="occasion" value={a.occasion} onChange={(v) => set("occasion", v)} placeholder="e.g. Gaura-pūrṇimā" /></Field>
            <Field label="Country"><Combo kind="country" value={a.country} onChange={(v) => set("country", v)} placeholder="e.g. India" /></Field>
          </div>
        </>}

        {tab === "more" && <>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
            <Field label="File name" hint="The name of the MP3 when someone downloads it. Press Suggest to make it from the date, place and verse.">
              <div className="flex gap-2"><Input value={a.file_title || ""} onChange={(e) => set("file_title", e.target.value.replace(/\.mp3$/i, ""))} placeholder="1977_10_11_Bhubaneswar_Bhagavatam_10_66" className="font-mono text-[12.5px]" /><Btn onClick={() => set("file_title", fileTitle(a))}>Suggest</Btn></div>
            </Field>
            <Field label="Address code" hint={`taptajivanam.com/audios/${a.code || "…"} — filled in by itself when saved.`}>
              <Input value={a.code || ""} onChange={(e) => set("code", e.target.value.replace(/[^0-9A-Za-z_-]/g, ""))} placeholder={`${(a.date || "").replace(/-/g, "") || "YYYYMMDD"}${placeCode(a.place)}1`} className="font-mono text-[12.5px]" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Length" hint="h:mm:ss"><Input value={durText(a.duration_sec)} onChange={(e) => set("duration_sec", parseDur(e.target.value))} placeholder="1:12:00" /></Field>
            <Field label="Second MP3 link (backup)"><Input value={a.audio_url_alt || ""} onChange={(e) => set("audio_url_alt", e.target.value)} placeholder="https://…" /></Field>
          </div>
          <Field label="Notes for the team" hint="Never shown on the website."><Textarea value={a.notes || ""} onChange={(e) => set("notes", e.target.value)} /></Field>
          {id !== "new" && <div className="flex justify-between border-t border-zinc-200 pt-4"><span className="text-[12px] text-zinc-500">Address: /audios/{a.code || a.slug}</span><Btn size="sm" kind="danger" onClick={async () => { if (!(await ask("Delete this recording? It waits in Recently deleted for 60 days."))) return; await api(`/api/admin/audios/${id}`, "DELETE"); onSaved(); onClose(); }}><Trash2 />Delete</Btn></div>}
        </>}
      </div>
      {text && <TranscriptionStudio key={text} a={a} song={song} label={text === "machine" ? `Automatic transcription${a.machine_source ? ` (${a.machine_source})` : ""}` : song ? "Words" : "Devotee transcription"} initial={text === "machine" ? mach : own} rev={rev} busy={busy}
        onChange={(bl) => { setDirty(true); if (text === "machine") machine.current = bl; else transcript.current = bl; }} onStatus={(v) => set("transcript_status", v)} onWord={(f) => word(f, text)}
        onSave={async () => { await save(false); }} onClose={() => setText("")}
        onReplace={(bl) => { if (text === "machine") { machine.current = bl; setA((p: any) => ({ ...p, machine_transcript: bl })); } else { transcript.current = bl; setA((p: any) => ({ ...p, transcript: bl })); } setRev((r) => r + 1); }} onSummary={(t) => set("summary", t)} showStatus={text === "own"} />}
    </Sheet>
  );
}

/** A quiet, full-screen place to transcribe: the recording and its details on the left, the text on the right. */
function TranscriptionStudio({ a, song, label, showStatus = true, initial, rev, busy, onChange, onStatus, onWord, onSave, onClose, onReplace, onSummary }: { a: any; song: boolean; label?: string; showStatus?: boolean; initial: any[]; rev: number; busy: boolean; onChange: (b: any[]) => void; onStatus: (v: string) => void; onWord: (f: File) => void; onSave: () => Promise<void>; onClose: () => void; onReplace: (b: any[]) => void; onSummary: (s: string) => void }) {
  const el = useRef<HTMLAudioElement>(null); const [t, setT] = useState(0); const [dur, setDur] = useState(a.duration_sec || 0); const [on, setOn] = useState(false); const [rate, setRate] = useState(1);
  const [dirty, setDirty] = useState(false); const [saved, setSaved] = useState<Date | null>(null); const [words, setWords] = useState(0); const current = useRef<any[]>(initial);
  const count = (bl: any[]) => { let n = 0; const walk = (x: any) => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") { if (typeof x.text === "string") n += x.text.split(/\s+/).filter(Boolean).length; walk(x.content); walk(x.children); } }; walk(bl); return n; };
  useEffect(() => { setWords(count(initial)); }, []); // eslint-disable-line
  const play = () => { const x = el.current; if (!x) return; if (x.paused) x.play().catch(() => toast("This MP3 link does not play.", true)); else x.pause(); };
  const jump = (d: number) => { if (el.current) el.current.currentTime = Math.max(0, el.current.currentTime + d); };
  // Typing never leaves the keyboard: Ctrl+Space plays or pauses, Ctrl+← / Ctrl+→ moves 5 seconds, Ctrl+S saves.
  useEffect(() => { const k = (e: KeyboardEvent) => { if (!(e.ctrlKey || e.metaKey)) return; if (e.code === "Space") { e.preventDefault(); play(); } if (e.key === "ArrowLeft" && e.altKey) { e.preventDefault(); jump(-5); } if (e.key === "ArrowRight" && e.altKey) { e.preventDefault(); jump(5); } if (e.key.toLowerCase() === "s") { e.preventDefault(); save(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  const save = async () => { await onSave(); setDirty(false); setSaved(new Date()); };
  useEffect(() => { if (!dirty || !a.id) return; const x = setTimeout(save, 20000); return () => clearTimeout(x); }, [dirty]); // eslint-disable-line
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-white">
      <div className="flex h-12 items-center gap-3 border-b border-zinc-200 px-4">
        <button onClick={onClose} className="flex items-center gap-1 rounded-md px-2 py-1 text-[13px] text-zinc-600 hover:bg-zinc-100"><ChevronLeft className="size-4" />Details</button>
        <p className="min-w-0 flex-1 truncate text-[13px] font-medium">{label || (song ? "Words" : "Transcription")} · {a.title}</p>
        <span className="hidden text-[12px] text-zinc-500 sm:block">{words.toLocaleString()} words · {dirty ? "Unsaved changes" : saved ? `Saved ${saved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "Saved"}</span>
        <Btn size="sm" kind="primary" busy={busy} onClick={save}>Save</Btn>
      </div>
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[300px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-zinc-200 bg-zinc-50/60 p-4 lg:flex">
          <div>
            <p className="text-[12px] font-medium text-zinc-500">Recording</p>
            {a.audio_url ? <>
              <audio ref={el} src={playUrl(a.audio_url, a.audio_direct)} preload="none" onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
              <div className="mt-2 rounded-lg border border-zinc-200 bg-white p-3">
                <div className="flex items-center gap-2"><button onClick={play} className="flex size-9 items-center justify-center rounded-full bg-[#853500] text-white">{on ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
                  <button onClick={() => jump(-5)} className="rounded px-1.5 py-1 text-[12px] text-zinc-600 hover:bg-zinc-100">−5s</button><button onClick={() => jump(5)} className="rounded px-1.5 py-1 text-[12px] text-zinc-600 hover:bg-zinc-100">+5s</button>
                  <Choice value={rate} onChange={(e) => { const r = Number(e.target.value); setRate(r); if (el.current) el.current.playbackRate = r; }} className="ml-auto h-7 rounded border border-zinc-200 bg-white px-1 text-[12px]">{[0.5, 0.75, 0.9, 1, 1.25, 1.5].map((r) => <option key={r} value={r}>{r}×</option>)}</Choice></div>
                <input type="range" min={0} max={dur || 1} step={1} value={t} onChange={(e) => { if (el.current) el.current.currentTime = Number(e.target.value); }} className="mt-3 w-full accent-[#853500]" />
                <p className="flex justify-between text-[11.5px] tabular-nums text-zinc-500"><span>{clock(t)}</span><span>{clock(dur)}</span></p>
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-500">Ctrl + Space play / pause · Ctrl + Alt + ← → move 5 s · Ctrl + S save</p>
            </> : <p className="mt-1 text-[12.5px] text-zinc-500">No MP3 link yet. Add it in Details to listen while typing.</p>}
          </div>
          {!song && showStatus && <Field label="Progress"><Select value={a.transcript_status} onChange={(e) => { onStatus(e.target.value); setDirty(true); }}><option value="none">Not started</option><option value="draft">In progress</option><option value="done">Finished (shown on site)</option></Select></Field>}
          <AiAssist blocks={() => current.current} context={[a.title, a.date || a.date_note, a.place, verseRef(a)].filter(Boolean).join(" · ")} onReplace={(bl) => { current.current = bl; onReplace(bl); setDirty(true); setWords(count(bl)); }} onSummary={onSummary} />
          <div><p className="text-[12px] font-medium text-zinc-500">Bring in text</p>
            <label className="mt-2 flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white text-[13px] font-medium hover:bg-zinc-50"><FileUp className="size-4" />Import from Word<input type="file" accept=".docx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onWord(f); e.target.value = ""; }} /></label>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-500">Headings, bold, italics and lists are kept. Pasting from Google Docs keeps them too.</p></div>
          <div className="text-[12px] leading-relaxed text-zinc-600"><p className="font-medium text-zinc-500">In the text</p><p className="mt-1">Type “/” for a heading, a verse quote, a picture or a divider. Use headings for the parts of the lecture. They become the contents list on the website.</p></div>
          <dl className="space-y-1 text-[12px] text-zinc-600">{[["Date", a.date || a.date_note], ["Place", a.place], ["Verse", verseRef(a)]].filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-zinc-400">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>
        </aside>
        <div className="site-canvas min-w-0 flex-1 overflow-y-auto"><div className="mx-auto max-w-[820px] py-10"><NotionEditor key={rev} initial={initial} pageId="" onChange={(bl) => { current.current = bl; onChange(bl); setDirty(true); setWords(count(bl)); }} /></div></div>
      </div>
    </div>
  );
}

const vocabCache = new Map<string, Promise<string[]>>();
const vocabOf = (kind: string) => { if (!vocabCache.has(kind)) vocabCache.set(kind, api<V[]>(`/api/admin/vocab?kind=${kind}`).then((r) => r.map((x) => x.name)).catch(() => [])); return vocabCache.get(kind)!; };
/** A dropdown from a shared list, with an empty choice and “Add new…”. */
function Pick({ kind, base, value, onChange, empty, addLabel }: { kind: string; base: string[]; value: string; onChange: (v: string) => void; empty: string; addLabel: string }) {
  const [opts, setOpts] = useState<string[]>(base); const [adding, setAdding] = useState(false); const [nv, setNv] = useState("");
  useEffect(() => { vocabOf(kind).then((r) => setOpts(Array.from(new Set([...base, ...r])))); }, [kind]); // eslint-disable-line
  const all = value && !opts.includes(value) ? [...opts, value] : opts;
  const add = async () => { const n = nv.trim(); if (!n) return; await api("/api/admin/vocab", "POST", { kind, name: n }).catch(() => {}); vocabCache.delete(kind); setOpts((o) => Array.from(new Set([...o, n]))); onChange(n); setAdding(false); setNv(""); };
  if (adding) return <div className="flex gap-2"><Input autoFocus value={nv} onChange={(e) => setNv(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } if (e.key === "Escape") setAdding(false); }} placeholder={`New ${addLabel}`} /><Btn kind="primary" onClick={add}>Add</Btn><Btn onClick={() => setAdding(false)}>Cancel</Btn></div>;
  return <Select value={value || ""} onChange={(e) => (e.target.value === "\u0000new" ? setAdding(true) : onChange(e.target.value))}><option value="">{empty}</option>{all.map((o) => <option key={o} value={o}>{o}</option>)}<option value={"\u0000new"}>+ Add new {addLabel}…</option></Select>;
}
const Group = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="border-t border-zinc-200 pt-5"><h3 className="mb-3 text-[12.5px] font-medium text-zinc-500">{title}</h3>{children}</section>;

/* ------------------------------------------------------------------ shared lists */
function Vocab({ kind }: { kind: string }) {
  const [rows, setRows] = useState<V[] | null>(null); const [q, setQ] = useState(""); const [ren, setRen] = useState<V | null>(null); const [to, setTo] = useState("");
  const load = () => api<V[]>(`/api/admin/vocab?kind=${kind}`).then(setRows).catch((e) => toast(e.message, true));
  useEffect(() => { load(); }, [kind]); // eslint-disable-line
  const label = kind === "place" ? "place" : kind === "series" ? "series" : kind === "language" ? "language" : kind.endsWith("type") ? "type" : "topic";
  const shown = (rows || []).filter((r) => fold(r.name).includes(fold(q)));
  return (
    <div>
      <p className="mb-4 max-w-2xl text-[13px] text-zinc-500">One spelling for every {label}, so filters on the website stay clean. Renaming here changes it on every recording. To join two spellings, rename one to the other.</p>
      <div className="mb-3 flex gap-2"><div className="relative flex-1"><Search className="absolute left-2.5 top-2.5 size-4 text-zinc-400" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${label}s`} className="pl-8" /></div>
        <Btn kind="primary" onClick={async () => { const n = (await askText(`New ${label}`)); if (n) { await api("/api/admin/vocab", "POST", { kind, name: n }); load(); } }}><Plus />Add</Btn></div>
      <Card className="divide-y divide-zinc-100">
        {shown.map((r) => <div key={r.id} className="flex items-center gap-3 px-4 py-2.5"><span className="flex-1 font-medium">{r.name}</span><span className="text-[12px] tabular-nums text-zinc-500">used {r.used}×</span>
          <Btn size="sm" onClick={() => { setRen(r); setTo(r.name); }}><Pencil />Rename / join</Btn>
          <Btn size="sm" onClick={async () => { if (r.used && !(await ask("It is still used. Remove it from the list anyway? (The recordings keep their value.)"))) return; await api("/api/admin/vocab", "DELETE", { kind, name: r.name }); load(); }}><Trash2 /></Btn></div>)}
        {rows && !shown.length && <p className="p-6 text-center text-zinc-500">Nothing yet. Lists fill themselves as you add recordings.</p>}
      </Card>
      {ren && <Modal title={`Rename “${ren.name}”`} description={`Every recording with this ${label} will change. If the new name already exists, the two are joined.`} onClose={() => setRen(null)}>
        <Input autoFocus value={to} onChange={(e) => setTo(e.target.value)} />
        <div className="mt-4 flex justify-end gap-2"><Btn onClick={() => setRen(null)}>Cancel</Btn><Btn kind="primary" onClick={async () => { await api("/api/admin/vocab", "PATCH", { kind, from: ren.name, to }); setRen(null); toast("Renamed everywhere."); load(); }}><Merge />Rename</Btn></div>
      </Modal>}
    </div>
  );
}

/* ------------------------------------------------------------------ import */
const COLS: [string, string][] = [["title", "Title"], ["file_title", "File name"], ["code", "Address code"], ["type", "Type"], ["date", "Date"], ["date_note", "Date note"], ["place", "Place"], ["country", "Country"], ["occasion", "Occasion"], ["ref", "Verse (e.g. SB 1.2.6)"], ["language", "Language"], ["series", "Series"], ["topics", "Topics (separated by ;)"], ["duration", "Length (h:mm:ss)"], ["audio_url", "MP3 link"], ["song", "Song"], ["song_author", "Written by"], ["singer", "Sung by"], ["summary", "Summary"]];
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = "", q = false; const first = text.split("\n")[0]; const sep = (first.match(/\t/g)?.length || 0) > (first.match(/,/g)?.length || 0) ? "\t" : ",";
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(cell); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; } else cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); } return rows.filter((r) => r.some((c) => c.trim()));
}
function Importer({ songs, onClose, onDone }: { songs: boolean; onClose: () => void; onDone: () => void }) {
  const [rows, setRows] = useState<string[][] | null>(null); const [map, setMap] = useState<string[]>([]); const [busy, setBusy] = useState("");
  const guess = (h: string) => { const n = fold(h).replace(/[^a-z]/g, ""); if (!n) return ""; return COLS.find(([k, l]) => fold(l).replace(/[^a-z]/g, "").startsWith(n) || k.replace(/_/g, "") === n)?.[0] || (n.includes("mp3") || n.includes("url") || n.includes("link") ? "audio_url" : n.includes("verse") || n.includes("ref") ? "ref" : ""); };
  const read = async (f: File) => {
    let r: string[][];
    if (/\.xlsx$/i.test(f.name)) { const fd = new FormData(); fd.append("file", f); const res = await fetch("/api/admin/audios/sheet", { method: "POST", body: fd }); const j = await res.json().catch(() => ({})); if (!res.ok) return toast(j.error || "This file could not be read.", true); r = j.rows; }
    else r = parseCsv(await f.text());
    setRows(r); setMap((r[0] || []).map(guess));
  };
  const preview = useMemo(() => rows ? rows.slice(1, 4) : [], [rows]);
  const run = async () => {
    if (!rows) return; if (!map.includes("title")) return toast("Choose which column is the Title.", true);
    const items = rows.slice(1).map((r) => { const o: any = { kind: songs ? "kirtan" : "lecture" }; map.forEach((k, i) => { const v = (r[i] ?? "").trim(); if (!k || !v) return;
      if (k === "ref") Object.assign(o, parseRef(v)); else if (k === "duration") o.duration_sec = parseDur(v); else if (k === "topics") o.topics = v.split(/[;|]/).map((x) => x.trim()).filter(Boolean);
      else if (k === "date") { const d = new Date(v); o.date = isNaN(+d) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (isNaN(+d)) o.date_note = v; }
      else if (k === "type") { o.type = v; o.kind = songs ? (fold(v).startsWith("bhaj") ? "bhajan" : "kirtan") : AUDIO_KINDS.find(([kk, l]) => !isSong(kk) && fold(l) === fold(v))?.[0] || "other"; }
      else if (k === "date" && /^unknown$/i.test(v)) o.date = null; else o[k] = v; }); return o; }).filter((o) => o.title);
    let added = 0, already = 0; const bad: string[] = []; for (let i = 0; i < items.length; i += 200) { setBusy(`Adding ${Math.min(i + 200, items.length)} of ${items.length}…`); const r = await api<{ added: number }>("/api/admin/audios/bulk", "POST", { import: items.slice(i, i + 200) }).catch((e) => { toast(e.message, true); return { added: 0 }; }); added += r.added; already += (r as any).already || 0; bad.push(...((r as any).problems || [])); }
    toast(`${added} added.${already ? ` ${already} were already on the website.` : ""}${bad.length ? ` ${bad.length} could not be added. ${bad[0]}` : ""}`, bad.length > 0); onDone();
  };
  return (
    <Modal wide title="Import from Excel" description="Fill the Excel template (one row per recording) and choose it here. Your own .xlsx or .csv works too: the first row must hold column names. Transcriptions are added one by one afterwards." onClose={onClose}>
      <div className="mb-4 flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3"><FileSpreadsheet className="size-5 text-emerald-700" /><p className="flex-1 text-[12.5px] text-zinc-600">The template has dropdowns for Type, Place and Language, filled from your lists.</p><a href={`/api/admin/audios/sheet${songs ? "?songs=1" : ""}`}><Btn size="sm"><Download />Download template</Btn></a></div>
      <FileBox accept=".xlsx,.csv,.tsv,.txt" onFile={read} />
      {rows && <>
        <p className="mb-2 mt-5 text-[13px] font-medium">{rows.length - 1} rows. Match each column of your sheet:</p>
        <div className="max-h-[45vh] overflow-auto rounded-lg border border-zinc-200"><table className="w-full text-[12.5px]"><tbody>{(rows[0] || []).map((h, i) => (
          <tr key={i} className="border-b border-zinc-100 last:border-0"><td className="px-3 py-2 font-medium">{h}</td><td className="max-w-[220px] truncate px-3 py-2 text-zinc-500">{preview.map((r) => r[i]).filter(Boolean).join(" · ")}</td>
            <td className="px-3 py-2"><Select value={map[i] || ""} onChange={(e) => setMap(map.map((m, j) => (j === i ? e.target.value : m)))} className="!h-8"><option value="">Skip</option>{COLS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></td></tr>))}</tbody></table></div>
        <div className="mt-4 flex items-center justify-end gap-3"><span className="text-[12.5px] text-zinc-500">{busy}</span><Btn onClick={onClose}>Cancel</Btn><Btn kind="primary" busy={!!busy} onClick={run}><Upload />Import {rows.length - 1}</Btn></div>
      </>}
    </Modal>
  );
}
