"use client";
import { useRef, useState } from "react";
import { Check, Images, Upload } from "lucide-react";
import { Btn, Modal, SearchBox, cn } from "./ui";
import { Drop, isPic, thumb, usePictures, type Pic } from "./pictures";

/** Choose from the library, or upload. A fresh upload is chosen by itself, so one more click puts it in place. */
export function MediaPicker({ onPick, onClose, multiple }: { onPick: (items: { url: string; alt: string }[]) => void; onClose: () => void; multiple?: boolean }) {
  const p = usePictures(); const [sel, setSel] = useState<Pic[]>([]); const file = useRef<HTMLInputElement>(null); const pics = (p.rows || []).filter(isPic);
  const upload = async (f: FileList | null) => { const ok = await p.upload(f); const fresh = ok.map((x) => ({ id: x.id, filename: "", mime: "image/", size: 0, alt: "", created_at: "" })); if (fresh.length) setSel((s) => (multiple ? [...s, ...fresh] : fresh.slice(-1))); };
  const toggle = (m: Pic) => setSel((s) => (s.some((x) => x.id === m.id) ? s.filter((x) => x.id !== m.id) : multiple ? [...s, m] : [m]));
  const use = (l: Pic[]) => { if (!l.length) return; onPick(l.map((m) => ({ url: `/api/media/${m.id}`, alt: m.alt || "" }))); onClose(); };
  return (
    <Modal title={multiple ? "Choose pictures" : "Choose a picture"} onClose={onClose} wide>
      <Drop onFiles={upload}>
        <div className="mb-4 flex flex-wrap items-center gap-2"><SearchBox value={p.q} onChange={p.setQ} placeholder="Search the pictures" className="min-w-[180px] flex-1" /><Btn kind="primary" busy={!!p.step} onClick={() => file.current?.click()}><Upload />{p.step || "Upload from this device"}</Btn></div>
        <input ref={file} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        <div className="max-h-[54vh] min-h-[220px] overflow-y-auto p-0.5"><div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {pics.map((m) => { const n = sel.findIndex((x) => x.id === m.id); return (
            <button key={m.id} type="button" title={m.alt || m.filename} aria-pressed={n >= 0} onClick={() => toggle(m)} onDoubleClick={() => use([m])} className={cn("relative aspect-square overflow-hidden rounded-lg bg-[#f6f3f0] ring-1 ring-zinc-200", n >= 0 ? "!ring-[3px] !ring-[#853500]" : "hover:ring-2 hover:ring-zinc-300")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}<img src={thumb(m)} alt={m.alt} loading="lazy" decoding="async" className="h-full w-full object-contain" />
              {n >= 0 && <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-[#853500] text-[11px] font-semibold text-white">{multiple ? n + 1 : <Check className="size-3.5" />}</span>}</button>); })}
          {!p.rows && Array.from({ length: 12 }, (_, i) => <span key={i} className="aspect-square animate-pulse rounded-lg bg-zinc-100" />)}</div>
          {p.rows && !pics.length && <div className="flex flex-col items-center py-14 text-center"><Images className="size-7 text-zinc-300" /><p className="mt-3 text-[13px] text-zinc-500">{p.q ? "Nothing matches." : "No pictures yet. Upload one, or drop it here."}</p></div>}
          {p.more && <div className="flex justify-center py-4"><Btn size="sm" onClick={p.more}>Show more</Btn></div>}</div>
      </Drop>
      <div className="mt-5 flex items-center justify-end gap-2"><span className="mr-auto text-[12.5px] text-zinc-500">{sel.length ? `${sel.length} chosen` : ""}</span><Btn onClick={onClose}>Cancel</Btn><Btn kind="primary" disabled={!sel.length} onClick={() => use(sel)}>{sel.length > 1 ? `Use ${sel.length} pictures` : "Use this picture"}</Btn></div>
    </Modal>
  );
}
