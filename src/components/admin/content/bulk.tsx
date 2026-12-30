"use client";
/* Tick many items in any Studio list, then publish, unpublish or delete them together.
   useTicks() keeps what is ticked; <TickBar> shows the actions while anything is ticked; <DraftsButton> publishes every draft at once. */
import { useState } from "react";
import { Eye, EyeOff, Trash2, X } from "lucide-react";
import { Btn, api, toast, ask } from "../ui";
export { Tick } from "./book-bulk";

export function useTicks() {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const tick = (ids: string[], v: boolean) => setSel((x) => { const y = new Set(x); ids.forEach((i) => (v ? y.add(i) : y.delete(i))); return y; });
  return { sel, ids: [...sel], has: (id: string) => sel.has(id), tick, clear: () => setSel(new Set()) };
}

const run = async (body: object) => api<{ n: number }>("/api/admin/bulk", "POST", body);

export function TickBar({ kind, word, ids, total, onAll, onClear, onDone, note, children }: { kind: string; word: [string, string]; ids: string[]; total: number; onAll: () => void; onClear: () => void; onDone: () => void; note?: string; children?: React.ReactNode }) {
  const [busy, setBusy] = useState("");
  if (!ids.length) return null;
  const w = (n: number) => (n === 1 ? word[0] : word[1]);
  const go = async (op: string, msg: (n: number) => string) => {
    setBusy(op);
    try { const r = await run({ kind, op, ids }); toast(msg(r.n)); onClear(); onDone(); } catch (e: any) { toast(e.message, true); } finally { setBusy(""); }
  };
  return (
    <div className="sticky top-[60px] z-20 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#e7d3c4] bg-[#fdf6f0] px-3 py-2 shadow-[0_8px_24px_-14px_rgba(40,20,5,.3)] lg:top-2">
      <p className="mr-1 text-[13px] font-medium tabular-nums">{ids.length} {w(ids.length)} ticked</p>
      {ids.length < total && <button onClick={onAll} className="text-[12.5px] text-zinc-500 underline-offset-2 hover:text-zinc-900 hover:underline">Tick all {total}</button>}
      <span className="mx-1 hidden h-5 w-px bg-zinc-200 sm:block" />
      <Btn size="sm" busy={busy === "publish"} onClick={() => go("publish", (n) => `${n} ${w(n)} on the website.`)}><Eye />Make live</Btn>
      <Btn size="sm" busy={busy === "hide"} onClick={() => go("hide", (n) => `${n} ${w(n)} hidden.`)}><EyeOff />Hide</Btn>
      <Btn size="sm" busy={busy === "delete"} className="text-red-700 hover:bg-red-50" onClick={async () => { if (!(await ask(`Delete ${ids.length} ${w(ids.length)}? They wait in Recently deleted for 60 days.`))) return; go("delete", (n) => `${n} ${w(n)} deleted.`); }}><Trash2 />Delete</Btn>
      {children}
      {note && <span className="text-[12px] text-zinc-500">{note}</span>}
      <button onClick={onClear} aria-label="Untick all" title="Untick all" className="ml-auto rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800"><X className="size-4" /></button>
    </div>);
}

/** “Publish all N drafts” — shown only while there are drafts. */
export function DraftsButton({ kind, n, word, extra, onDone }: { kind: string; n: number; word: string; extra?: object; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  if (!n) return null;
  return <Btn size="sm" busy={busy} onClick={async () => { if (!(await ask(`Publish all ${n} draft ${word} now? They appear on the website at once.`))) return; setBusy(true); try { const r = await run({ kind, op: "publish", drafts: true, ...extra }); toast(`${r.n} published.`); onDone(); } catch (e: any) { toast(e.message, true); } finally { setBusy(false); } }}><Eye />{n === 1 ? "Publish the draft" : `Publish all ${n} drafts`}</Btn>;
}
