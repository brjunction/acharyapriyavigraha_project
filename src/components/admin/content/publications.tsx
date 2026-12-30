"use client";
import { useCallback, useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { Btn, Input, Modal, Select, api, ask, toast } from "../ui";

type P = { name: string; used: number };
let kept: P[] | null = null; const watch = new Set<(p: P[]) => void>();
const load = async () => { kept = await api<P[]>("/api/admin/vocab?kind=publication"); watch.forEach((f) => f(kept!)); };
function usePublications() {
  const [list, setList] = useState<P[]>(kept || []);
  useEffect(() => { watch.add(setList); load().catch((e) => toast(e.message, true)); return () => { watch.delete(setList); }; }, []);
  return list;
}
const add = async (name: string) => {
  const r = await api<{ name: string; existed: boolean }>("/api/admin/vocab", "POST", { kind: "publication", name }); await load();
  toast(r.existed ? `Already in the list as “${r.name}”.` : `“${r.name}” added to the list.`); return r.name;
};

/** The publication of a book: chosen from the list. A new one is first added to the list, then chosen. */
export function PublicationSelect({ value, onChange }: { value?: string | null; onChange: (v: string) => void }) {
  const list = usePublications(); const [nw, setNw] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const save = async () => { if (!nw?.trim() || busy) return; setBusy(true); try { onChange(await add(nw)); setNw(null); } catch (e: any) { toast(e.message, true); } setBusy(false); };
  if (nw !== null) return (
    <span className="flex flex-wrap gap-1.5"><Input autoFocus className="basis-full" value={nw} placeholder="Name of the publication" aria-label="Name of the new publication" onChange={(e) => setNw(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); save(); } if (e.key === "Escape") { e.stopPropagation(); setNw(null); } }} />
      <Btn kind="primary" size="sm" busy={busy} disabled={!nw.trim()} onClick={save}><Check />Add to the list</Btn><Btn size="sm" onClick={() => setNw(null)}>Cancel</Btn></span>);
  return (
    <Select value={value || ""} onChange={(e) => (e.target.value === "__new" ? setNw("") : onChange(e.target.value))}>
      <option value="">None</option>{value && !list.some((p) => p.name === value) && <option value={value}>{value}</option>}{list.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}<option value="__new">Add a new publication…</option>
    </Select>);
}

/** The list itself: rename one everywhere, join two that are the same, add, or take away one that is not used. */
export function PublicationsManager({ onClose }: { onClose: () => void }) {
  const list = usePublications(); const [edit, setEdit] = useState<{ from: string; to: string } | null>(null); const [nw, setNw] = useState(""); const [busy, setBusy] = useState("");
  const go = useCallback(async (key: string, f: () => Promise<unknown>) => { setBusy(key); try { await f(); await load(); } catch (e: any) { toast(e.message, true); } setBusy(""); }, []);
  const change = async (from: string, to: string) => { const t = to.replace(/\s+/g, " ").trim(); if (!t || t === from) { setEdit(null); return; } const other = list.find((p) => p.name === t); if (other && !(await ask(`Join “${from}” with “${t}”? Everything under the first name goes under the second.`, "Join"))) return;
    go(from, async () => { await api("/api/admin/vocab", "PATCH", { kind: "publication", from, to: t }); setEdit(null); toast(other ? `Joined under “${t}”.` : "Renamed everywhere."); }); };
  return (
    <Modal wide title="Publications" description="Books and magazines choose their publication from this list. A new name here is changed everywhere it is used." onClose={onClose}>
      <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">{list.map((p) => (
        <li key={p.name} className="flex flex-wrap items-center gap-2 px-3 py-2">
          {edit?.from === p.name ? <><Input autoFocus className="min-w-[200px] flex-1" value={edit.to} aria-label={`New name of ${p.name}`} onChange={(e) => setEdit({ ...edit, to: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") change(p.name, edit.to); if (e.key === "Escape") { e.stopPropagation(); setEdit(null); } }} /><Btn kind="primary" size="sm" busy={busy === p.name} onClick={() => change(p.name, edit.to)}>Save</Btn><Btn size="sm" onClick={() => setEdit(null)}>Cancel</Btn></>
            : <><span className="min-w-[200px] flex-1 text-[13.5px]">{p.name}<span className="ml-2 text-[12px] text-zinc-400">{p.used ? `used ${p.used} ${p.used === 1 ? "time" : "times"}` : "not used"}</span></span>
              {list.length > 1 && <Select value="" className="!h-8 !w-[150px]" aria-label={`Join ${p.name} with another`} onChange={(e) => e.target.value && change(p.name, e.target.value)}><option value="">Join with…</option>{list.filter((x) => x.name !== p.name).map((x) => <option key={x.name} value={x.name}>{x.name}</option>)}</Select>}
              <Btn size="icon" onClick={() => setEdit({ from: p.name, to: p.name })} aria-label={`Rename ${p.name}`} title="Rename"><Pencil /></Btn>
              <Btn size="icon" disabled={p.used > 0} busy={busy === p.name} onClick={() => go(p.name, () => api("/api/admin/vocab", "DELETE", { kind: "publication", name: p.name }))} aria-label={`Take ${p.name} out of the list`} title={p.used ? "In use: join it with another instead" : "Take out of the list"}><Trash2 /></Btn></>}
        </li>))}</ul>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (nw.trim()) go("new", async () => { await add(nw); setNw(""); }); }}><Input value={nw} onChange={(e) => setNw(e.target.value)} placeholder="A new publication" aria-label="A new publication" /><Btn type="submit" busy={busy === "new"} disabled={!nw.trim()}><Plus />Add</Btn></form>
      <div className="mt-4 flex justify-end"><Btn kind="primary" onClick={onClose}>Done</Btn></div>
    </Modal>);
}
