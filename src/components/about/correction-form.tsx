"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Send } from "lucide-react";
/** A visitor's correction. It waits in the Studio, under Suggestions, and changes nothing by itself. */
export function CorrectionForm() {
  const [f, setF] = useState({ page: "", text: "", name: "", email: "", website: "" }); const [state, setState] = useState<"" | "busy" | "done">(""), [err, setErr] = useState(""); const t0 = useRef(0);
  useEffect(() => { t0.current = Date.now(); }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setState("busy");
    try { const r = await fetch("/api/suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ about: "other", text: `Where: ${f.page}\n\n${f.text}`, name: f.name, email: f.email, website: f.website, t: Date.now() - t0.current }) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "It could not be sent. Please try again."); setState("done"); }
    catch (x) { setErr((x as Error).message); setState(""); }
  };
  const field = "h-11 w-full rounded-xl border border-[#e0d0b2] bg-white px-3.5 text-[14.5px] text-ink outline-none transition placeholder:text-ink-3 focus:border-[#853500] focus:ring-4 focus:ring-[#853500]/10"; const label = "mb-1.5 block text-[13px] font-medium text-ink-2";
  if (state === "done") return <div role="status" className="rounded-2xl bg-[#fbf3e6] px-6 py-12 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-full bg-white text-[#853500]"><Check size={22} /></span><p className="mt-4 text-[18px] font-semibold text-ink">Thank you, your correction has arrived</p><p className="mt-1.5 text-[14.5px] text-ink-2">It will be compared with the source before anything is changed.</p></div>;
  return (
    <form onSubmit={send} className="space-y-5 rounded-2xl bg-[#fbf3e6] p-5 sm:p-7">
      <label className="block"><span className={label}>Which page, lecture or book is it?</span><input required maxLength={200} value={f.page} onChange={set("page")} placeholder="Its title is enough" className={field} /></label>
      <label className="block"><span className={label}>What should be corrected?</span><textarea required minLength={3} maxLength={4500} rows={6} value={f.text} onChange={set("text")} className={`${field} h-auto py-3 leading-relaxed`} /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className={label}>Your name (optional)</span><input maxLength={80} value={f.name} onChange={set("name")} autoComplete="name" className={field} /></label><label className="block"><span className={label}>Your email, only for a reply (optional)</span><input type="email" maxLength={200} value={f.email} onChange={set("email")} autoComplete="email" className={field} /></label></div>
      <input tabIndex={-1} aria-hidden autoComplete="off" value={f.website} onChange={set("website")} className="absolute -left-[9999px] size-px" />
      {err && <p role="alert" className="text-[14px] text-[#b3261e]">{err}</p>}
      <button disabled={state === "busy"} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00] disabled:opacity-60"><Send size={16} />{state === "busy" ? "Sending" : "Send the correction"}</button>
    </form>
  );
}
