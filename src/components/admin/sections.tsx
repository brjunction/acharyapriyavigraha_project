"use client";
import { isProtected } from "@/lib/protected";
import { useCallback, useEffect, useState } from "react";
import { KeyRound, Megaphone, MoreHorizontal, Plus, Power, Trash2, UsersRound } from "lucide-react";
import { Badge, Btn, Card, Empty, Field, Input, Loading, MenuButton, Modal, PageHeader, Select, Switch, Textarea, api, toast, ask, askText, useLink } from "./ui";

const KINDS = [["notice", "Notice"], ["event", "Event"], ["new", "New on the site"], ["urgent", "Important"]];
const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "");
export function Announcements() {
  const [rows, setRows] = useState<any[] | null>(null); const [ed, setEd] = useState<any | null>(null); const [busy, setBusy] = useState(false);
  const load = useCallback(() => api<any[]>("/api/admin/announcements").then(setRows).catch((e) => toast(e.message, true)), []);
  useEffect(() => { load(); }, [load]);
  const open = (r?: any) => setEd(r ? { ...r, starts_at: r.starts_at?.slice(0, 10) || "", ends_at: r.ends_at?.slice(0, 10) || "" } : { title: "", body: "", kind: "notice", active: true });
  useLink((id) => { if (id === "new") open(); else if (id) api<any[]>("/api/admin/announcements").then((l) => { const r = l.find((x) => x.id === id); if (r) open(r); }).catch(() => {}); });
  const save = async () => { if (!ed.title?.trim()) return toast("Please give a title.", true); setBusy(true); try { if (ed.id) await api(`/api/admin/announcements/${ed.id}`, "PATCH", ed); else await api("/api/admin/announcements", "POST", ed); setEd(null); load(); toast("Saved."); } catch (e: any) { toast(e.message, true); } setBusy(false); };
  const flip = async (r: any, active: boolean) => { setRows((l) => l && l.map((x) => (x.id === r.id ? { ...x, active } : x))); try { await api(`/api/admin/announcements/${r.id}`, "PATCH", { ...r, active }); } catch (e: any) { toast(e.message, true); load(); } };
  const del = async (r: any) => { if (!(await ask(`Delete “${r.title}”? It waits in Recently deleted for 60 days.`))) return; try { await api(`/api/admin/announcements/${r.id}`, "DELETE"); setEd(null); load(); } catch (e: any) { toast(e.message, true); } };
  const set = (k: string, v: any) => setEd({ ...ed, [k]: v });
  return (
    <div>
      <PageHeader icon={Megaphone} title="Announcements" description="A short notice each visitor sees once. If several are on, the newest is shown."><Btn kind="primary" onClick={() => open()}><Plus />New announcement</Btn></PageHeader>
      {!rows ? <Card><Loading rows={3} /></Card> : !rows.length ? <Empty icon={Megaphone} title="No announcements" text="For a festival, a new book, or anything every visitor should know."><Btn kind="primary" onClick={() => open()}><Plus />New announcement</Btn></Empty> : <Card className="divide-y divide-zinc-100">{rows.map((r) => (
        <div key={r.id} className="flex items-center gap-4 px-4 py-3 hover:bg-[#fdfaf7]"><button className="min-w-0 flex-1 text-left" onClick={() => open(r)}><span className="flex items-center gap-2"><span className="truncate text-[13.5px] font-medium">{r.title}</span><Badge tone={r.kind === "urgent" ? "amber" : "neutral"}>{KINDS.find(([k]) => k === r.kind)?.[1] || r.kind}</Badge></span><span className="block truncate text-[12px] text-zinc-500">{[r.starts_at && `From ${day(r.starts_at)}`, r.ends_at && `until ${day(r.ends_at)}`, r.body].filter(Boolean).join(", ")}</span></button>
          <Switch on={!!r.active} onChange={(v) => flip(r, v)} label={r.active ? "Showing. Click to turn off" : "Off. Click to show"} /></div>))}</Card>}
      {ed && <Modal guard title={ed.id ? "Edit announcement" : "New announcement"} onClose={() => setEd(null)}><div className="space-y-4">
        <Field label="Title"><Input autoFocus value={ed.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Message"><Textarea value={ed.body || ""} onChange={(e) => set("body", e.target.value)} /></Field>
        <Field label="Kind"><Select value={ed.kind} onChange={(e) => set("kind", e.target.value)}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
        <div className="grid grid-cols-2 gap-3"><Field label={ed.kind === "event" ? "The day it begins" : "Show from"}><Input type="date" value={ed.starts_at || ""} onChange={(e) => set("starts_at", e.target.value)} /></Field><Field label={ed.kind === "event" ? "The day it ends (optional)" : "Show until"}><Input type="date" value={ed.ends_at || ""} onChange={(e) => set("ends_at", e.target.value)} /></Field></div>
        <div className="grid grid-cols-2 gap-3"><Field label="Button words (optional)"><Input value={ed.cta_label || ""} onChange={(e) => set("cta_label", e.target.value)} placeholder="Read more" /></Field><Field label="Button goes to"><Input value={ed.cta_url || ""} onChange={(e) => set("cta_url", e.target.value)} placeholder="/page or https://" /></Field></div>
        <div className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 text-[13px] font-medium">Show it<Switch on={!!ed.active} onChange={(v) => set("active", v)} label="Show it" /></div>
        <div className="flex items-center gap-2">{ed.id && <Btn kind="danger" onClick={() => del(ed)}><Trash2 />Delete</Btn>}<span className="flex-1" /><Btn onClick={() => setEd(null)}>Cancel</Btn><Btn kind="primary" busy={busy} onClick={save}>Save</Btn></div></div></Modal>}
    </div>
  );
}

const ROLES = [["owner", "Owner", "Everything"], ["admin", "Admin", "People and settings too"], ["editor", "Editor", "Can publish anything"], ["contributor", "Contributor", "Can write, but not publish"], ["viewer", "Viewer", "Can only look"]];
export function UsersAdmin() {
  const [rows, setRows] = useState<any[] | null>(null); const [nw, setNw] = useState<any | null>(null); const [busy, setBusy] = useState(false);
  const load = useCallback(() => api<any[]>("/api/admin/users").then(setRows).catch((e) => toast(e.message, true)), []);
  useEffect(() => { load(); }, [load]);
  const patch = (id: string, b: any, m = "Saved.") => api(`/api/admin/users/${id}`, "PATCH", b).then(() => { toast(m); load(); }).catch((e) => { toast(e.message, true); load(); });
  const add = async () => { setBusy(true); try { await api("/api/admin/users", "POST", nw); setNw(null); load(); toast("Added. They can sign in now with this email and password."); } catch (e: any) { toast(e.message, true); } setBusy(false); };
  return (
    <div>
      <PageHeader icon={UsersRound} title="People" description="Who can sign in to the Studio, and what each may do."><Btn kind="primary" onClick={() => setNw({ name: "", email: "", password: "", role: "editor" })}><Plus />Add a person</Btn></PageHeader>
      <Card>{!rows ? <Loading rows={3} /> : <div className="divide-y divide-zinc-100">{rows.map((u) => (
        <div key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f3e4d8] text-[13px] font-semibold text-[#6d2b00]">{(u.name || u.email)[0]?.toUpperCase()}</span><div className="min-w-0 flex-1 basis-40"><p className="truncate text-[13.5px] font-medium">{u.name || u.email}{!u.active && <Badge className="ml-2">Cannot sign in</Badge>}</p><p className="truncate text-[12px] text-zinc-500">{u.email}</p></div>
          {isProtected(u.email) ? <span className="px-3 text-[12.5px] text-zinc-500">Developer, everything</span> : <Select aria-label={`Role of ${u.name || u.email}`} className="!w-[270px]" value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })}>{ROLES.map(([v, l, h]) => <option key={v} value={v}>{l}: {h.toLowerCase()}</option>)}</Select>}
          <MenuButton size="icon" label={<MoreHorizontal />} items={[{ label: "New password", hint: "At least 8 characters", icon: KeyRound, on: async () => { const p = await askText(`New password for ${u.name || u.email}`); if (p) patch(u.id, { password: p }, "The password is changed. Tell it to them privately."); } }, ...(isProtected(u.email) ? [] : [{ label: u.active ? "Stop their access" : "Give access again", hint: u.active ? "They can no longer sign in. Nothing is deleted" : undefined, icon: Power, danger: u.active, on: async () => { if (!u.active || (await ask(`Stop access for ${u.name || u.email}? Nothing they wrote is deleted.`, "Stop access"))) patch(u.id, { active: !u.active }); } }])]} /></div>))}</div>}</Card>
      {nw && <Modal guard title="Add a person" onClose={() => setNw(null)}><div className="space-y-4">
        <Field label="Name"><Input autoFocus value={nw.name} onChange={(e) => setNw({ ...nw, name: e.target.value })} /></Field>
        <Field label="Email"><Input type="email" value={nw.email} onChange={(e) => setNw({ ...nw, email: e.target.value })} /></Field>
        <Field label="First password" hint="At least 8 characters. They can change it after signing in."><Input value={nw.password} onChange={(e) => setNw({ ...nw, password: e.target.value })} autoComplete="new-password" /></Field>
        <div className="grid gap-1.5"><span className="text-[12.5px] font-medium">What they may do</span>{ROLES.map(([v, l, h]) => <button key={v} type="button" onClick={() => setNw({ ...nw, role: v })} aria-pressed={nw.role === v} className={`flex items-baseline gap-2 rounded-lg border px-3 py-2 text-left text-[13px] ${nw.role === v ? "border-[#853500] bg-[#fdf6f0]" : "border-zinc-200 hover:border-zinc-300"}`}><span className="font-medium">{l}</span><span className="text-[12px] text-zinc-500">{h}</span></button>)}</div>
        <div className="flex justify-end gap-2"><Btn onClick={() => setNw(null)}>Cancel</Btn><Btn kind="primary" busy={busy} disabled={!nw.email || (nw.password || "").length < 8} onClick={add}>Add</Btn></div></div></Modal>}
    </div>
  );
}
