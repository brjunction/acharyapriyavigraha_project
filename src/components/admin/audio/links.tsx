"use client";
/* Many recordings at once, from links: paste, look through, add. */
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, Link2, Loader2 } from "lucide-react";
import { AUDIO_KINDS, AUDIO_LANGS, durText, fold, isSong } from "@/lib/content/text";
import { Btn, Field, Input, Modal, SearchBox, Select, Switch, Textarea, api, ask, cn, toast } from "../ui";
import { Combo } from "./parts";

type Row = { url: string; name: string; title: string; date: string | null; date_note: string | null; place: string | null; duration_sec: number | null; exists: boolean; as: string | null; on: boolean; state?: "ok" | "bad"; note?: string } & Record<string, any>;

export function LinksImport({ songs, onClose, onDone, series: given = "" }: { songs: boolean; onClose: () => void; onDone: () => void; series?: string }) {
  const [text, setText] = useState(""); const [rows, setRows] = useState<Row[] | null>(null); const [notes, setNotes] = useState<string[]>([]); const [busy, setBusy] = useState(""); const [q, setQ] = useState(""); const [done, setDone] = useState(0); const stop = useRef(false); const alive = useRef(true);
  const [type, setType] = useState(songs ? "Kīrtana" : "Lecture"); const [language, setLanguage] = useState(""); const [series, setSeries] = useState(given); const [place, setPlace] = useState(""); const [live, setLive] = useState(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop.current = true; }; }, []);
  const read = async () => {
    setBusy("read"); try { const r = await api<{ rows: Row[]; notes: string[] }>("/api/admin/audios/links", "POST", { read: text }); setNotes(r.notes); if (!r.rows.length) { if (!r.notes.length) toast("No recordings were found behind these links.", true); } else { const l = r.rows.map((x) => ({ ...x, on: !x.exists })); setRows(l); lengths(l); } } catch (e: any) { toast(e.message, true); } finally { setBusy(""); }
  };
  // the length is read from each MP3 by this browser, a few at a time, while the list is being looked through
  const lengths = async (l: Row[]) => {
    const todo = l.filter((r) => !r.duration_sec && !r.exists).slice(0, 300); let i = 0;
    const one = (url: string) => new Promise<number>((done) => { const a = new Audio(); a.preload = "metadata"; const end = (n: number) => { clearTimeout(t); a.removeAttribute("src"); a.load(); done(n); }; const t = setTimeout(() => end(0), 12000); a.onloadedmetadata = () => end(isFinite(a.duration) ? Math.round(a.duration) : 0); a.onerror = () => end(-1); a.src = url; });
    const run = async () => { while (i < todo.length && alive.current) { const r = todo[i++]; const n = await one(r.url); if (alive.current && n) edit(r.url, n > 0 ? { duration_sec: n } : { silent: true }); } }; await Promise.all([run(), run(), run(), run()]);
  };
  const edit = (url: string, p: Partial<Row>) => setRows((o) => o && o.map((r) => (r.url === url ? { ...r, ...p } : r)));
  const shown = useMemo(() => (rows || []).filter((r) => !q || fold(`${r.name} ${r.title} ${r.place || ""}`).includes(fold(q))), [rows, q]);
  const free = shown.filter((r) => !r.exists && r.state !== "ok"); const chosen = (rows || []).filter((r) => r.on && !r.exists && r.state !== "ok"); const allOn = free.length > 0 && free.every((r) => r.on);
  const kind = songs ? (fold(type).startsWith("bhaj") ? "bhajan" : "kirtan") : AUDIO_KINDS.find(([k, l]) => !isSong(k) && fold(l) === fold(type))?.[0] || "other";
  const add = async () => {
    stop.current = false; setBusy("add"); let n = 0; const todo = [...chosen];
    for (let i = 0; i < todo.length && !stop.current; i += 25) {
      const part = todo.slice(i, i + 25);
      try { const r = await api<{ results: { url: string; ok: boolean; note?: string }[] }>("/api/admin/audios/links", "POST", { add: { rows: part, set: { kind, type, language, series: series.trim(), place, status: live ? "published" : "draft" } } }); n += r.results.filter((x) => x.ok).length; setRows((o) => o && o.map((x) => { const y = r.results.find((z) => z.url === x.url); return y ? { ...x, state: y.ok ? "ok" : "bad", note: y.note } : x; })); setDone(n); }
      catch (e: any) { setRows((o) => o && o.map((x) => (part.some((p) => p.url === x.url) ? { ...x, state: "bad", note: e.message } : x))); }
    }
    if (n) { onDone(); toast(`${n} ${n === 1 ? "recording" : "recordings"} added.`); } if (alive.current) setBusy("");
  };
  const close = async () => { if (busy === "add") { if (!(await ask("Stop adding? What was added so far stays.", "Stop"))) return; } else if (rows && chosen.length && !done && !(await ask("Close without adding these recordings?", "Close"))) return; onClose(); };
  const cell = "h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 hover:border-zinc-200 focus:border-[#b5764c] focus:bg-white focus:outline-none disabled:hover:border-transparent";
  return (
    <Modal wide title={rows ? `${rows.length} ${rows.length === 1 ? "recording" : "recordings"} found` : songs ? "Add many kīrtanas from links" : "Add many recordings from links"} onClose={close}>
      {!rows ? <>
        <Textarea autoFocus rows={8} value={text} onChange={(e) => setText(e.target.value)} aria-label="Links" placeholder={"Paste links here, one in each line"} className="!text-[13.5px]" />
        {notes.length > 0 && <Notes notes={notes} />}
        <div className="mt-4 grid gap-3 text-[12.5px] leading-relaxed text-zinc-600 sm:grid-cols-3">{[["A folder of ISKCON Desire Tree", "Open the folder on audio.iskcondesiretree.com and copy its address. Every MP3 inside is found."], ["An Archive.org collection", "Copy the address of its page, archive.org/details/…"], ["Single MP3 links", "One in each line. You may write the title before the link."]].map(([a, b]) => <p key={a} className="rounded-lg bg-[#fdfaf7] p-3"><b className="block font-medium text-zinc-900">{a}</b>{b}</p>)}</div>
        <p className="mt-3 text-[12px] text-zinc-500">The sound stays where it is; the website keeps the link. You can look through everything before it is added.</p>
        <div className="mt-5 flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn kind="primary" busy={busy === "read"} disabled={!text.trim()} onClick={read}><Link2 />{busy === "read" ? "Reading the links…" : "Read the links"}</Btn></div>
      </> : <>
        <div className="grid gap-3 rounded-xl bg-[#fdfaf7] p-4 sm:grid-cols-4">
          <Field label="Type for all"><Select value={type} onChange={(e) => setType(e.target.value)}>{AUDIO_KINDS.filter(([k]) => isSong(k) === songs).map(([k, l]) => <option key={k}>{l}</option>)}</Select></Field>
          <Field label="Series or cassette"><Combo kind="series" value={series} onChange={setSeries} placeholder="None" /></Field>
          <Field label="Language"><Select value={language} onChange={(e) => setLanguage(e.target.value)}><option value="">Not set</option>{AUDIO_LANGS.map((l) => <option key={l}>{l}</option>)}</Select></Field>
          <Field label="Place, where none is known"><Combo kind="place" value={place} onChange={setPlace} placeholder="Leave empty" /></Field>
        </div>
        {notes.length > 0 && <Notes notes={notes} />}
        <div className="mt-4 flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={allOn} disabled={!free.length} onChange={() => setRows((o) => o && o.map((r) => (free.some((f) => f.url === r.url) ? { ...r, on: !allOn } : r)))} />{q ? "These" : "All"}</label><SearchBox value={q} onChange={setQ} placeholder="Find in this list" className="min-w-[180px] flex-1" /><span className="text-[12.5px] text-zinc-500">{chosen.length} chosen{rows.some((r) => r.exists) ? `, ${rows.filter((r) => r.exists).length} already on the website` : ""}</span></div>
        <div className="mt-2 max-h-[42vh] overflow-auto rounded-xl border border-zinc-200 text-[13px]"><div className="min-w-[680px] divide-y divide-zinc-100">
          <div className="sticky top-0 z-10 grid grid-cols-[28px_minmax(0,1fr)_132px_132px_58px] gap-2 bg-white px-3 py-2 text-[12px] text-zinc-500"><span /><span className="px-2">Title</span><span className="px-2">Date</span><span className="px-2">Place</span><span className="text-right">Length</span></div>
          {shown.slice(0, 400).map((r) => <div key={r.url} className={cn("grid grid-cols-[28px_minmax(0,1fr)_132px_132px_58px] items-center gap-2 px-3 py-1", r.exists && "opacity-55")}>
            <span>{r.state === "ok" ? <Check className="size-4 text-emerald-600" /> : r.state === "bad" ? <span title={r.note}><AlertTriangle className="size-4 text-red-600" /></span> : <input type="checkbox" aria-label={`Tick ${r.title}`} disabled={r.exists} checked={r.on && !r.exists} onChange={(e) => edit(r.url, { on: e.target.checked })} />}</span>
            <span className="min-w-0"><input value={r.title} aria-label="Title" disabled={r.exists || r.state === "ok"} onChange={(e) => edit(r.url, { title: e.target.value })} className={cn(cell, "font-medium")} /><span className={cn("block truncate px-2 text-[11.5px]", r.state === "bad" || r.silent ? "text-red-700" : "text-zinc-400")} title={r.url}>{r.state === "bad" ? r.note : r.exists ? `Already here as “${r.as}”` : r.silent ? "This link did not play when tried" : r.name}</span></span>
            <input value={r.date || r.date_note || ""} aria-label="Date" placeholder="Unknown" disabled={r.exists} onChange={(e) => { const v = e.target.value; edit(r.url, /^\d{4}-\d{2}-\d{2}$/.test(v.trim()) ? { date: v.trim(), date_note: null } : { date: null, date_note: v || null }); }} className={cell} />
            <input value={r.place || ""} aria-label="Place" placeholder={place || "Unknown"} disabled={r.exists} onChange={(e) => edit(r.url, { place: e.target.value || null })} className={cell} />
            <span className="text-right tabular-nums text-zinc-500">{durText(r.duration_sec)}</span></div>)}
          {shown.length > 400 && <p className="p-3 text-center text-[12.5px] text-zinc-500">The first 400 are shown. All ticked ones will be added; use the search to see others.</p>}</div></div>
        <div className="mt-5 flex flex-wrap items-center gap-3"><Btn disabled={!!busy} onClick={() => { setRows(null); setNotes([]); setDone(0); }}><ArrowLeft />Other links</Btn>
          <label className="ml-auto flex items-center gap-2.5 text-[13px]"><Switch on={live} onChange={setLive} label="Show on the website at once" />Show on the website at once</label>
          {busy === "add" ? <Btn onClick={() => { stop.current = true; }}><Loader2 className="animate-spin" />Stop, {done} added</Btn> : !chosen.length && done ? <Btn kind="primary" onClick={onClose}><CheckCircle2 />Done, {done} added</Btn> : <Btn kind="primary" disabled={!chosen.length} onClick={add}>Add {chosen.length} {chosen.length === 1 ? "recording" : "recordings"}</Btn>}</div>
      </>}
    </Modal>
  );
}
const Notes = ({ notes }: { notes: string[] }) => <ul className="mt-3 space-y-1 rounded-lg border border-amber-200 bg-amber-50/60 px-4 py-3 text-[12.5px] text-amber-900">{notes.map((n) => <li key={n} className="break-words">{n}</li>)}</ul>;
