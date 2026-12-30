"use client";
/* The picture shelf: the library page, and the hook the picture chooser shares with it. Small copies are shown, never the full files. */
import { useCallback, useEffect, useRef, useState } from "react";
import { Copy, Download, FileText, Images, Music, Sparkles, Trash2, Upload } from "lucide-react";
import { Btn, Empty, Field, Input, Modal, PageHeader, SearchBox, api, ask, cn, toast } from "./ui";
import { uploadPictures } from "./upload-picture";

export type Pic = { id: string; filename: string; mime: string; size: number; alt: string; created_at: string };
export const thumb = (m: Pic) => (/svg|gif/.test(m.mime) ? `/api/media/${m.id}` : `/api/media/${m.id}?w=320`);
export const isPic = (m: Pic) => m.mime.startsWith("image/");
const kb = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);

export function usePictures() {
  const [rows, setRows] = useState<Pic[] | null>(null); const [total, setTotal] = useState(0); const [q, setQ] = useState(""); const [page, setPage] = useState(1); const [step, setStep] = useState(""); const seen = useRef(0);
  const get = useCallback(async (p: number, text: string) => { const me = ++seen.current; try { const r = await api<{ rows: Pic[]; total: number }>(`/api/admin/media?page=${p}&q=${encodeURIComponent(text)}`); if (me !== seen.current) return; setRows((x) => (p === 1 ? r.rows : [...(x || []), ...r.rows.filter((n) => !x?.some((y) => y.id === n.id))])); if (p === 1 || r.rows.length) setTotal(r.total); setPage(p); } catch (e: any) { toast(e.message, true); setRows((x) => x || []); } }, []);
  useEffect(() => { const t = setTimeout(() => get(1, q), q ? 250 : 0); return () => clearTimeout(t); }, [q, get]);
  const upload = async (list: FileList | File[] | null) => {
    const files = Array.from(list || []); if (!files.length) return [];
    setStep(files.length > 1 ? `Uploading 1 of ${files.length}` : "Uploading"); const r = await uploadPictures(files, (d, a) => setStep(a > 1 ? `Uploading ${Math.min(d + 1, a)} of ${a}` : "Uploading")); setStep("");
    if (r.bad.length) toast(r.bad.length === 1 ? r.bad[0] : `${r.bad.length} could not be uploaded. ${r.bad[0]}`, true); else if (files.length > 1) toast(`${r.ok.length} pictures uploaded.`);
    if (q) setQ(""); else await get(1, ""); return r.ok;
  };
  return { rows, setRows, total, q, setQ, upload, step, more: rows && rows.length < total ? () => get(page + 1, q) : null, reload: () => get(1, q) };
}
/** Dropping files anywhere on it uploads them. */
export function Drop({ onFiles, children, className = "" }: { onFiles: (f: FileList) => void; children: React.ReactNode; className?: string }) {
  const [on, setOn] = useState(false);
  return <div className={cn("relative rounded-xl", on && "outline-2 outline-dashed outline-offset-4 outline-[#853500]", className)} onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOn(true); } }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOn(false); }} onDrop={(e) => { if (!e.dataTransfer.files.length) return; e.preventDefault(); setOn(false); onFiles(e.dataTransfer.files); }}>{children}</div>;
}

export function MediaLibrary() {
  const p = usePictures(); const file = useRef<HTMLInputElement>(null); const [open, setOpen] = useState<Pic | null>(null); const [sel, setSel] = useState<string[]>([]);
  const remove = async (ids: string[]) => {
    if (!(await ask(`Delete ${ids.length === 1 ? "this picture" : `${ids.length} pictures`}? Where it is used, an empty space will show. You can bring it back from Recently deleted for 60 days.`))) return;
    try { for (const id of ids) await api(`/api/admin/media/${id}`, "DELETE"); toast(ids.length === 1 ? "Deleted." : `${ids.length} deleted.`); } catch (e: any) { toast(e.message, true); } setSel([]); setOpen(null); p.reload();
  };
  return (
    <Drop onFiles={p.upload}>
      <PageHeader icon={Images} title="Pictures & files" description="Everything uploaded, to use on any page. Drop pictures anywhere here. Large photos are made web-sized by themselves.">
        <a href="/admin/media/create"><Btn><Sparkles />Create a picture</Btn></a><Btn kind="primary" busy={!!p.step} onClick={() => file.current?.click()}><Upload />{p.step || "Upload pictures"}</Btn></PageHeader>
      <input ref={file} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => { p.upload(e.target.files); e.target.value = ""; }} />
      <div className="mb-4 flex flex-wrap items-center gap-2"><SearchBox value={p.q} onChange={p.setQ} placeholder="Search by description or file name" className="min-w-[220px] flex-1" />{sel.length > 0 ? <><span className="text-[13px] font-medium">{sel.length} ticked</span><Btn kind="danger" onClick={() => remove(sel)}><Trash2 />Delete</Btn><Btn onClick={() => setSel([])}>Untick</Btn></> : p.rows && <span className="text-[12.5px] text-zinc-500">{p.total.toLocaleString("en")} in all</span>}</div>
      {!p.rows ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{Array.from({ length: 12 }, (_, i) => <span key={i} className="aspect-square animate-pulse rounded-xl bg-zinc-100" />)}</div> : !p.rows.length ? <Empty icon={Images} title={p.q ? "Nothing matches" : "No pictures yet"} text={p.q ? "Try another word." : "Upload the first ones, or drop them here."} /> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">{p.rows.map((m) => (
          <div key={m.id} className={cn("group relative aspect-square overflow-hidden rounded-xl bg-[#f6f3f0] ring-1 ring-zinc-200/80", sel.includes(m.id) && "!ring-2 !ring-[#853500]")}>
            <button onClick={() => setOpen(m)} title={m.alt || m.filename} className="block h-full w-full">{isPic(m) ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={thumb(m)} alt={m.alt} loading="lazy" decoding="async" className="h-full w-full object-contain" /> : <span className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-[12px] text-zinc-600">{m.mime.startsWith("audio") ? <Music className="size-6 text-zinc-400" /> : <FileText className="size-6 text-zinc-400" />}<span className="line-clamp-2 break-all">{m.filename}</span></span>}</button>
            <input type="checkbox" aria-label={`Tick ${m.alt || m.filename}`} checked={sel.includes(m.id)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, m.id] : s.filter((x) => x !== m.id)))} className={cn("absolute left-2 top-2 size-4", !sel.length && "opacity-0 focus:opacity-100 group-hover:opacity-100 max-lg:opacity-100")} />
          </div>))}</div>)}
      {p.more && <div className="mt-6 flex justify-center"><Btn onClick={p.more}>Show more</Btn></div>}
      {open && <Modal wide title={open.alt || open.filename} onClose={() => setOpen(null)}>
        <div className="grid gap-6 sm:grid-cols-[1.4fr_1fr]"><div className="flex max-h-[62vh] items-center justify-center rounded-xl bg-[#f6f3f0]">{isPic(open) ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/api/media/${open.id}`} alt={open.alt} className="max-h-[62vh] max-w-full rounded-xl object-contain" /> : <FileText className="my-20 size-12 text-zinc-300" />}</div>
          <div className="space-y-4"><Field label="What it shows" hint="Read aloud to people who cannot see it, and used by search."><Input key={open.id} defaultValue={open.alt} placeholder="e.g. Śrīla Gurudeva giving class, Gadei Giri" onBlur={async (e) => { const v = e.target.value; if (v === open.alt) return; try { await api(`/api/admin/media/${open.id}`, "PATCH", { alt: v }); p.setRows((r) => r && r.map((x) => (x.id === open.id ? { ...x, alt: v } : x))); toast("Saved."); } catch (er: any) { toast(er.message, true); } }} /></Field>
            <dl className="space-y-1.5 text-[12.5px] text-zinc-500">{[["File", open.filename], ["Size", kb(open.size)], ["Uploaded", new Date(open.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })]].map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-16 shrink-0">{k}</dt><dd className="min-w-0 break-all text-zinc-800">{v}</dd></div>)}</dl>
            <div className="flex flex-wrap gap-2"><Btn size="sm" onClick={() => navigator.clipboard.writeText(`/api/media/${open.id}`).then(() => toast("Address copied."), () => toast("The browser did not allow copying.", true))}><Copy />Copy address</Btn><a href={`/api/media/${open.id}`} download={open.filename}><Btn size="sm"><Download />Download</Btn></a><Btn size="sm" kind="danger" onClick={() => remove([open.id])}><Trash2 />Delete</Btn></div></div></div></Modal>}
    </Drop>
  );
}
