"use client";
/* Studio → Videos: choose which playlists of a channel to bring in, without copying links one by one. */
import { useEffect, useState } from "react";
import { Check, Search } from "lucide-react";
import { Btn, Input, Modal, Select, api, toast, cn } from "../ui";
import { watchSources } from "./fetch-runner";

type P = { ref: string; name: string; count: number; image: string | null; here: boolean };
export function ChannelPlaylists({ channel, sections, onClose, onAdded }: { channel: { id: string; name: string }; sections: { id: string; name: string }[]; onClose: () => void; onAdded: () => void }) {
  const [list, setList] = useState<P[] | null>(null); const [error, setError] = useState(""); const [sel, setSel] = useState<Set<string>>(new Set()); const [q, setQ] = useState(""); const [sec, setSec] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ playlists: P[] }>(`/api/admin/videos/sources?playlistsOf=${channel.id}`).then((r) => setList(r.playlists)).catch((e) => setError(e.message)); }, [channel.id]);
  const shown = (list || []).filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase())); const free = shown.filter((p) => !p.here); const all = free.length > 0 && free.every((p) => sel.has(p.ref));
  const flip = (refs: string[], on: boolean) => setSel((s) => { const n = new Set(s); refs.forEach((r) => (on ? n.add(r) : n.delete(r))); return n; });
  const add = async () => {
    setBusy(true);
    try {
      const picked = (list || []).filter((p) => sel.has(p.ref));
      const r = await api<{ results: { ok: boolean; note: string; source?: string }[] }>("/api/admin/videos/sources", "POST", { urls: picked.map((p) => `https://www.youtube.com/playlist?list=${p.ref}`), section_id: sec || null });
      const bad = r.results.filter((x) => !x.ok); if (bad.length) toast(bad[0].note, true);
      watchSources(r.results.flatMap((x, i) => (x.source ? [{ id: x.source, name: picked[i]?.name }] : [])), onAdded); onAdded(); onClose();
    } catch (e: any) { toast(e.message, true); setBusy(false); }
  };
  return (
    <Modal wide title={`Playlists of ${channel.name.trim()}`} description="Tick the ones to bring in. They then follow YouTube every night." onClose={onClose}>
      {error ? <p className="rounded-md bg-red-50 p-3 text-[13px] text-red-700">{error}</p> : !list ? <div className="grid gap-2 sm:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-100" />)}</div> : !list.length ? <p className="text-[13px] text-zinc-500">This channel has no public playlists.</p> : <>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1"><Search className="absolute left-2.5 top-2.5 size-4 text-zinc-400" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Find among ${list.length} playlists`} className="pl-8" /></div>
          {free.length > 0 && <label className="flex cursor-pointer items-center gap-2 text-[13px]"><input type="checkbox" checked={all} onChange={() => flip(free.map((p) => p.ref), !all)} className="size-4 accent-zinc-900" />Tick all</label>}
        </div>
        <div className="grid max-h-[52vh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {shown.map((p) => (
            <label key={p.ref} className={cn("flex items-center gap-3 rounded-lg border p-2 transition", p.here ? "border-zinc-100 bg-zinc-50" : sel.has(p.ref) ? "cursor-pointer border-zinc-900 ring-1 ring-zinc-900" : "cursor-pointer border-zinc-200 hover:border-zinc-400")}>
              {p.here ? <Check className="size-4 shrink-0 text-emerald-600" /> : <input type="checkbox" checked={sel.has(p.ref)} onChange={(e) => flip([p.ref], e.target.checked)} className="size-4 shrink-0 accent-zinc-900" />}
              {p.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image} alt="" loading="lazy" className="aspect-video w-20 shrink-0 rounded-md object-cover" /> : <span className="aspect-video w-20 shrink-0 rounded-md bg-zinc-100" />}
              <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[13px] font-medium leading-snug">{p.name}</span><span className="text-[11.5px] text-zinc-500">{p.count} {p.count === 1 ? "video" : "videos"}{p.here ? " · already in the Studio" : ""}</span></span>
            </label>))}
          {!shown.length && <p className="text-[13px] text-zinc-500">No playlist has this name.</p>}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-zinc-100 pt-4">
          <label className="flex items-center gap-2 text-[13px] text-zinc-600">Show them in<Select value={sec} onChange={(e) => setSec(e.target.value)} className="!w-60"><option value="">No section yet</option>{sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></label>
          <Btn kind="primary" busy={busy} disabled={!sel.size} onClick={add}>{sel.size ? `Bring in ${sel.size} ${sel.size === 1 ? "playlist" : "playlists"}` : "Bring in"}</Btn>
        </div></>}
    </Modal>
  );
}
