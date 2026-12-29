"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Send } from "lucide-react";

/** A devotee sends an offering or a memory. It waits in the Studio (Suggestions) and is never published by itself. */
export function OfferForm({ kind }: { kind: "offering" | "memory" }) {
  const [f, setF] = useState({ name: "", role: "", email: "", text: "", website: "" }); const [state, setState] = useState<"" | "busy" | "done">(""), [err, setErr] = useState(""); const t0 = useRef(0);
  useEffect(() => { t0.current = Date.now(); }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setState("busy");
    try { const r = await fetch("/api/suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ about: kind, name: f.role ? `${f.name} (${f.role})` : f.name, email: f.email, text: f.text, website: f.website, t: Date.now() - t0.current }) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "It could not be sent. Please try again."); setState("done"); }
    catch (x: any) { setErr(x.message); setState(""); }
  };
  const field = "h-11 w-full rounded-xl border border-[#e0d0b2] bg-white px-3.5 text-[14px] text-ink outline-none transition placeholder:text-ink-3 focus:border-[#853500]";
  const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-[12.5px] font-medium text-ink-2">{children}</span>;
  if (state === "done") return <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl bg-white p-8 text-center"><span className="flex size-12 items-center justify-center rounded-full bg-[#f7ecd9] text-[#853500]"><Check size={22} /></span><p className="mt-4 text-[17px] font-medium text-ink">Your words have been received</p><p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-ink-2">They will be read first, and then placed here with your name.</p></div>;
  return (
    <form onSubmit={send} className="space-y-4 rounded-2xl bg-white p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-2"><label className="block">{L({ children: "Your name" })}<input required maxLength={80} value={f.name} onChange={set("name")} autoComplete="name" className={field} /></label><label className="block">{L({ children: "Who you are" })}<input maxLength={38} value={f.role} onChange={set("role")} placeholder="For example, disciple" className={field} /></label></div>
      <label className="block">{L({ children: kind === "offering" ? "Your offering" : "Your memory" })}<textarea required minLength={20} maxLength={20000} rows={7} value={f.text} onChange={set("text")} className={`${field} h-auto py-3 leading-relaxed`} /></label>
      <label className="block">{L({ children: "Email, only so that we can reply (optional)" })}<input type="email" maxLength={200} value={f.email} onChange={set("email")} autoComplete="email" className={field} /></label>
      <input tabIndex={-1} aria-hidden autoComplete="off" value={f.website} onChange={set("website")} className="absolute -left-[9999px] size-px" />
      {err && <p role="alert" className="text-[13.5px] text-[#b3261e]">{err}</p>}
      <button disabled={state === "busy"} className="inline-flex h-11 items-center gap-2 rounded-full bg-[#853500] px-6 text-[14px] font-medium text-white transition hover:bg-[#6b2a00] disabled:opacity-60"><Send size={15} />{state === "busy" ? "Sending" : "Send"}</button>
    </form>
  );
}
