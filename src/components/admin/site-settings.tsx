"use client";
/* Studio → Site settings: what stands in the footer, on the Contact page and in search results. */
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, MapPin, Plus, Settings, Trash2 } from "lucide-react";
import type { SiteDetails, Temple } from "@/lib/site-details";
import { AiSettings } from "./ai-settings";
import { Btn, Card, Field, Input, Loading, PageHeader, Textarea, api, ask, toast } from "./ui";

export function SettingsAdmin() {
  const [s, setS] = useState<SiteDetails | null>(null); const [dirty, setDirty] = useState(false); const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ site: SiteDetails }>("/api/admin/settings").then((r) => setS(r.site)).catch((e) => toast(e.message, true)); }, []);
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h); }, [dirty]);
  const set = (p: Partial<SiteDetails>) => { setS((o) => o && { ...o, ...p }); setDirty(true); };
  const save = async () => { setBusy(true); try { await api("/api/admin/settings", "PUT", { site: s }); setDirty(false); toast("Saved. The website shows it now."); } catch (e: any) { toast(e.message, true); } setBusy(false); };
  const temple = (i: number, p: Partial<Temple>) => set({ temples: s!.temples.map((t, j) => (j === i ? { ...t, ...p } : t)) });
  const move = (i: number, d: number) => { const t = [...s!.temples]; const j = i + d; if (j < 0 || j >= t.length) return; [t[i], t[j]] = [t[j], t[i]]; set({ temples: t }); };
  const line = (k: "email" | "phone" | "whatsapp" | "instagram" | "facebook" | "youtube", label: string, ph: string, hint?: string) => <Field label={label} hint={hint}><Input value={s![k]} onChange={(e) => set({ [k]: e.target.value })} placeholder={ph} /></Field>;
  return (
    <div className="max-w-3xl">
      <PageHeader icon={Settings} title="Site settings" description="Contact details, temples and the line shown in search results."><a href="/about/contact" target="_blank"><Btn><ExternalLink />Contact page</Btn></a><Btn kind="primary" busy={busy} disabled={!dirty} onClick={save}>Save</Btn></PageHeader>
      {!s ? <Card><Loading /></Card> : <div className="space-y-5">
        <Card className="p-5"><h2 className="text-[14.5px] font-semibold">How to reach us</h2><p className="mb-4 text-[12.5px] text-zinc-500">Shown in the footer and on the Contact page.</p>
          <div className="grid gap-4 sm:grid-cols-2">{line("email", "Email", "name@example.org")}{line("phone", "Phone", "+91 …")}{line("whatsapp", "WhatsApp group", "https://chat.whatsapp.com/…")}{line("youtube", "YouTube", "https://www.youtube.com/@…")}{line("instagram", "Instagram", "https://www.instagram.com/…", "Leave a link empty to take it off the website.")}{line("facebook", "Facebook", "https://www.facebook.com/…")}</div></Card>
        <Card className="p-5"><div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="text-[14.5px] font-semibold">Temples and places</h2><p className="text-[12.5px] text-zinc-500">In this order in the footer. The first four are also on the Contact page.</p></div><Btn size="sm" onClick={() => set({ temples: [...s.temples, { name: "", href: "", lines: [] }] })}><Plus />Add a place</Btn></div>
          <div className="divide-y divide-zinc-100">{s.temples.map((t, i) => <div key={i} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"><MapPin className="mt-2.5 size-4 shrink-0 text-[#853500]" />
            <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[1fr_1.4fr]"><div className="space-y-2"><Input aria-label="Name" value={t.name} onChange={(e) => temple(i, { name: e.target.value })} placeholder="Name" className="font-medium" /><Input aria-label="Its page" value={t.href} onChange={(e) => temple(i, { href: e.target.value })} placeholder="Its page, e.g. /gurudeva/…" className="!text-[12.5px] text-zinc-600" /></div><Textarea aria-label="Address" rows={3} value={t.lines.join("\n")} onChange={(e) => temple(i, { lines: e.target.value.split("\n") })} placeholder="Address, one line under another" /></div>
            <div className="flex flex-col"><button aria-label="Move up" disabled={!i} onClick={() => move(i, -1)} className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"><ArrowUp className="size-4" /></button><button aria-label="Move down" disabled={i === s.temples.length - 1} onClick={() => move(i, 1)} className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-30"><ArrowDown className="size-4" /></button><button aria-label="Remove" onClick={async () => { if (!t.name || (await ask(`Remove “${t.name}” from the footer? Its own page stays.`))) set({ temples: s.temples.filter((_, j) => j !== i) }); }} className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-700"><Trash2 className="size-4" /></button></div></div>)}</div></Card>
        <Card className="p-5"><h2 className="mb-4 text-[14.5px] font-semibold">In Google and other search</h2><Field label="Description of the website" hint={`${s.description.length} letters. About 150 is best. Used where a page has no description of its own.`}><Textarea rows={3} value={s.description} onChange={(e) => set({ description: e.target.value })} /></Field></Card>
        <AiSettings />
      </div>}
    </div>
  );
}
