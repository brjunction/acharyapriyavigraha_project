"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Trash2, Undo2 } from "lucide-react";
import { Btn, Card, Empty, Loading, PageHeader, SearchBox, Select, api, ask, toast, cn } from "./ui";
import { COLLECTIONS } from "@/lib/archive/config";

type R = { id: string; entity: string; title: string | null; kind: string | null; collection: string | null; created_at: string; by: string | null };
const NAME: Record<string, string> = { audios: "Audio lecture", videos: "Video", articles: "Article", excerpts: "Quote", books: "Book", book_nodes: "Book chapter", magazines: "Magazine", magazine_issues: "Magazine issue", diary_entries: "Diary page", life_events: "Life timeline", life_eras: "Life chapter", calendar_events: "Calendar day", announcements: "Announcement", media: "Picture", pages: "Page", db_rows: "Table row" };
const what = (r: R) => (r.entity === "archive_items" ? COLLECTIONS[r.collection || ""]?.label || "Archive" : r.entity === "audios" && r.kind === "kirtan" ? "Kīrtana" : r.entity === "audios" && r.kind === "bhajan" ? "Bhajana" : NAME[r.entity] || "Item");
const when = (d: string) => { const n = Math.floor((Date.now() - +new Date(d)) / 86400000); return n < 1 ? "Today, " + new Date(d).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : n === 1 ? "Yesterday" : `${n} days ago`; };

export function TrashPanel() {
  const [rows, setRows] = useState<R[] | null>(null); const [sel, setSel] = useState<string[]>([]); const [q, setQ] = useState(""); const [k, setK] = useState(""); const [busy, setBusy] = useState("");
  const load = useCallback(() => api<R[]>("/api/admin/trash").then((r) => { setRows(r); setSel([]); }).catch((e) => { toast(e.message, true); setRows((x) => x || []); }), []);
  useEffect(() => { load(); }, [load]);
  const kinds = useMemo(() => [...new Set((rows || []).map(what))].sort(), [rows]);
  const shown = (rows || []).filter((r) => (!k || what(r) === k) && (!q || (r.title || "").toLowerCase().includes(q.toLowerCase())));
  const back = async (ids: string[]) => { setBusy(ids[0]); try { const r = await api<{ n: number; not: number }>("/api/admin/trash", "POST", { ids }); toast(r.not ? `${r.n} brought back. ${r.not} could not be: the same item is already there.` : r.n === 1 ? "Brought back, just as it was." : `${r.n} items brought back.`); await load(); } catch (e: any) { toast(e.message, true); } setBusy(""); };
  const gone = async (ids?: string[]) => { if (!(await ask(ids ? `Delete ${ids.length === 1 ? "this" : `these ${ids.length}`} for good? This cannot be undone.` : "Empty everything here for good? This cannot be undone.", ids ? "Delete for good" : "Empty it"))) return; try { await api("/api/admin/trash", "DELETE", ids ? { ids } : { all: true }); await load(); } catch (e: any) { toast(e.message, true); } };
  return (
    <div>
      <PageHeader icon={Trash2} title="Recently deleted" description="Whatever is deleted in the Studio waits here for 60 days and can be brought back just as it was.">{!!rows?.length && <Btn kind="danger" onClick={() => gone()}>Empty all</Btn>}</PageHeader>
      {rows && !rows.length ? <Empty icon={Trash2} title="Nothing has been deleted" text="If something is deleted by mistake, you will find it here." /> : <>
        <div className="mb-3 flex flex-wrap items-center gap-2"><SearchBox value={q} onChange={setQ} placeholder="Search what was deleted" className="min-w-[200px] flex-1" />{kinds.length > 1 && <Select className="!w-auto" aria-label="Kind" value={k} onChange={(e) => setK(e.target.value)}><option value="">All kinds</option>{kinds.map((x) => <option key={x}>{x}</option>)}</Select>}
          {sel.length > 0 && <><Btn kind="primary" busy={!!busy} onClick={() => back(sel)}><Undo2 />Bring back {sel.length}</Btn><Btn kind="danger" onClick={() => gone(sel)}>Delete for good</Btn></>}</div>
        <Card className="overflow-hidden">{!rows ? <Loading /> : <div className="divide-y divide-zinc-100">{shown.map((r) => <div key={r.id} className={cn("flex items-center gap-3 px-4 py-3", sel.includes(r.id) && "bg-[#fdf8f4]")}><input type="checkbox" aria-label={`Tick ${r.title}`} checked={sel.includes(r.id)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, r.id] : s.filter((x) => x !== r.id)))} /><div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-medium">{r.title || "Untitled"}</p><p className="truncate text-[12px] text-zinc-500">{[what(r), when(r.created_at), r.by && `by ${r.by}`].filter(Boolean).join(" · ")}</p></div><Btn size="sm" busy={busy === r.id} onClick={() => back([r.id])}><Undo2 />Bring back</Btn></div>)}{!shown.length && <p className="p-8 text-center text-[13px] text-zinc-500">Nothing matches.</p>}</div>}</Card></>}
    </div>
  );
}
