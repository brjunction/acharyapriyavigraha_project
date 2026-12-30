"use client";
import { isProtected } from "@/lib/protected";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, ChevronDown, Plus, MoreHorizontal, Search, LayoutDashboard, Database, LogOut, ExternalLink, Menu as MenuIcon, X, FileText, Trash2, ArrowUp, ArrowDown, Copy, Power, Inbox, KeyRound, Globe } from "lucide-react";
import { api, toast, ask, cn } from "./ui";
import { ADMIN_GROUPS, ADD, groupOf } from "@/lib/admin-nav";
import { WEBFOLIO } from "@/lib/webfolio-on";
import { Finder } from "./finder";
import { PageIcon } from "../page-icon";

type P = { id: string; parent_id: string | null; title: string; path: string; status: string; position: number; icon?: string; type: string; redirect?: string; studio?: string };

export function Shell({ user, children }: { user: { name: string; email: string; role: string }; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  const [pages, setPages] = useState<P[]>([]); const [dbs, setDbs] = useState<{ id: string; name: string; slug: string }[]>([]); const [lib, setLib] = useState<{ id: string; slug: string; name: string; icon: string; group: string; rows: number }[]>([]);
  const [newSug, setNewSug] = useState(0);
  useEffect(() => { if (!["owner", "admin", "editor"].includes(user.role)) return; const f = () => fetch("/api/admin/suggestions?count=1").then((r) => r.json()).then((j) => setNewSug(j.new || 0)).catch(() => {}); f(); const t = setInterval(f, 120000); window.addEventListener("tj:suggestions", f); return () => { clearInterval(t); window.removeEventListener("tj:suggestions", f); }; }, [user.role]);
  const [open, setOpen] = useState<Record<string, boolean>>({}); const [mobile, setMobile] = useState(false);
  const [find, setFind] = useState(false); const [adding, setAdding] = useState(false); const [me, setMe] = useState(false); const addBox = useRef<HTMLDivElement>(null); const meBox = useRef<HTMLDivElement>(null);
  const admin = user.role === "owner" || user.role === "admin";
  // The page tree and own tables are only asked for where they are shown, so every Studio page opens quickly.
  const load = useCallback(() => { if (WEBFOLIO) api<P[]>("/api/admin/pages").then(setPages).catch(() => {}); Promise.all([api("/api/admin/library"), api("/api/admin/dbs")]).then(([l, d]) => { setLib(l); setDbs(d); }).catch(() => {}); }, []);
  const needs = WEBFOLIO || /^\/admin\/(menus|calendar|announcements|media|databases|site-pages)/.test(path);
  useEffect(() => { if (needs) load(); const h = () => load(); window.addEventListener("tj:pages-changed", h); return () => window.removeEventListener("tj:pages-changed", h); }, [load, needs]);
  useEffect(() => { try { setOpen(JSON.parse(localStorage.getItem("tj_tree") || "{}")); } catch {} }, []);
  const toggle = (id: string) => setOpen((o) => { const n = { ...o, [id]: !o[id] }; try { localStorage.setItem("tj_tree", JSON.stringify(n)); } catch {} return n; });
  const cur = /^\/admin\/pages\/([^/]+)/.exec(path)?.[1];
  // Only the group you are working in opens by itself; others open when clicked.
  const here = groupOf(path) || (/^\/admin\/pages/.test(path) ? "webfolio" : /^\/admin\/databases/.test(path) ? "website" : null);
  const isOpen = (k: string) => open["grp:" + k] ?? (k === here || k === "listen" || k === "read");
  useEffect(() => { setMobile(false); setAdding(false); setMe(false); if (here) setOpen((o) => (o["grp:" + here] === false ? { ...o, ["grp:" + here]: true } : o)); }, [path, here]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !document.querySelector(".tj-editor:focus-within")) { e.preventDefault(); setFind((f) => !f); } if (e.key === "Escape") { setAdding(false); setMe(false); } }; const out = (e: MouseEvent) => { const t = e.target as Node; if (!addBox.current?.contains(t)) setAdding(false); if (!meBox.current?.contains(t)) setMe(false); }; window.addEventListener("keydown", k); document.addEventListener("mousedown", out); return () => { window.removeEventListener("keydown", k); document.removeEventListener("mousedown", out); }; }, []);
  // keep the open page's ancestors expanded
  useEffect(() => { if (!cur || !pages.length) return; const byId = Object.fromEntries(pages.map((p) => [p.id, p])); let p = byId[cur]; const add: Record<string, boolean> = {}; while (p?.parent_id) { add[p.parent_id] = true; p = byId[p.parent_id]; } if (Object.keys(add).length) setOpen((o) => ({ ...o, ...add })); }, [cur, pages]);
  const kids = useMemo(() => { const m: Record<string, P[]> = {}; pages.filter((p) => p.studio !== "off").forEach((p) => { (m[p.parent_id || "root"] ||= []).push(p); }); Object.values(m).forEach((l) => l.sort((a, b) => a.position - b.position || a.title.localeCompare(b.title))); return m; }, [pages]);
  const byPath = useMemo(() => Object.fromEntries(pages.map((p) => [p.path, p])), [pages]);
  const openAt = async (path: string, title: string) => { try { const r = await api<{ id: string }>("/api/admin/pages", "POST", { path, title }); load(); router.push(`/admin/pages/${r.id}`); setMobile(false); } catch (e: any) { toast(e.message, true); } };
  const newPage = async (parent?: string) => { const r = await api<{ id: string }>("/api/admin/pages", "POST", { parent_id: parent || null, template: "blank" }); if (parent) setOpen((o) => ({ ...o, [parent]: true })); load(); router.push(`/admin/pages/${r.id}`); setMobile(false); };
  const move = async (p: P, d: number) => { const sib = kids[p.parent_id || "root"] || []; const i = sib.findIndex((x) => x.id === p.id); const o = sib[i + d]; if (!o) return; await Promise.all(sib.map((x, k) => api(`/api/admin/pages/${x.id}`, "PATCH", { position: x.id === p.id ? i + d : x.id === o.id ? i : k }))); load(); };
  const del = async (p: P) => { if (!(await ask(`Delete “${p.title}” and every page inside it? You can bring it back from Recently deleted for 60 days.`))) return; await api(`/api/admin/pages/${p.id}`, "DELETE").catch((e) => toast(e.message, true)); load(); if (cur === p.id) router.push("/admin"); };
  const off = async (p: P) => { if (!(await ask(`Turn off editing for “${p.title}”? It leaves the Pages list and the website shows the built-in page again (if there is one). Its content is kept; turn it back on from Website pages.`))) return; const src = await api(`/api/admin/pages/${p.id}`); await api(`/api/admin/pages/${p.id}`, "PATCH", { settings: { ...(src.settings || {}), studio: "off" } }); load(); if (cur === p.id) router.push("/admin/site-pages"); };
  const dup = async (p: P) => { const src = await api(`/api/admin/pages/${p.id}`); const r = await api<{ id: string }>("/api/admin/pages", "POST", { parent_id: p.parent_id, title: `${p.title} (copy)` }); await api(`/api/admin/pages/${r.id}`, "PATCH", { blocks: src.blocks, settings: src.settings, type: src.type }); load(); router.push(`/admin/pages/${r.id}`); };

  const Row = ({ p, depth }: { p: P; depth: number }) => {
    const [menu, setMenu] = useState(false); const ch = kids[p.id] || []; const on = cur === p.id;
    return (
      <div>
        <div className={`group relative flex h-8 items-center rounded-md pr-1 text-[13px] ${on ? "bg-[#f3e4d8] font-medium text-[#6d2b00] text-zinc-950" : "text-zinc-700 hover:bg-zinc-200/50"}`} style={{ paddingLeft: 4 + depth * 14 }}>
          <button onClick={() => toggle(p.id)} aria-label="Expand" className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-ink-3 hover:bg-zinc-300/60"><ChevronRight size={13} className={`transition ${open[p.id] ? "rotate-90" : ""} ${ch.length ? "" : "opacity-30"}`} /></button>
          <Link href={`/admin/pages/${p.id}`} onClick={() => setMobile(false)} className="flex min-w-0 flex-1 items-center gap-2 pl-0.5"><span className="flex w-5 shrink-0 justify-center text-[13px]">{p.icon ? <PageIcon icon={p.icon} size={16} /> : (p.type === "book" ? "📖" : p.type === "chapter" ? "📑" : <FileText size={14} className="mx-auto text-ink-3" />)}</span><span className="truncate">{p.title || "Untitled"}</span>{p.status !== "published" && <span className="ml-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d9a441]" title="Draft" />}{p.redirect && <ExternalLink size={11} className="ml-1 shrink-0 text-ink-3" />}</Link>
          <span className="hidden items-center group-hover:flex">
            <button title="More" onClick={() => setMenu(!menu)} className="flex h-5 w-5 items-center justify-center rounded text-ink-3 hover:bg-zinc-300/60"><MoreHorizontal size={14} /></button>
            <button title="Add a page inside" onClick={() => newPage(p.id)} className="flex h-5 w-5 items-center justify-center rounded text-ink-3 hover:bg-zinc-300/60"><Plus size={14} /></button>
          </span>
          {menu && <div className="absolute right-0 top-7 z-50 w-44 rounded-xl border border-line bg-white p-1 text-[12.5px] shadow-xl" onMouseLeave={() => setMenu(false)}>
            {[[ArrowUp, "Move up", () => move(p, -1)], [ArrowDown, "Move down", () => move(p, 1)], [Copy, "Duplicate", () => dup(p)], [ExternalLink, "View on site", () => window.open(p.path, "_blank")], [Power, "Turn off editing", () => off(p)], [Trash2, "Delete", () => del(p)]].map(([I, l, f]: any) => <button key={l} onClick={() => { setMenu(false); f(); }} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-band ${l === "Delete" ? "text-[#a3281e]" : ""}`}><I size={14} />{l}</button>)}
          </div>}
        </div>
        {open[p.id] && (ch.length ? ch.map((c) => <Row key={c.id} p={c} depth={depth + 1} />) : <p className="py-1 text-[12px] text-ink-3" style={{ paddingLeft: 30 + depth * 14 }}>No pages inside</p>)}
      </div>
    );
  };
  const Nav = ({ href, icon: I, label }: { href: string; icon: any; label: string }) => { const on = path === href || (href !== "/admin" && path.startsWith(href + "/")); return <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex h-[33px] items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors", on ? "bg-[#f3e4d8] font-medium text-[#6d2b00]" : "text-zinc-700 hover:bg-[#f1ece7] hover:text-zinc-950")}><I className={cn("size-[16px] shrink-0", on ? "text-[#853500]" : "text-zinc-400")} strokeWidth={1.75} /><span className="min-w-0 flex-1 truncate">{label}</span>{href === "/admin/suggestions" && newSug > 0 && <span className="rounded-full bg-[#853500] px-1.5 text-[10.5px] font-semibold leading-[18px] text-white">{newSug}</span>}</Link>; };
  const editor = admin || user.role === "editor"; const canAdd = editor || user.role === "contributor";
  const side = (phone: boolean) => (
    <div className="flex h-full flex-col bg-[#faf8f5]">
      <div className="px-3 pb-2 pt-3.5">
        <Link href="/admin" className="flex items-center gap-2.5 rounded-lg px-1.5 py-1">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand/icon-512.png" alt="" className="size-8 rounded-[9px]" /><span className="leading-tight"><span className="block text-[14px] font-semibold tracking-[-0.01em] text-zinc-950">Taptajīvanam</span><span className="block text-[11.5px] text-zinc-500">Studio</span></span></Link>
        <div className="mt-3 flex gap-2">
          {canAdd && <div ref={phone ? undefined : addBox} className="relative flex-1"><button onClick={() => setAdding(!adding)} aria-expanded={adding} className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#853500] text-[13px] font-medium text-white shadow-xs transition hover:bg-[#6d2b00]"><Plus className="size-4" />Add<ChevronDown className="size-3.5 opacity-70" /></button>
            {adding && <div role="menu" className={cn("absolute left-0 top-full z-50 mt-1.5 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-[0_20px_50px_-14px_rgba(40,20,5,.35)]", phone ? "w-[254px]" : "w-[304px]")}>{ADD.map((a) => <button key={a.label} role="menuitem" onClick={() => { setAdding(false); setMobile(false); if (path === a.href.split("?")[0]) window.location.assign(a.href); else router.push(a.href); }} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-[7px] text-left hover:bg-[#faf1ea]"><a.icon className="size-[17px] shrink-0 text-[#853500]" strokeWidth={1.75} /><span className="min-w-0"><span className="block text-[13px] font-medium text-zinc-900">{a.label}</span><span className="block truncate text-[11.5px] text-zinc-500">{a.hint}</span></span></button>)}</div>}</div>}
          <button onClick={() => { setFind(true); setMobile(false); }} title="Search everything (Ctrl K)" className={cn("flex h-9 items-center gap-2 rounded-lg border border-[#e6dfd8] bg-white px-2.5 text-[12.5px] text-zinc-500 shadow-xs transition hover:border-zinc-300 hover:text-zinc-800", canAdd ? "flex-1" : "w-full")}><Search className="size-4 shrink-0" />Search</button></div>
      </div>
      <nav aria-label="Studio" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin]">
        <Nav href="/admin" icon={LayoutDashboard} label="Home" />{editor && <Nav href="/admin/suggestions" icon={Inbox} label="Suggestions" />}
        {ADMIN_GROUPS.filter((g) => g.key !== "settings" || admin).map((g) => { const on = isOpen(g.key); return (
          <div key={g.key} className="mt-2.5">
            <button aria-expanded={on} onClick={() => setOpen((o) => { const n = { ...o, ["grp:" + g.key]: !on }; try { localStorage.setItem("tj_tree", JSON.stringify(n)); } catch {} return n; })} className="group flex h-8 w-full items-center gap-2 rounded-lg px-2.5 text-[12px] font-medium text-zinc-500 transition hover:text-zinc-900"><span className="flex-1 text-left">{g.label}</span><ChevronRight className={cn("size-3.5 text-zinc-400 transition-transform", on && "rotate-90")} /></button>
            {on && <div className="space-y-px">
              {g.links.map((l) => <Nav key={l.href} href={l.href} icon={l.icon} label={l.label} />)}
              {g.key === "webfolio" && <>
                <div className="mt-1 flex h-7 items-center justify-between pl-2 pr-1 text-[11.5px] font-medium text-zinc-400"><span>Your pages</span><button title="New page" onClick={() => newPage()} className="flex size-6 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900"><Plus className="size-3.5" /></button></div>
                <div>{(kids.root || []).map((p) => <Row key={p.id} p={p} depth={0} />)}{!(kids.root || []).length && <button onClick={() => newPage()} className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-[12.5px] text-zinc-500 hover:bg-zinc-200/50"><Plus className="size-3.5" />Write the first page</button>}</div>
              </>}
              {g.key === "website" && dbs.filter((d) => !lib.some((x) => x.slug === d.slug)).map((d) => <Nav key={d.id} href={`/admin/databases/${d.id}`} icon={Database} label={d.name} />)}
            </div>}
          </div>); })}
      </nav>
      <div ref={phone ? undefined : meBox} className="relative border-t border-[#ebe5df] p-2.5">
        {me && <div role="menu" className="absolute inset-x-2.5 bottom-full mb-1.5 rounded-xl border border-zinc-200 bg-white p-1.5 text-[13px] shadow-[0_20px_50px_-14px_rgba(40,20,5,.35)]">
          <a href="/" target="_blank" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-zinc-100"><Globe className="size-4 text-zinc-400" />Open the website</a>
          {admin && <Link href="/admin/users" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-zinc-100"><KeyRound className="size-4 text-zinc-400" />Change a password</Link>}
          <button onClick={async () => { await api("/api/admin/auth", "POST", { action: "logout" }).catch(() => {}); window.location.href = "/admin/login"; }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-zinc-100"><LogOut className="size-4 text-zinc-400" />Sign out</button></div>}
        <button onClick={() => setMe(!me)} aria-expanded={me} className="flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left hover:bg-[#f1ece7]"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f3e4d8] text-[11.5px] font-semibold text-[#6d2b00]">{(user.name || user.email).slice(0, 2).toUpperCase()}</span><span className="min-w-0 flex-1 leading-tight"><span className="flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-900"><span className="truncate">{user.name || "You"}</span>{isProtected(user.email) && <span className="rounded-full bg-[#f3e4d8] px-1.5 py-px text-[10px] font-medium text-[#6d2b00]">Developer</span>}</span><span className="block truncate text-[11.5px] text-zinc-500">{user.email}</span></span><MoreHorizontal className="size-4 text-zinc-400" /></button>
      </div>
    </div>
  );
  useEffect(() => { const t = setTimeout(() => document.querySelector('aside nav [aria-current="page"]')?.scrollIntoView({ block: "nearest" }), 60); return () => clearTimeout(t); }, [path]);
  const wide = /^\/admin\/(pages|databases|books)\/[^/]+/.test(path);
  return (
    <div className="min-h-screen bg-white lg:pl-[252px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] border-r border-[#ebe5df] lg:block">{side(false)}</aside>
      <div className="sticky top-0 z-30 flex h-[52px] items-center gap-1 border-b border-line bg-white px-2 lg:hidden"><button onClick={() => setMobile(true)} aria-label="Open the menu" className="flex size-10 items-center justify-center rounded-lg text-zinc-700"><MenuIcon size={20} /></button><Link href="/admin" className="flex-1 text-[14px] font-semibold">Studio</Link><button onClick={() => setFind(true)} aria-label="Search everything" className="flex size-10 items-center justify-center rounded-lg text-zinc-700"><Search size={19} /></button></div>
      {mobile && <div className="fixed inset-0 z-[80] bg-black/30 lg:hidden" onClick={() => setMobile(false)}><aside className="relative h-full w-[284px] shadow-2xl" onClick={(e) => e.stopPropagation()}><button aria-label="Close the menu" className="absolute right-2 top-3.5 z-10 flex size-9 items-center justify-center rounded-lg text-zinc-500" onClick={() => setMobile(false)}><X size={18} /></button>{side(true)}</aside></div>}
      {find && <Finder onClose={() => setFind(false)} settings={admin} />}
      {wide ? children : <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>}
    </div>
  );
}
