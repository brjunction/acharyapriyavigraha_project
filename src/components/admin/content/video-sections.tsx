"use client";
/* Studio → Videos → Page sections: how the Videos page is organised. Each section has a design and a colour,
   is fed by playlists or channels, and every video in it can be reordered, moved to another section or removed. */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2, Eye, EyeOff, Home, ChevronsUp, ChevronsDown, Youtube, Unlink, Check, LayoutGrid, GripVertical, X, Copy, FolderInput, ChevronRight, Search, Folder, CornerDownRight, MoreHorizontal, ExternalLink } from "lucide-react";
import { fetchSources, watchSources, FetchPanel } from "./fetch-runner";
import { Btn, Badge, Card, Input, Select, Textarea, Empty, Tabs, Switch, MenuButton, Loading, api, ask, askText, toast, cn } from "../ui";
import { LAYOUTS, COLORS, FOLDS } from "@/lib/video-layouts";
import { Select as Choice } from "../select";

type Sec = { id: string; name: string; slug: string; intro: string | null; layout: string; color: string; position: number; on_home: boolean; on_tabs: boolean; hidden: boolean; videos: number; kinds: string[]; parent_id: string | null; fold: string };
const KINDS: [string, string][] = [["lecture", "Lectures"], ["short", "Shorts"], ["daily-diary", "Daily diary"], ["kirtan", "Kīrtanas"], ["festival", "Festivals"], ["darshan", "Darśanas"], ["documentary", "Documentaries"], ["memory", "Memories"], ["other", "Other"]];
type Src = { id: string; name: string | null; url: string; kind: string; avatar: string | null; section_id: string | null; new_on_top: boolean; last_synced_at: string | null; sync_state?: string | null; sync_error?: string | null; videos?: number };
type It = { youtube_id: string; slug: string | null; title: string | null; duration_sec: number | null; status: string | null; kind?: string | null };
const SW: Record<string, string> = { saffron: "#c2621d", rose: "#b8435a", teal: "#1f7a75", indigo: "#4252a8", leaf: "#3f7d3a", gold: "#b08414", plum: "#7b3f9e" };
const dur = (s?: number | null) => (!s ? "" : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

/** Small drawings of each design, so the choice is clear at a glance. */
function Sketch({ k }: { k: string }) {
  const b = "rounded-[3px] bg-current opacity-30"; const s = "rounded-[3px] bg-current opacity-20";
  return (
    <div className="flex h-12 w-full gap-1 p-1.5">
      {k === "featured" && <><div className={`${b} w-[62%]`} /><div className="flex flex-1 flex-col gap-1"><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /></div></>}
      {k === "spotlight" && <div className="flex w-full flex-col gap-1"><div className={`${b} flex-[2]`} /><div className="flex flex-1 gap-1"><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /></div></div>}
      {k === "row" && <div className="flex w-full items-center gap-1"><div className={`${b} h-[70%] flex-1`} /><div className={`${b} h-[70%] flex-1`} /><div className={`${b} h-[70%] flex-1`} /><div className={`${s} h-[70%] w-3`} /></div>}
      {k === "grid" && <div className="grid w-full grid-cols-4 gap-1">{Array.from({ length: 8 }).map((_, i) => <div key={i} className={b} />)}</div>}
      {k === "shorts" && <div className="flex w-full gap-1">{Array.from({ length: 6 }).map((_, i) => <div key={i} className={`${b} flex-1`} />)}</div>}
      {k === "carousel" && <div className="relative w-full"><div className={`${b} h-full`} /><div className="absolute inset-x-0 bottom-1 flex justify-center gap-1"><span className="size-1 rounded-full bg-current" /><span className="size-1 rounded-full bg-current opacity-40" /><span className="size-1 rounded-full bg-current opacity-40" /></div></div>}
      {k === "list" && <div className="flex w-full flex-col gap-1">{[0, 1, 2].map((i) => <div key={i} className="flex flex-1 gap-1"><div className={`${b} w-1/4`} /><div className={`${s} flex-1`} /></div>)}</div>}
      {k === "channels" && <div className="flex w-full items-center justify-around">{[0, 1, 2, 3].map((i) => <div key={i} className={`${b} size-7 rounded-full`} />)}</div>}
      {k === "folder" && <div className="flex w-full flex-col gap-1"><div className={`${b} h-2 w-1/3`} /><div className="flex flex-1 gap-1 pl-2"><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /></div><div className="flex flex-1 gap-1 pl-2"><div className={`${s} flex-1`} /><div className={`${s} flex-1`} /></div></div>}
      {k === "tabs" && <div className="flex w-full flex-col gap-1"><div className="flex gap-1"><div className={`${b} h-2 w-6 rounded-full`} /><div className={`${s} h-2 w-6 rounded-full`} /><div className={`${s} h-2 w-6 rounded-full`} /></div><div className="flex flex-1 gap-1"><div className={`${b} flex-1`} /><div className={`${b} flex-1`} /><div className={`${b} flex-1`} /></div></div>}
      {k === "playlists" && <div className="flex w-full gap-1.5">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="relative flex-1"><div className={`${s} absolute inset-x-1 -top-0.5 h-1`} /><div className={`${b} h-full`} /></div>)}</div>}
    </div>
  );
}

export function VideoSections({ onSources, onDirty }: { onSources: () => void; onDirty?: (d: boolean) => void }) {
  // Everything is edited here first (instant), then sent at once with Publish.
  const [d, setD] = useState<{ sections: Sec[]; sources: Src[] } | null>(null);
  const [secs, setSecs] = useState<Sec[]>([]); const [deleted, setDeleted] = useState<string[]>([]);
  const [itemsOf, setItemsOf] = useState<Record<string, It[]>>({}); const [touched, setTouched] = useState<Set<string>>(new Set()); const [adds, setAdds] = useState<Record<string, string[]>>({});
  const [dirty, setDirty] = useState(false); const [publishing, setPublishing] = useState(false);
  const [cur, setCur] = useState<string | null>(null); const [name, setName] = useState(""); const [links, setLinks] = useState(""); const [busy, setBusy] = useState(""); const [log, setLog] = useState<{ ok: boolean; note: string }[]>([]); const [show, setShow] = useState(100);
  const [sel, setSel] = useState<Set<string>>(new Set()); const [last, setLast] = useState(-1); const [drag, setDrag] = useState<number | null>(null); const [over, setOver] = useState<number | null>(null);
  const API = "/api/admin/videos/sections";
  // The videos each section held on the website when it was opened: only what is taken out of these by hand is removed on publishing.
  const known = useRef<Record<string, Set<string>>>({}); const open = useRef({ dirty: false, cur: null as string | null, items: {} as Record<string, It[]> });
  const loadAll = useCallback(async (keepCur?: string | null) => {
    try { const r = await api<any>(API); setD(r); setSecs(r.sections); setDeleted([]); known.current = {}; setItemsOf({}); setTouched(new Set()); setAdds({}); setDirty(false); setCur((c) => keepCur ?? c ?? r.sections[0]?.id ?? null); } catch (e: any) { toast(e.message, true); }
  }, []);
  useEffect(() => { loadAll(); }, [loadAll]);
  // A section's videos are fetched once, when it is first opened.
  useEffect(() => { if (!cur || itemsOf[cur]) return; api<any>(`${API}?id=${cur}`).then((r) => { known.current[cur] ||= new Set(r.items.map((x: It) => x.youtube_id)); setItemsOf((m) => (m[cur] ? m : { ...m, [cur]: r.items })); }).catch((e) => toast(e.message, true)); }, [cur, itemsOf]);
  useEffect(() => { open.current = { dirty, cur, items: itemsOf }; }, [dirty, cur, itemsOf]);
  /** After a playlist came in: the new videos join what is on the screen, and unpublished changes stay as they are. */
  const refresh = useCallback(async () => {
    const o = open.current; if (!o.dirty) return loadAll(o.cur);
    try {
      const r = await api<any>(API); setD(r); setSecs((xs) => xs.map((x) => ({ ...x, videos: r.sections.find((y: Sec) => y.id === x.id)?.videos ?? x.videos })));
      for (const id of Object.keys(o.items)) {
        const now: It[] = (await api<any>(`${API}?id=${id}`)).items; const was = known.current[id] || new Set<string>(); const fresh = now.filter((x) => !was.has(x.youtube_id)); if (!fresh.length) continue;
        fresh.forEach((x) => was.add(x.youtube_id)); known.current[id] = was; const top = fresh[0].youtube_id === now[0].youtube_id;
        setItemsOf((m) => { const have = new Set((m[id] || []).map((x) => x.youtube_id)); const add = fresh.filter((x) => !have.has(x.youtube_id)); return { ...m, [id]: top ? [...add, ...(m[id] || [])] : [...(m[id] || []), ...add] }; });
      }
    } catch (e: any) { toast(e.message, true); }
  }, [loadAll]);
  useEffect(() => { if (!dirty) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); }; window.addEventListener("beforeunload", h); return () => window.removeEventListener("beforeunload", h); }, [dirty]);
  useEffect(() => { onDirty?.(dirty); return () => onDirty?.(false); }, [dirty]); // eslint-disable-line react-hooks/exhaustive-deps
  const [part, setPart] = useState<"videos" | "feeds" | "look">("videos");
  const post = async (body: any) => { try { return await api<any>(API, "POST", body); } catch (e: any) { toast(e.message, true); } };
  const publish = async () => {
    setPublishing(true);
    const items: Record<string, string[]> = {}; const gone: Record<string, string[]> = {}; touched.forEach((id) => { if (itemsOf[id] && !deleted.includes(id)) { items[id] = itemsOf[id].map((x) => x.youtube_id); const kept = new Set(items[id]); gone[id] = [...(known.current[id] || [])].filter((y) => !kept.has(y)); } });
    const r = await post({ publish: { sections: secs.map((x, i) => ({ id: x.id, name: x.name, intro: x.intro, layout: x.layout, color: x.color, on_home: x.on_home, hidden: x.hidden, kinds: x.kinds, position: i, on_tabs: x.on_tabs, parent_id: x.parent_id || null, fold: x.fold || "none" })), deleted, items, gone, adds } });
    setPublishing(false); if (r) { toast("Published. The website shows it now."); await loadAll(cur); }
  };
  /** Server actions that read YouTube publish pending changes first, then reload. */
  const server = async (body: any) => { if (dirty) await publish(); const r = await post(body); await loadAll(cur); return r; };
  const s = secs.find((x) => x.id === cur);
  const items = (cur && itemsOf[cur]) || [];
  const mark = (id?: string | null) => { if (id) setTouched((t) => new Set(t).add(id)); setDirty(true); };
  const setItems = (next: It[], id = cur) => { if (!id) return; setItemsOf((m) => ({ ...m, [id]: next })); mark(id); };
  const mv = (i: number, j: number) => { if (j < 0 || j >= items.length) return; const c = [...items]; const [x] = c.splice(i, 1); c.splice(j, 0, x); setItems(c); };
  /** The sections as a tree, in order: each one followed by its sub-sections. */
  const kids = (pid: string | null) => secs.filter((x) => (x.parent_id || null) === pid && (pid === null || secs.some((y) => y.id === pid)) || (pid === null && x.parent_id && !secs.some((y) => y.id === x.parent_id)));
  const below = (id: string): Set<string> => { const out = new Set<string>(); const walk = (p: string) => secs.filter((x) => x.parent_id === p).forEach((x) => { if (!out.has(x.id)) { out.add(x.id); walk(x.id); } }); walk(id); return out; };
  const tree: { x: Sec; depth: number }[] = []; const walkT = (pid: string | null, depth: number, seen: Set<string>) => kids(pid).forEach((x) => { if (seen.has(x.id)) return; seen.add(x.id); tree.push({ x, depth }); walkT(x.id, depth + 1, seen); }); walkT(null, 0, new Set());
  const [closed, setClosed] = useState<Set<string>>(new Set()); const [find, setFind] = useState("");
  const hiddenBy = (x: Sec) => { for (let p = x.parent_id; p; p = secs.find((y) => y.id === p)?.parent_id || null) if (closed.has(p)) return true; return false; };
  /** Move a section up or down among its own siblings. */
  const moveSec = (id: string, dir: number) => { const me = secs.find((x) => x.id === id); if (!me) return; const sib = secs.filter((x) => (x.parent_id || null) === (me.parent_id || null)); const k = sib.findIndex((x) => x.id === id); const other = sib[k + dir]; if (!other) return; const c = [...secs]; const a = c.findIndex((x) => x.id === id), b2 = c.findIndex((x) => x.id === other.id); [c[a], c[b2]] = [c[b2], c[a]]; setSecs(c); setDirty(true); };
  const newSection = async (nm: string, parent: string | null = null) => { const r = await post({ create: { name: nm, parent_id: parent } }); if (r?.id) { setSecs((xs) => [...xs, { ...r, videos: 0, kinds: [], parent_id: parent, fold: "none", on_tabs: !parent }]); setItemsOf((m) => ({ ...m, [r.id]: [] })); setCur(r.id); if (parent) setClosed((c) => { const n = new Set(c); n.delete(parent); return n; }); } };
  const up = (p: Partial<Sec>) => { setSecs((xs) => xs.map((x) => (x.id === cur ? { ...x, ...p } : x))); setDirty(true); };
  // Tick many: a click ticks one; Shift+click ticks everything between.
  const tick = (i: number, shift: boolean) => setSel((old) => { const n = new Set(old); const y = items[i].youtube_id; if (shift && last >= 0) { const [a, z] = [Math.min(last, i), Math.max(last, i)]; for (let k = a; k <= z; k++) n.add(items[k].youtube_id); } else if (n.has(y)) n.delete(y); else n.add(y); setLast(i); return n; });
  const sendTo = (to: string, moving: It[]) => { if (itemsOf[to]) { const have = new Set(itemsOf[to].map((x) => x.youtube_id)); setItems([...itemsOf[to], ...moving.filter((x) => !have.has(x.youtube_id))], to); } else { setAdds((a) => ({ ...a, [to]: [...(a[to] || []), ...moving.map((x) => x.youtube_id)] })); setDirty(true); } };
  const bulk = (op: string, to?: string) => {
    const picked = items.filter((x) => sel.has(x.youtube_id)); const rest = items.filter((x) => !sel.has(x.youtube_id));
    if (op === "top") setItems([...picked, ...rest]); else if (op === "bottom") setItems([...rest, ...picked]); else if (op === "drop") setItems(rest);
    else if (to) { sendTo(to, picked); if (op === "move") setItems(rest); }
    setSel(new Set());
  };
  const dropOne = (yt: string) => setItems(items.filter((x) => x.youtube_id !== yt));
  const drop = (to: number) => { if (drag === null || drag === to) return; const c = [...items]; const [x] = c.splice(drag, 1); c.splice(to, 0, x); setItems(c); setDrag(null); setOver(null); };
  const attached = (d?.sources || []).filter((x) => x.section_id === cur); const free = (d?.sources || []).filter((x) => !x.section_id);

  return (
    <div>
    {/* Changes are made here at once and go to the website in one step */}
    {dirty && <div className="sticky top-[60px] z-30 mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#e7d3c4] bg-[#fdf6f0] px-4 py-2.5 shadow-[0_8px_24px_-14px_rgba(40,20,5,.3)] lg:top-2">
      <p className="min-w-0 flex-1 text-[13px]"><span className="font-medium">Not on the website yet.</span> <span className="text-zinc-600">Publish when the arrangement is right.</span></p>
      <Btn size="sm" disabled={publishing} onClick={async () => { if (await ask("Throw away the changes made since the last publish?")) loadAll(cur); }}>Discard</Btn>
      <Btn size="sm" kind="primary" busy={publishing} onClick={publish}><Check />Publish</Btn>
    </div>}
    <FetchPanel onDone={refresh} />
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
      <aside className="space-y-3">
        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-zinc-100 px-3 py-2">
            <Search className="size-3.5 shrink-0 text-zinc-400" /><input value={find} onChange={(e) => setFind(e.target.value)} placeholder={`Find among ${secs.length} sections`} className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none" />
            {tree.some(({ x }) => kids(x.id).length) && <button onClick={() => setClosed((c) => (c.size ? new Set() : new Set(secs.filter((x) => kids(x.id).length).map((x) => x.id))))} className="shrink-0 text-[11.5px] text-zinc-500 hover:text-zinc-900">{closed.size ? "Open all" : "Fold all"}</button>}
          </div>
          <div className="max-h-[calc(100vh-300px)] min-h-[180px] overflow-y-auto">
          {tree.length ? tree.filter(({ x }) => (find ? x.name.toLowerCase().includes(find.toLowerCase()) : !hiddenBy(x))).map(({ x, depth }) => { const hasKids = kids(x.id).length > 0; const isOpen = !closed.has(x.id); return (
            <div key={x.id} className={cn("group flex items-center gap-1.5 border-b border-zinc-100 py-2 pr-2 last:border-0", x.id === cur ? "bg-[#f8ece2]" : "hover:bg-[#fdfaf7]", x.hidden && "opacity-50")} style={{ paddingLeft: 8 + (find ? 0 : depth) * 16 }}>
              {hasKids && !find ? <button onClick={() => setClosed((c) => { const n = new Set(c); if (n.has(x.id)) n.delete(x.id); else n.add(x.id); return n; })} className="p-0.5 text-zinc-400 hover:text-zinc-900" aria-label={isOpen ? "Fold" : "Open"}><ChevronRight className={cn("size-3.5 transition", isOpen && "rotate-90")} /></button> : <span className="w-[18px] shrink-0 text-zinc-300">{depth > 0 && <CornerDownRight className="size-3" />}</span>}
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: SW[x.color] }} />
              <button onClick={() => { setCur(x.id); setShow(100); setLog([]); setSel(new Set()); }} className="min-w-0 flex-1 text-left">
                <span className="flex items-center gap-1 truncate text-[13px] font-medium">{["folder", "tabs"].includes(x.layout) && <Folder className="size-3.5 shrink-0 text-zinc-400" />}{x.name}</span>
                <span className="block truncate text-[11.5px] text-zinc-500">{["folder", "tabs"].includes(x.layout) ? `${kids(x.id).length} sections inside` : `${x.videos} ${x.videos === 1 ? "video" : "videos"}`}{x.hidden ? ", hidden" : ""}</span>
              </button>
              <span className="flex flex-col opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"><button onClick={() => moveSec(x.id, -1)} className="text-zinc-400 hover:text-zinc-900" title="Up"><ArrowUp className="size-3.5" /></button><button onClick={() => moveSec(x.id, 1)} className="text-zinc-400 hover:text-zinc-900" title="Down"><ArrowDown className="size-3.5" /></button></span>
            </div>); }) : <p className="p-3 text-[12.5px] text-zinc-500">No sections yet.</p>}
          </div>
          <div className="border-t border-zinc-100 p-2"><button onClick={async () => { const nm = await askText("Name of the new section", "", "Create"); if (nm?.trim()) { setPart("feeds"); newSection(nm.trim()); } }} className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-[13px] font-medium text-[#853500] hover:bg-[#fdf6f0]"><Plus className="size-4" />New section</button></div>
        </Card>
      </aside>

      {!d ? <Card><Loading /></Card> : !s ? <Empty icon={LayoutGrid} title="Make a section" text="Sections are the tabs and blocks of the Videos page: Shorts, SG Diary, GGS Enhanced and so on." /> : (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="size-3.5 shrink-0 rounded-full" style={{ background: SW[s.color] }} />
              <input key={`n${s.id}`} aria-label="Name of the section" defaultValue={s.name} onBlur={(e) => e.target.value.trim() && e.target.value !== s.name && up({ name: e.target.value })} className="min-w-0 flex-1 rounded-md px-1.5 py-0.5 text-[17px] font-semibold tracking-tight outline-none hover:bg-zinc-50 focus:bg-zinc-50" />
              <label className="flex items-center gap-2 text-[12.5px] text-zinc-600">{s.hidden ? "Hidden" : "On the website"}<Switch on={!s.hidden} onChange={(v) => up({ hidden: !v })} label="On the website" /></label>
              <MenuButton size="icon" label={<MoreHorizontal />} items={[{ label: "See it on the website", icon: ExternalLink, on: () => { window.open(`/teachings/videos/s/${s.slug}`, "_blank"); } }, { label: "New section inside this one", icon: CornerDownRight, on: async () => { const nm = await askText(`Name of the new section inside “${s.name}”`, "", "Create"); if (nm?.trim()) newSection(nm.trim(), s.id); } }, { label: "Delete this section", hint: "Its videos stay", icon: Trash2, danger: true, on: async () => { if (!(await ask(`Delete the section “${s.name}”? Its videos stay in the Studio.`))) return; setDeleted((dl) => [...dl, s.id]); setSecs((xs) => xs.filter((x) => x.id !== s.id).map((x) => (x.parent_id === s.id ? { ...x, parent_id: s.parent_id } : x))); setCur(secs.find((x) => x.id !== s.id)?.id || null); setDirty(true); } }]} />
            </div>
            <input key={`i${s.id}`} aria-label="Line under the name" defaultValue={s.intro || ""} placeholder="A short line under the name (optional)" onBlur={(e) => e.target.value !== (s.intro || "") && up({ intro: e.target.value })} className="mt-1 w-full rounded-md px-1.5 py-0.5 text-[13px] text-zinc-600 outline-none hover:bg-zinc-50 focus:bg-zinc-50" />
            {kids(s.id).length > 0 && <p className="mt-2 flex flex-wrap items-center gap-1.5 px-1.5 text-[12px] text-zinc-500">Inside: {kids(s.id).map((k) => <button key={k.id} onClick={() => setCur(k.id)} className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-zinc-700 hover:border-zinc-400">{k.name}</button>)}</p>}
            {!["folder", "tabs"].includes(s.layout) ? <div className="mt-3"><Tabs value={part} onChange={(v) => setPart(v as any)} items={[["videos", s.layout === "playlists" ? "Playlists" : s.layout === "channels" ? "Channels" : `Videos ${items.length || ""}`], ...(s.layout === "playlists" || s.layout === "channels" ? [] : [["feeds", "Playlists & links"] as [string, string]]), ["look", "Look and place"]]} /></div> : null}
          </Card>

          {(part === "look" || ["folder", "tabs"].includes(s.layout)) && <Card className="p-4">
            {!s.parent_id && <div className="mb-4 grid gap-3 sm:grid-cols-2">{([["on_home", "On the first page of Videos", "Its first videos are shown there"], ["on_tabs", "As a tab along the top", "Visitors can open it from every Videos page"]] as const).map(([k, l, h]) => <label key={k} className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3 py-2.5"><span><span className="block text-[13px] font-medium">{l}</span><span className="block text-[12px] text-zinc-500">{h}</span></span><Switch on={s[k]} onChange={(v) => up({ [k]: v })} label={l} /></label>)}</div>}
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-[12.5px] font-medium">Placed inside
                <Select value={s.parent_id || ""} onChange={(e) => up({ parent_id: e.target.value || null, ...(e.target.value ? { on_tabs: false } : {}) })} className="mt-1.5 !text-[13px]">
                  <option value="">Nothing, it stands by itself</option>
                  {tree.filter(({ x }) => x.id !== s.id && !below(s.id).has(x.id)).map(({ x, depth }) => <option key={x.id} value={x.id}>{"\u00a0\u00a0".repeat(depth)}{depth ? "↳ " : ""}{x.name}</option>)}
                </Select>
              </label>
              <label className="text-[12.5px] font-medium">Opening and closing
                <Select value={s.fold || "none"} onChange={(e) => up({ fold: e.target.value })} className="mt-1.5 !text-[13px]">{FOLDS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
              </label>
            </div>
            <p className="mb-2 mt-4 text-[12.5px] font-medium">Design</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
              {LAYOUTS.map(([k, l]) => (
                <button key={k} onClick={() => up({ layout: k })} className={cn("rounded-xl border p-1.5 text-left transition", s.layout === k ? "border-[#853500] bg-[#fdfaf7] ring-1 ring-[#853500]" : "border-zinc-200 hover:border-zinc-400")} style={{ color: SW[s.color] }}>
                  <Sketch k={k} /><span className="block px-1 pb-0.5 text-[12px] font-medium text-zinc-900">{l.split(" — ")[0]}</span><span className="block px-1 text-[11px] leading-snug text-zinc-500">{l.split(" — ")[1]}</span>
                </button>))}
            </div>
            <p className="mb-2 mt-4 text-[12.5px] font-medium">Colour</p>
            <div className="flex flex-wrap gap-2">{COLORS.map((c) => <button key={c} title={c} onClick={() => up({ color: c })} className={cn("size-8 rounded-full ring-offset-2 transition", s.color === c && "ring-2 ring-zinc-900")} style={{ background: SW[c] }} />)}</div>
            {!["playlists", "channels", "folder", "tabs"].includes(s.layout) && <>
              <p className="mb-1 mt-4 text-[12.5px] font-medium">Also show every video of these kinds, now and later</p>
              <div className="flex flex-wrap gap-1.5">{KINDS.map(([k, l]) => { const on = (s.kinds || []).includes(k); return <button key={k} onClick={() => up({ kinds: on ? s.kinds.filter((x) => x !== k) : [...(s.kinds || []), k] })} className={cn("flex items-center gap-1 rounded-full border px-3 py-1 text-[12.5px] transition", on ? "border-[#853500] bg-[#f3e4d8] font-medium text-[#6d2b00]" : "border-zinc-200 text-zinc-700 hover:border-zinc-400")}>{on && <Check className="size-3.5" />}{l}</button>; })}</div>
            </>}
          </Card>}

          {["folder", "tabs"].includes(s.layout) ? <p className="px-1 text-[12.5px] leading-relaxed text-zinc-500">This section holds other sections{s.layout === "tabs" ? ", as tabs to switch between" : ", one below another"}. To add one, use the menu beside its name, or open another section and place it inside “{s.name}”.</p> : <>
          {(part === "feeds" || (part === "videos" && (s.layout === "playlists" || s.layout === "channels"))) && <Card className="p-4">
            <p className="text-[13.5px] font-semibold">{s.layout === "channels" ? "Channels in this section" : "Playlists in this section"}</p><p className="text-[12.5px] text-zinc-500">{s.layout === "playlists" ? "Each is one card that plays in order." : s.layout === "channels" ? "Each is a card with its picture." : "Their new videos join this section by themselves."}</p>
            <div className="mt-2 space-y-1.5">
              {attached.map((x) => (
                <div key={x.id} className="flex items-center gap-2.5 rounded-lg border border-zinc-100 px-2.5 py-2">
                  {x.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={x.avatar} alt="" className={cn("shrink-0 object-cover", x.kind === "channel" ? "size-8 rounded-full" : "h-8 w-12 rounded")} /> : <Youtube className="size-5 text-red-600" />}
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium">{x.name || x.url}</span><span className="block text-[12px] text-zinc-500">{x.kind === "channel" ? "Channel" : `${x.videos ?? 0} videos`}{x.sync_state ? ", being fetched" : x.kind === "playlist" && !x.last_synced_at ? ", not fetched yet" : ""}</span>{x.sync_error && <span className="block truncate text-[12px] text-red-700" title={x.sync_error}>{x.sync_error}</span>}</span>
                  {x.kind === "playlist" && <Btn size="sm" onClick={() => fetchSources([{ id: x.id, name: x.name }], refresh)} title="Match it with YouTube now">Update</Btn>}
                  <MenuButton size="icon" label={<MoreHorizontal />} items={[...(s.layout !== "playlists" && s.layout !== "channels" ? [{ label: (x.new_on_top ?? x.kind === "channel") ? "Put new videos at the end" : "Put new videos at the top", hint: `Now they come at the ${(x.new_on_top ?? x.kind === "channel") ? "top" : "end"}`, icon: ChevronsUp, on: () => { server({ newOnTop: { source: x.id, on: !(x.new_on_top ?? x.kind === "channel") } }); } }] : []), { label: "Take out, keep its videos here", icon: Unlink, on: () => { server({ detach: { source: x.id } }); } }, { label: "Take out with its videos", hint: "The videos stay in the Studio", icon: Trash2, danger: true, on: async () => { if (await ask("Remove this playlist and its videos from the section? They stay in the Studio.")) server({ detach: { source: x.id, purge: true } }); } }]} />
                </div>))}
              {!attached.length && <p className="text-[12.5px] text-zinc-500">Nothing yet. Paste a playlist or channel link below, or choose one already added.</p>}
            </div>
            {free.length > 0 && <Select value="" onChange={(e) => { const v = e.target.value; if (!v) return; const f = free.find((x) => x.id === v); server({ attach: { id: s.id, source: v } }).then((r) => { if (r && f?.kind === "playlist") watchSources([{ id: v, name: f.name }], refresh); }); }} className="mt-2 !h-8 !w-auto text-[12.5px]"><option value="">Add a playlist or channel already in the Studio…</option>{free.map((x) => <option key={x.id} value={x.id}>{x.name || x.url}</option>)}</Select>}
            <p className="mt-4 text-[13.5px] font-semibold">Add links</p>
            <p className="text-[12px] text-zinc-500">One in each line. A video link adds that video; a playlist link brings in all its videos, also later.</p>
            <Textarea rows={3} value={links} onChange={(e) => setLinks(e.target.value)} placeholder={"https://youtu.be/…\nhttps://www.youtube.com/playlist?list=PL…"} aria-label="YouTube links" className="mt-2" />
            <div className="mt-2 flex flex-wrap gap-2">
              {[["end", "Add to the end"], ["top", "Add to the top"]].map(([k, l]) => <Btn key={k} kind={k === "end" ? "primary" : undefined} busy={busy === k} disabled={!links.trim()} onClick={async () => { setBusy(k); const r = await server({ add: { id: s.id, top: k === "top", links: links.split(/[\n\s,]+/).filter(Boolean) } }); setBusy(""); if (r?.results) { setLog(r.results); setLinks(""); const src = r.results.filter((x: any) => x.source).map((x: any) => ({ id: x.source, name: /“(.+)”/.exec(x.note)?.[1] || null })); watchSources(src, refresh); } }}><Plus />{l}</Btn>)}
              <Btn onClick={onSources}><Youtube />All playlists & channels</Btn>
            </div>
            {log.length > 0 && <ul className="mt-2 space-y-0.5 rounded-md bg-zinc-50 p-2.5 text-[12px]">{log.map((l, i) => <li key={i} className={l.ok ? "text-zinc-700" : "text-red-600"}>{l.note}</li>)}</ul>}
          </Card>}

          {part === "videos" && s.layout !== "playlists" && s.layout !== "channels" && <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 px-4 py-3">
              <input type="checkbox" aria-label="Tick all" checked={!!items.length && sel.size === items.length} onChange={(e) => setSel(e.target.checked ? new Set(items.map((x) => x.youtube_id)) : new Set())} className="size-4" />
              <p className="flex-1 text-[12.5px] text-zinc-500">Drag a video to change its place. The first ones show on the first page.</p><Btn size="sm" onClick={() => setPart("feeds")}><Plus />Add videos</Btn>
            </div>
            {sel.size > 0 && (
              <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1.5 border-b border-zinc-200 bg-[#4a1d02] px-4 py-2 text-[12.5px] text-white">
                <b className="mr-1">{sel.size} ticked</b>
                <button onClick={() => bulk("top")} className="flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 hover:bg-white/20"><ChevronsUp className="size-3.5" />To the top</button>
                <button onClick={() => bulk("bottom")} className="flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 hover:bg-white/20"><ChevronsDown className="size-3.5" />To the bottom</button>
                <label className="flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5"><FolderInput className="size-3.5" /><Choice value="" onChange={(e) => e.target.value && bulk("move", e.target.value)} className="bg-transparent py-0.5 text-white outline-none [&>option]:text-zinc-900"><option value="">Move to…</option>{secs.filter((x) => x.id !== s.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Choice></label>
                <label className="flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5"><Copy className="size-3.5" /><Choice value="" onChange={(e) => e.target.value && bulk("copy", e.target.value)} className="bg-transparent py-0.5 text-white outline-none [&>option]:text-zinc-900"><option value="">Also add to…</option>{secs.filter((x) => x.id !== s.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Choice></label>
                <button onClick={() => bulk("drop")} title="They stay in the Studio" className="flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 hover:bg-white/20"><X className="size-3.5" />Take out</button>
                <button onClick={() => setSel(new Set())} className="ml-auto flex items-center gap-1 text-white/70 hover:text-white"><X className="size-3.5" />Clear</button>
              </div>)}
            {!items.length ? <p className="p-4 text-[12.5px] text-zinc-500">No videos yet. Press Add videos and paste a playlist link.</p> : <ol className="divide-y divide-zinc-100">
              {items.slice(0, show).map((v, i) => { const on = sel.has(v.youtube_id); return (
                <li key={v.youtube_id} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => { e.preventDefault(); setOver(i); }} onDragLeave={() => setOver((o) => (o === i ? null : o))} onDrop={() => drop(i)} onDragEnd={() => { setDrag(null); setOver(null); }}
                  className={cn("group flex items-center gap-2.5 px-3 py-2 transition", on ? "bg-[#fdf6f0]" : "hover:bg-[#fdfaf7]", drag === i && "opacity-40", over === i && drag !== null && drag !== i && "shadow-[inset_0_2px_0_#853500]")}>
                  <GripVertical className="size-4 shrink-0 cursor-grab text-zinc-300 group-hover:text-zinc-500" />
                  <input type="checkbox" checked={on} onChange={() => {}} onClick={(e) => tick(i, e.shiftKey)} className="size-4 shrink-0" aria-label="Tick" />
                  <span className="w-7 shrink-0 text-right text-[11.5px] tabular-nums text-zinc-400">{i + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg`} alt="" loading="lazy" className="aspect-video w-24 shrink-0 rounded object-cover" />
                  <span className="min-w-0 flex-1"><span className="line-clamp-2 text-[13px]">{v.title || <span className="text-zinc-400">Coming with the next fetch</span>}</span><span className="text-[11.5px] text-zinc-400">{[KINDS.find(([k]) => k === v.kind)?.[1], dur(v.duration_sec), v.status && v.status !== "published" ? "hidden" : ""].filter(Boolean).join(" · ")}</span></span>
                  <span className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                    <button title="To the top" onClick={() => mv(i, 0)} className="p-1 text-zinc-500 hover:text-zinc-900"><ChevronsUp className="size-4" /></button>
                    <button title="Up" onClick={() => mv(i, i - 1)} className="p-1 text-zinc-500 hover:text-zinc-900"><ArrowUp className="size-4" /></button>
                    <button title="Down" onClick={() => mv(i, i + 1)} className="p-1 text-zinc-500 hover:text-zinc-900"><ArrowDown className="size-4" /></button>
                    <button title="Take out of this section" onClick={() => dropOne(v.youtube_id)} className="p-1 text-zinc-400 hover:text-red-600"><X className="size-4" /></button>
                  </span>
                </li>); })}
            </ol>}
            {items.length > show && <div className="p-3 text-center"><Btn size="sm" onClick={() => setShow((n) => n + 200)}>Show more ({items.length - show} left)</Btn></div>}
          </Card>}
          </>}
          <p className="text-[12px] text-zinc-500"><Badge tone="outline">Tip</Badge> Every night the playlists are matched with YouTube by themselves. Your order, moves and removals are kept.</p>
        </div>)}
    </div>
    </div>
  );
}
