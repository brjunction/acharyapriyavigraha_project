"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Clapperboard, Plus, Youtube, Trash2, Eye, EyeOff, ExternalLink, Play, Check, ArrowUp, ArrowDown, RefreshCw, AlertTriangle, ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Tag, LayoutGrid, ListVideo, X, KeyRound } from "lucide-react";
import { durText, parseDur } from "@/lib/content/text";
import { fetchSources, watchSources, leftOut, FetchPanel } from "./fetch-runner";
import { ChannelPlaylists } from "./channel-playlists";
import { Btn, Badge, Card, Field, Input, Select, Textarea, PageHeader, Sheet, Empty, Modal, Tabs, Switch, MenuButton, SearchBox, Loading, useLink, api, ask, askText, toast, cn } from "../ui";
import { LecturePicker, TopicsInput } from "./shared";
import { VideoSections } from "./video-sections";
import { Select as Choice } from "../select";

export const VIDEO_KINDS: [string, string][] = [["lecture", "Lecture"], ["short", "Short"], ["kirtan", "Kīrtana"], ["daily-diary", "Daily diary (shorts)"], ["festival", "Festival"], ["documentary", "Documentary"], ["memory", "Memories"], ["other", "Other"]];
const yid = (u: string) => /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(u || "")?.[1] || (/^[\w-]{11}$/.test(u || "") ? u : "");
type R = { id: string; slug: string; kind: string; title: string; date: string | null; youtube_id: string | null; place: string | null; series: string | null; topics: string[]; duration_sec: number | null; channel: string | null; status: string };

export function VideosPanel() {
  const [tab, setTab] = useState<"sections" | "videos" | "sources">("sections"); const [edit, setEdit] = useState<string | null>(null); const [n, setN] = useState(0); const [seed, setSeed] = useState<Record<string, string>>({}); const unsaved = useRef(false);
  useLink((_, u) => { if (u.get("edit") || u.get("new") === "1") { setTab("videos"); setEdit(u.get("edit") || "new"); } else if (u.get("new")) setTab("sources"); else if (u.get("status") || u.get("q")) { setSeed({ status: u.get("status") === "draft" ? "off" : u.get("status") || "", q: u.get("q") || "" }); setTab("videos"); } });
  const go = async (t: string) => { if (t === tab) return; if (unsaved.current && !(await ask("Leave without publishing? The changes in the sections would be lost.", "Leave"))) return; unsaved.current = false; setTab(t as any); };
  const open = async (id: string) => { if (unsaved.current && tab === "sections" && !(await ask("Leave without publishing? The changes in the sections would be lost.", "Leave"))) return; unsaved.current = false; setTab("videos"); setEdit(id); };
  return (
    <div>
      <PageHeader icon={Clapperboard} title="Videos" description="Playlists and channels of YouTube, arranged in the sections of the Videos page.">
        <a href="/teachings/videos" target="_blank"><Btn><ExternalLink />View on website</Btn></a>
        <MenuButton kind="primary" label={<><Plus />Add videos<ChevronDown /></>} items={[{ label: "A playlist or channel", hint: "All its videos come in, and it follows YouTube every night", icon: ListVideo, on: () => go("sources") }, { label: "One video", hint: "From its YouTube link", icon: Youtube, on: () => open("new") }]} />
      </PageHeader>
      <div className="mb-5 max-w-full overflow-x-auto"><Tabs value={tab} onChange={go} items={[["sections", "Sections of the page"], ["videos", "All videos"], ["sources", "Playlists & channels"]]} /></div>
      {tab === "sections" ? <VideoSections onSources={() => go("sources")} onDirty={(d) => { unsaved.current = d; }} /> : tab === "videos" ? <VideoList key={JSON.stringify(seed)} seed={seed} again={n} onEdit={setEdit} onSources={() => go("sources")} /> : <Sources />}
      {edit && <VideoEditor key={edit} id={edit} onClose={() => setEdit(null)} onSaved={() => setN((x) => x + 1)} />}
    </div>
  );
}

function VideoList({ onSources, onEdit, again, seed }: { onSources: () => void; onEdit: (id: string) => void; again: number; seed: Record<string, string> }) {
  const [f, setF] = useState<Record<string, string>>(seed); const [page, setPage] = useState(1); const [wait, setWait] = useState(false); const [q, setQ] = useState(seed.q || ""); const t = useRef<any>(null); const seen = useRef(0); const last = useRef<number | null>(null);
  const [data, setData] = useState<{ rows: R[]; total: number; hidden: number; kinds: { kind: string; n: number }[]; years: { year: number; n: number }[] } | null>(null); const [sel, setSel] = useState<Set<string>>(new Set()); const [busy, setBusy] = useState(false);
  const query = useCallback(() => new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v))), [f]);
  const load = useCallback(() => { const me = ++seen.current; const u = query(); u.set("page", String(page)); setWait(true); return api(`/api/admin/videos?${u}`).then((r) => { if (me === seen.current) setData(r); }).catch((e) => toast(e.message, true)).finally(() => me === seen.current && setWait(false)); }, [query, page]);
  useEffect(() => { load(); }, [load, again]);
  const [secs, setSecs] = useState<{ id: string; name: string }[]>([]); useEffect(() => { api<{ sections: { id: string; name: string }[] }>("/api/admin/videos/sections").then((r) => setSecs(r.sections)).catch(() => {}); }, []);
  const set = (k: string, v: string) => { setPage(1); setSel(new Set()); last.current = null; setF((p) => ({ ...p, [k]: v })); };
  const run = async (fn: () => Promise<string>) => { setBusy(true); try { toast(await fn()); setSel(new Set()); await load(); } catch (e: any) { toast(e.message, true); } setBusy(false); };
  const parts = async (call: (ids: string[]) => Promise<any>) => { const ids = [...sel]; const out: any[] = []; for (let i = 0; i < ids.length; i += 500) out.push(await call(ids.slice(i, i + 500))); return out; };
  const bulk = (b: any, m: string) => run(async () => { await parts((ids) => api("/api/admin/videos/bulk", "POST", { ids, ...b })); return m; });
  const flip = async (r: R, on: boolean) => { const put = (s: string) => setData((d) => d && { ...d, rows: d.rows.map((x) => (x.id === r.id ? { ...x, status: s } : x)) }); put(on ? "published" : "draft"); try { await api("/api/admin/videos/bulk", "POST", { ids: [r.id], set: { status: on ? "published" : "draft" } }); } catch (e: any) { put(r.status); toast(e.message, true); } };
  const tick = (i: number, shift: boolean) => { const rows = data!.rows; const on = !sel.has(rows[i].id); const [a, b] = shift && last.current !== null ? [Math.min(last.current, i), Math.max(last.current, i)] : [i, i]; setSel((s) => { const n = new Set(s); for (let k = a; k <= b; k++) if (on) n.add(rows[k].id); else n.delete(rows[k].id); return n; }); last.current = i; };
  const all = async () => { try { const u = query(); u.set("ids", "1"); setSel(new Set((await api<{ ids: string[] }>(`/api/admin/videos?${u}`)).ids)); } catch (e: any) { toast(e.message, true); } };
  const n = sel.size; const w = n === 1 ? "video" : "videos"; const pages = data ? Math.max(1, Math.ceil(data.total / 60)) : 1; const filtered = Object.values(f).some(Boolean); const pick = "h-9 max-w-[180px] rounded-lg border bg-white px-2 text-[12.5px] shadow-xs outline-none"; const tone = (v?: string) => (v ? "border-[#853500] font-medium text-[#6d2b00]" : "border-zinc-200 text-zinc-600");
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={(v) => { setQ(v); clearTimeout(t.current); t.current = setTimeout(() => set("q", v), 250); }} placeholder="Search videos" className="min-w-[200px] flex-1" />
        <Choice aria-label="Kind" value={f.kind || ""} onChange={(e) => set("kind", e.target.value)} className={cn(pick, tone(f.kind))}><option value="">Any kind</option>{VIDEO_KINDS.map(([k, l]) => { const c = data?.kinds.find((x) => x.kind === k)?.n; return c || f.kind === k ? <option key={k} value={k}>{l} ({c || 0})</option> : null; })}</Choice>
        <Choice aria-label="Section" value={f.section || ""} onChange={(e) => set("section", e.target.value)} className={cn(pick, tone(f.section))}><option value="">Any section</option>{secs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Choice>
        <Choice aria-label="Year" value={f.year || ""} onChange={(e) => set("year", e.target.value)} className={cn(pick, tone(f.year))}><option value="">Any year</option>{data?.years.map((y) => <option key={y.year} value={y.year}>{y.year} ({y.n})</option>)}</Choice>
        <Choice aria-label="On the website" value={f.status || ""} onChange={(e) => set("status", e.target.value)} className={cn(pick, tone(f.status))}><option value="">Live and hidden</option><option value="published">Live only</option><option value="off">Hidden only{data?.hidden ? ` (${data.hidden})` : ""}</option></Choice>
        {filtered && <button onClick={() => { setQ(""); setPage(1); setSel(new Set()); setF({}); }} className="text-[12.5px] text-zinc-500 hover:text-zinc-900">Clear all</button>}
      </div>
      {n > 0 ? <div className="sticky top-[60px] z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#e7d3c4] bg-[#fdf6f0] px-3 py-2 text-[12.5px] shadow-[0_8px_24px_-14px_rgba(40,20,5,.3)] lg:top-2">
        <span className="font-medium">{n.toLocaleString("en")} ticked</span>{data && n < data.total && <button onClick={all} className="text-[#853500] underline-offset-2 hover:underline">Tick all {data.total.toLocaleString("en")}</button>}<span className="h-5 w-px bg-[#e7d3c4]" />
        <Btn size="sm" busy={busy} onClick={() => bulk({ set: { status: "published" } }, `${n} ${w} on the website.`)}><Eye />Make live</Btn><Btn size="sm" disabled={busy} onClick={() => bulk({ set: { status: "draft" } }, `${n} ${w} hidden.`)}><EyeOff />Hide</Btn>
        <Choice aria-label="Add to a section" value="" disabled={busy} onChange={(e) => { const to = e.target.value; if (to) run(async () => { const r = await parts((ids) => api("/api/admin/videos/sections", "POST", { addTo: { to, ids } })); return `${r.reduce((a, x) => a + (x.added || 0), 0)} added to “${secs.find((s) => s.id === to)?.name}”.`; }); }} className={cn(pick, "h-8 max-w-[160px] border-zinc-200")}><option value="">Add to section…</option>{secs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Choice>
        <Choice aria-label="Change the kind" value="" disabled={busy} onChange={(e) => e.target.value && bulk({ set: { kind: e.target.value } }, `Kind changed for ${n} ${w}.`)} className={cn(pick, "h-8 max-w-[140px] border-zinc-200")}><option value="">Change kind…</option>{VIDEO_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Choice>
        <Btn size="sm" disabled={busy} title="Fills date, place, verse and kind from the title of each video" onClick={() => run(async () => { const r = await parts((ids) => api("/api/admin/videos/sources", "POST", { resort: true, ids })); return `Details filled from the titles of ${r.reduce((a, x) => a + (x.changed || 0), 0)} videos.`; })}>Details from titles</Btn>
        <Btn size="sm" kind="danger" disabled={busy} onClick={async () => { if (await ask(`Delete ${n} ${w}? They wait in Recently deleted for 60 days. A video of a linked playlist comes back the next night; to keep it away, hide it.`)) bulk({ delete: true }, "Deleted. They wait in Recently deleted."); }}><Trash2 />Delete</Btn>
        <button onClick={() => setSel(new Set())} aria-label="Untick all" className="ml-auto p-1 text-zinc-500 hover:text-zinc-900"><X className="size-4" /></button></div>
        : data && data.rows.length > 0 && <p className="mb-3 text-[12.5px] text-zinc-500">{data.total.toLocaleString("en")} {data.total === 1 ? "video" : "videos"}</p>}
      {!data ? <Card><Loading rows={8} /></Card> : !data.rows.length ? <Empty icon={Clapperboard} title={filtered ? "Nothing matches" : "No videos yet"} text={filtered ? "Try fewer words or another filter." : "Paste a playlist link of YouTube and all its videos come in."}>{!filtered && <Btn kind="primary" onClick={onSources}><ListVideo />Add a playlist</Btn>}</Empty> : (
        <div className={cn("grid grid-cols-2 gap-x-4 gap-y-6 transition-opacity lg:grid-cols-3 xl:grid-cols-4", wait && "opacity-70")}>{data.rows.map((r, i) => { const live = r.status === "published"; return (
          <div key={r.id} className="group min-w-0">
            <div className={cn("relative aspect-video overflow-hidden rounded-xl bg-zinc-100 ring-offset-2", sel.has(r.id) && "ring-2 ring-[#853500]")}>
              <button onClick={() => onEdit(r.id)} aria-label={`Open ${r.title}`} className="block h-full w-full">{r.youtube_id && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`https://i.ytimg.com/vi/${r.youtube_id}/mqdefault.jpg`} alt="" loading="lazy" className={cn("h-full w-full object-cover", !live && "opacity-50 grayscale")} />}</button>
              <label className={cn("absolute left-0 top-0 flex size-9 cursor-pointer items-center justify-center rounded-br-xl bg-white/85", !n && "sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100")}><input type="checkbox" aria-label={`Tick ${r.title}`} checked={sel.has(r.id)} onChange={(e) => tick(i, (e.nativeEvent as MouseEvent).shiftKey)} /></label>
              {r.duration_sec ? <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white">{durText(r.duration_sec)}</span> : null}</div>
            <div className="mt-2.5 flex items-start gap-3"><button onClick={() => onEdit(r.id)} className="min-w-0 flex-1 text-left"><span className={cn("line-clamp-2 text-[13px] font-medium leading-snug", !live && "text-zinc-500")}>{r.title}</span><span className="mt-0.5 block truncate text-[12px] text-zinc-500">{[VIDEO_KINDS.find(([k]) => k === r.kind)?.[1], r.date && new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }), r.place].filter(Boolean).join(" · ")}</span></button><Switch on={live} onChange={(v) => flip(r, v)} label={live ? "On the website. Click to hide" : "Hidden. Click to show"} /></div>
          </div>); })}</div>)}
      {data && pages > 1 && <div className="mt-6 flex items-center justify-between text-[12.5px] text-zinc-500"><span>{((page - 1) * 60 + 1).toLocaleString("en")} to {Math.min(page * 60, data.total).toLocaleString("en")} of {data.total.toLocaleString("en")}</span><span className="flex items-center gap-1.5"><Btn size="sm" title="Previous page" disabled={page <= 1} onClick={() => { setPage(page - 1); last.current = null; scrollTo(0, 0); }}><ChevronLeft /></Btn>{page} / {pages}<Btn size="sm" title="Next page" disabled={page >= pages} onClick={() => { setPage(page + 1); last.current = null; scrollTo(0, 0); }}><ChevronRight /></Btn></span></div>}
    </div>
  );
}

function VideoEditor({ id, onClose, onSaved }: { id: string; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState<any>(id === "new" ? { kind: "lecture", topics: [], status: "published" } : null); const [busy, setBusy] = useState(false); const [dirty, setDirty] = useState(false);
  useEffect(() => { if (id !== "new") api(`/api/admin/videos/${id}`).then((r) => setV({ ...r, date: r.date?.slice(0, 10) || "", url: r.youtube_id ? `https://www.youtube.com/watch?v=${r.youtube_id}` : r.url })).catch((e) => toast(e.message, true)); }, [id]);
  if (!v) return <Sheet width="max-w-2xl" title="Opening…" onClose={onClose}><Loading /></Sheet>;
  const set = (k: string, x: any) => { setDirty(true); setV((p: any) => ({ ...p, [k]: x })); };
  const leave = async () => { if (dirty && !(await ask("Leave without saving? The changes to this video would be lost.", "Leave"))) return; onClose(); }; const y = yid(v.url || v.youtube_id || "");
  const save = async () => { if (!v.title?.trim()) return toast("Please give a title.", true); setBusy(true); try { const body = { ...v, youtube_id: y || null }; if (id === "new") await api("/api/admin/videos", "POST", body); else await api(`/api/admin/videos/${id}`, "PATCH", body); toast("Saved."); onSaved(); onClose(); } catch (e: any) { toast(e.message, true); } finally { setBusy(false); } };
  return (
    <Sheet width="max-w-2xl" title={id === "new" ? "New video" : v.title} onClose={leave} actions={<Btn size="sm" kind="primary" busy={busy} onClick={save}>Save</Btn>}>
      <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-2.5 text-[12.5px] text-zinc-600">{v.status === "published" ? "On the website" : "Hidden"}<Switch on={v.status === "published"} onChange={(x) => set("status", x ? "published" : "draft")} label="On the website" /></div>
      <div className="space-y-5 p-5">
        <div className="aspect-video overflow-hidden rounded-lg bg-zinc-100">{y ? <iframe src={`https://www.youtube-nocookie.com/embed/${y}`} className="h-full w-full" title="Video" allowFullScreen /> : <div className="flex h-full items-center justify-center text-zinc-400"><Play className="size-8" /></div>}</div>
        <Field label="YouTube link"><Input value={v.url || ""} onChange={(e) => set("url", e.target.value)} placeholder="https://www.youtube.com/watch?v=… or a Shorts link" /></Field>
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]"><Field label="Title"><Input value={v.title || ""} onChange={(e) => set("title", e.target.value)} /></Field><Field label="Kind"><Select value={v.kind} onChange={(e) => set("kind", e.target.value)}>{VIDEO_KINDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field></div>
        <div className="grid gap-4 sm:grid-cols-4"><Field label="Date"><Input type="date" value={v.date || ""} onChange={(e) => set("date", e.target.value)} /></Field><Field label="Or year"><Input type="number" value={v.year || ""} onChange={(e) => set("year", e.target.value)} /></Field><Field label="Place"><Input value={v.place || ""} onChange={(e) => set("place", e.target.value)} /></Field><Field label="Country"><Input value={v.country || ""} onChange={(e) => set("country", e.target.value)} /></Field></div>
        <div className="grid gap-4 sm:grid-cols-3"><Field label="Type" hint="Lecture, Darśana, Festival…"><Input value={v.type || ""} onChange={(e) => set("type", e.target.value)} /></Field><Field label="Verse" hint="e.g. SB 1.2.6"><Input value={v.scripture || ""} onChange={(e) => set("scripture", e.target.value)} /></Field><Field label="Length"><Input value={durText(v.duration_sec)} onChange={(e) => set("duration_sec", parseDur(e.target.value))} placeholder="12:30" /></Field></div>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Series"><Input value={v.series || ""} onChange={(e) => set("series", e.target.value)} /></Field><Field label="Language"><Input value={v.language || ""} onChange={(e) => set("language", e.target.value)} /></Field></div>
        <Field label="Same lecture in the audio archive" hint="Links the video to its audio recording and transcription."><LecturePicker value={v.audio_id} label={v.audio_title} onChange={(id, t) => { setDirty(true); setV((p: any) => ({ ...p, audio_id: id, audio_title: t })); }} /></Field>
        <Field label="Topics"><TopicsInput value={v.topics || []} onChange={(x) => set("topics", x)} /></Field>
        <Field label="Description"><Textarea value={v.description || ""} onChange={(e) => set("description", e.target.value)} /></Field>
        {id !== "new" && <div className="flex justify-between border-t border-zinc-200 pt-4">{y && <a href={`https://www.youtube.com/watch?v=${y}`} target="_blank" className="flex items-center gap-1 text-[12.5px] text-zinc-600"><ExternalLink className="size-4" />Open on YouTube</a>}<Btn size="sm" kind="danger" onClick={async () => { if (!(await ask("Delete this video? It waits in Recently deleted for 60 days. A video of a linked playlist comes back the next night; to keep it away, hide it."))) return; try { await api(`/api/admin/videos/${id}`, "DELETE"); onSaved(); onClose(); } catch (e: any) { toast(e.message, true); } }}><Trash2 />Delete</Btn></div>}
      </div>
    </Sheet>
  );
}

type LastRun = { at: string; playlists: number; failed: string[]; added: number; hidden: number; back: number; error: string | null };
const many = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
/** What the last nightly update did, in one line. */
function LastUpdate({ r }: { r: LastRun }) {
  const did = [r.added ? `${many(r.added, "new video")} added` : "no new videos", r.hidden && `${many(r.hidden, "video")} no longer on YouTube hidden`, r.back && `${many(r.back, "video")} back on YouTube shown again`].filter(Boolean).join(", ");
  const bad = r.failed.length > 0 || !!r.error;
  return (
    <div className="flex items-start gap-2 border-b border-zinc-100 px-4 py-2.5 text-[12.5px] leading-relaxed text-zinc-600">
      {bad ? <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" /> : <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" />}
      <p>Last nightly update {new Date(r.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}: {many(r.playlists, "playlist")} checked, {did}.{r.failed.length > 0 && ` Not updated, to be tried again tonight: ${r.failed.join(", ")}.`}{r.error && ` ${r.error}`}</p>
    </div>
  );
}

/** All the places videos come from: as many channels and playlists as needed, plus single links. */
function Sources() {
  const [d, setD] = useState<{ sources: any[]; hasKey: boolean; envKey: boolean; last?: LastRun | null } | null>(null); const [text, setText] = useState(""); const [kind, setKind] = useState(""); const [busy, setBusy] = useState(""); const [kindOf, setKindOf] = useState<any>(null);
  const [log, setLog] = useState<{ url?: string; ok: boolean; note: string }[]>([]);
  const [secs, setSecs] = useState<{ id: string; name: string }[]>([]);
  const load = () => { api("/api/admin/videos/sources").then(setD).catch((e) => toast(e.message, true)); api<{ sections: { id: string; name: string }[] }>("/api/admin/videos/sections").then((r) => setSecs(r.sections)).catch(() => {}); }; useEffect(() => { load(); }, []);
  const lines = text.split(/[\n\s,]+/).map((x) => x.trim()).filter(Boolean);
  const add = async () => { setBusy("add"); try { const r = await api<{ results: { url: string; ok: boolean; note: string; source?: string; }[] }>("/api/admin/videos/sources", "POST", { urls: lines, kind: kind || null }); setLog(r.results); setText(""); load(); const ids = r.results.filter((x) => x.source).map((x) => ({ id: x.source!, name: x.note.split(": ").slice(1).join(": ") || x.url })); watchSources(ids, load); } catch (e: any) { toast(e.message, true); } finally { setBusy(""); } };
  // The website fetches in the background, with its progress in the corner; the page can be used, or closed, meanwhile.
  const sync = (id: string) => fetchSources((d?.sources || []).filter((s) => s.kind === "playlist" && (id === "all" || s.id === id)).map((s) => ({ id: s.id, name: s.name || s.url })), load);
  const total = d?.sources.reduce((a, s) => a + (s.kind === "playlist" ? s.videos || 0 : 0), 0) || 0; const [pick, setPick] = useState<{ id: string; name: string } | null>(null);
  const [help, setHelp] = useState(false); const act = (p: Promise<any>, m?: string) => p.then(() => { if (m) toast(m); load(); }).catch((e) => toast(e.message, true)); const SRC = "/api/admin/videos/sources", SEC = "/api/admin/videos/sections";
  return (
    <div className="space-y-5">
      <FetchPanel onDone={load} />
      {pick && <ChannelPlaylists channel={pick} sections={secs} onClose={() => setPick(null)} onAdded={load} />}
      <Card className="p-5">
        <p className="text-[14px] font-semibold">Add from YouTube</p>
        <p className="mt-0.5 text-[12.5px] text-zinc-500">Paste playlist, channel or video links, one in each line. Everything in a playlist comes in by itself, also later.</p>
        <Textarea rows={3} aria-label="YouTube links" value={text} onChange={(e) => setText(e.target.value)} placeholder="https://www.youtube.com/playlist?list=…" className="mt-3" />
        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
          <Select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value)} className="!w-auto"><option value="">Kind: from each title</option>{VIDEO_KINDS.map(([k, l]) => <option key={k} value={k}>All are: {l}</option>)}</Select>
          <Btn kind="primary" busy={busy === "add"} disabled={!lines.length} onClick={add}><Plus />Add {lines.length > 1 ? `${lines.length} links` : ""}</Btn>
        </div>
        {log.length > 0 && <ul className="mt-3 space-y-1.5 rounded-lg bg-[#fdfaf7] p-3 text-[12.5px]">{log.map((l, i) => <li key={i} className={cn("flex items-start gap-2 break-words", l.ok ? "text-zinc-700" : "text-red-700")}>{l.ok ? <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0" />}<span className="min-w-0">{l.note}{l.url && !l.ok ? <span className="block break-all text-zinc-400">{l.url}</span> : null}</span></li>)}</ul>}
      </Card>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-5 py-3"><p className="text-[14px] font-semibold">Playlists & channels <span className="ml-1 text-[12.5px] font-normal text-zinc-500">{d ? `${d.sources.length}, ${total.toLocaleString("en")} videos` : ""}</span></p>{d && d.sources.some((s) => s.kind === "playlist") && <Btn size="sm" onClick={() => sync("all")} title="Matches every playlist with YouTube now"><RefreshCw />Update all now</Btn>}</div>
        {d?.last && <LastUpdate r={d.last} />}
        {!d ? <Loading /> : d.sources.length ? <div className="divide-y divide-zinc-100">{d.sources.map((s, si) => {
          const up = (u: Record<string, any>, m?: string) => act(api(SRC, "POST", { update: { id: s.id, ...u } }), m); const list = s.kind === "playlist"; const name = s.name || s.url;
          const move = (dir: number) => { const ids = d.sources.map((x) => x.id); const j = si + dir; [ids[si], ids[j]] = [ids[j], ids[si]]; act(api(SRC, "POST", { order: ids })); };
          const away = s.videos - s.missing - s.shown;
          return (
          <div key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
            {s.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.avatar} alt="" className={cn("shrink-0 object-cover", list ? "aspect-video w-[72px] rounded-lg" : "mx-3 size-12 rounded-full", s.hidden && "opacity-50")} /> : <span className="flex aspect-video w-[72px] shrink-0 items-center justify-center rounded-lg bg-zinc-100"><Youtube className="size-4 text-zinc-500" /></span>}
            <div className="min-w-0 flex-1 basis-52"><p className={cn("truncate text-[13.5px] font-medium", s.hidden && "text-zinc-500")} title={name}>{name}</p>
              <p className="text-[12px] leading-relaxed text-zinc-500">{list ? [`${s.shown} ${s.shown === 1 ? "video" : "videos"} live`, s.missing > 0 && `${s.missing} still coming`, away > 0 && `${away} hidden here`, s.note && leftOut(s.note), s.sync_state ? "being fetched" : s.last_synced_at ? `updated ${new Date(s.last_synced_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "not fetched yet"].filter(Boolean).join(" · ") : "Channel, a link for visitors"}{s.default_kind ? ` · ${VIDEO_KINDS.find(([k]) => k === s.default_kind)?.[1] || ""}` : ""}</p>
              {s.sync_error && <p className="mt-0.5 flex items-start gap-1.5 text-[12px] text-red-700"><AlertTriangle className="mt-0.5 size-3.5 shrink-0" />{s.sync_error}</p>}</div>
            <Select aria-label={`Section for ${name}`} title="The section of the Videos page it appears in" value={s.section_id || ""} onChange={(e) => { const to = e.target.value; api(SEC, "POST", to ? { attach: { id: to, source: s.id } } : { detach: { source: s.id } }).then(() => { load(); if (to && list) watchSources([{ id: s.id, name: s.name }], load); }).catch((x) => toast(x.message, true)); }} className="!w-[170px] !text-[12.5px]"><option value="">In no section</option>{secs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
            {list ? <Btn size="sm" className="w-[92px]" onClick={() => sync(s.id)} title="Match it with YouTube now">{s.sync_state ? "Continue" : "Update"}</Btn> : <Btn size="sm" className="w-[92px]" onClick={() => setPick({ id: s.id, name })} title="Choose playlists of this channel">Playlists</Btn>}
            <Switch on={!s.hidden} onChange={(v) => up({ hidden: !v }, v ? "Shown on the website." : "Hidden from the website.")} label={s.hidden ? `${name} is hidden. Click to show` : `${name} is shown. Click to hide`} />
            <MenuButton size="icon" label={<MoreHorizontal />} items={[
              { label: "Rename", icon: Pencil, on: async () => { const v = await askText("Name on the website", s.name || ""); if (v !== null && v.trim() !== (s.name || "")) up({ name: v.trim() }, "Renamed."); } },
              { label: "Kind of its videos", hint: s.default_kind ? VIDEO_KINDS.find(([k]) => k === s.default_kind)?.[1] : "Decided from each title", icon: Tag, on: () => setKindOf(s) },
              ...(si > 0 ? [{ label: "Move up", icon: ArrowUp, on: () => move(-1) }] : []), ...(si < d.sources.length - 1 ? [{ label: "Move down", icon: ArrowDown, on: () => move(1) }] : []),
              { label: "Get its picture again", icon: RefreshCw, on: () => act(api(SRC, "POST", { refreshMeta: s.id }), "Picture and description are up to date.") },
              { label: "Open on YouTube", icon: ExternalLink, on: () => { window.open(list ? `https://www.youtube.com/playlist?list=${s.ref}` : `https://www.youtube.com/channel/${s.ref}`, "_blank"); } },
              { label: list ? "Stop following" : "Remove", hint: "Its videos stay", icon: Trash2, danger: true, on: async () => { if (await ask(`Remove “${name}”? Its videos stay on the website, but new ones will not come in.`)) act(api(SRC, "DELETE", { id: s.id }), "Removed."); } }]} />
          </div>); })}</div> : <p className="p-8 text-center text-[13px] text-zinc-500">None yet. Paste the first link above.</p>}
      </Card>
      {kindOf && <Modal title={`Kind of the videos in “${kindOf.name || kindOf.url}”`} onClose={() => setKindOf(null)}><div className="grid gap-1.5 sm:grid-cols-2">{([["", "Decide from each title"], ...VIDEO_KINDS] as [string, string][]).map(([k, l]) => <button key={k} onClick={() => { act(api(SRC, "POST", { update: { id: kindOf.id, default_kind: k } }), "Kind saved."); setKindOf(null); }} className={cn("flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-[13px]", (kindOf.default_kind || "") === k ? "border-[#853500] bg-[#fdf6f0] font-medium" : "border-zinc-200 hover:border-zinc-300")}>{l}{(kindOf.default_kind || "") === k && <Check className="size-4 text-[#853500]" />}</button>)}</div></Modal>}
      <div className="flex flex-wrap gap-2">
        <Btn size="sm" onClick={() => setHelp(!help)}><ChevronDown className={cn("transition", help && "rotate-180")} />How updating works</Btn>
        {!d?.envKey && <Btn size="sm" onClick={async () => { const k = await askText(d?.hasKey ? "New YouTube key. Leave it empty to remove the saved one." : "YouTube key. It is free, from Google Cloud, YouTube Data API v3."); if (k === null || (!k.trim() && !d?.hasKey)) return; if (!k.trim() && !(await ask("Remove the saved YouTube key? Playlists still update, but without dates and descriptions."))) return; act(api(SRC, "POST", { key: k.trim() }), k.trim() ? "Key saved." : "Key removed."); }}><KeyRound />YouTube key {d?.hasKey ? <Badge tone="green">Saved</Badge> : <Badge tone="outline">Not set</Badge>}</Btn>}
      </div>
      {help && <Card className="grid gap-x-8 gap-y-4 p-5 text-[12.5px] leading-relaxed text-zinc-600 sm:grid-cols-2">{[["Every night", "Each playlist is matched with YouTube. New videos come in, removed ones leave, and changed titles and order follow."], ["Private or deleted videos", "They are hidden by themselves, and shown again if they return on YouTube."], ["To keep a video off the website", "Hide it with its switch. A deleted video of a playlist comes back the next night, a hidden one stays hidden."], ["Your corrections", "Titles, dates and places you change here are never overwritten. A video in two playlists is kept once."], ["Channels", "A channel is a link for visitors. To bring in its videos, press Playlists beside it and choose."], ["YouTube key", "With it every video also gets its date, description and exact length, and long playlists come in complete."]].map(([a, b]) => <p key={a}><b className="block font-medium text-zinc-900">{a}</b>{b}</p>)}</Card>}
    </div>
  );
}
