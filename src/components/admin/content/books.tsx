"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Plus, ChevronRight, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trash2, FileText, Folder, Settings2, ExternalLink, Image as ImageIcon, MoreHorizontal, Pencil, FileUp } from "lucide-react";
import { LAYOUTS } from "@/lib/content/book-layouts";
import { Btn, Badge, Card, Field, Input, Select, Textarea, PageHeader, Empty, Modal, useLink, api, toast, cn, ask, askText } from "../ui";
import { MediaPicker } from "../media-picker";
import { PublicationSelect, PublicationsManager } from "./publications";
import { BulkBar, Tick } from "./book-bulk";

const NotionEditor = dynamic(() => import("../notion/editor"), { ssr: false, loading: () => <p className="p-6 text-zinc-500">Opening the editor…</p> });
type B = { id: string; slug: string; title: string; subtitle?: string; author?: string; category?: string; cover_url?: string; icon?: string; status: string; layout: string; chapters: number; library?: string };
type N = { id: string; parent_id: string | null; kind: string; position: number; title: string; slug: string; status: string; has_text: boolean };

/* ------------------------------------------------------------------ bookshelf */
export function BooksPanel() {
  const [books, setBooks] = useState<B[] | null>(null); const [nw, setNw] = useState(false); const [shelves, setShelves] = useState(false); const [pubs, setPubs] = useState(false); const [f, setF] = useState({ title: "", author: "Śrī Śrīmad Gour Govinda Swāmī Gurudeva", category: "" });
  const lib = "main"; const [sel, setSel] = useState<Set<string>>(new Set());
  const tick = (ids: string[], v: boolean) => setSel((x) => { const y = new Set(x); ids.forEach((i) => (v ? y.add(i) : y.delete(i))); return y; });
  const load = () => api<B[]>("/api/admin/books").then(setBooks).catch((e) => toast(e.message, true));
  useEffect(() => { load(); }, []);
  useLink((id) => { if (id === "new") setNw(true); else if (id) location.assign(`/admin/books/${id}`); });
  const mine = useMemo(() => (books || []).filter((b) => (b.library || "main") === lib), [books, lib]);
  const cats = useMemo(() => Array.from(new Set(mine.map((b) => b.category || "Books"))), [mine]);
  return (
    <div>
      <PageHeader icon={BookOpen} title="Books" description="Open a book to write its chapters, change its cover or publish it."><Btn onClick={() => setShelves(true)}>Shelves</Btn><Btn onClick={() => setPubs(true)}>Publications</Btn><Link href="/admin/books/import" className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-[13px] font-medium shadow-xs hover:bg-zinc-100"><FileUp className="size-4" />From PDF, EPUB or Word</Link><Btn kind="primary" onClick={() => setNw(true)}><Plus />New book</Btn></PageHeader>
      {shelves && <ShelvesManager onClose={() => setShelves(false)} />}{pubs && <PublicationsManager onClose={() => { setPubs(false); load(); }} />}
      <div className="mb-5 flex flex-wrap items-center gap-3"><p className="text-[13px] text-zinc-500">{books ? `${mine.length} ${mine.length === 1 ? "book" : "books"}` : ""}</p>{mine.some((b) => b.status !== "published") && <Btn size="sm" onClick={async () => { const n = mine.filter((b) => b.status !== "published").length; if (!(await ask(`Publish all ${n} drafts here now?`))) return; try { const r = await api<{ n: number }>("/api/admin/books/bulk", "POST", { op: "publish", library: lib }); toast(`${r.n} books published.`); load(); } catch (e: any) { toast(e.message, true); } }}>{((n) => (n === 1 ? "Publish the draft" : `Publish all ${n} drafts`))(mine.filter((b) => b.status !== "published").length)}</Btn>}</div>
      {books && !books.length && <Empty icon={BookOpen} title="No books yet" text="Make the first book, then add its parts and chapters."><Btn kind="primary" onClick={() => setNw(true)}><Plus />New book</Btn></Empty>}
      <BulkBar ids={[...sel]} total={mine.length} library="main" opt={{ shelves: cats.filter((c) => c !== "Books") }} onAll={() => tick(mine.map((b) => b.id), true)} onClear={() => setSel(new Set())} onDone={load} />
      {cats.map((c) => { const here = mine.filter((b) => (b.category || "Books") === c); const on = here.filter((b) => sel.has(b.id)).length; return (
        <section key={c} className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold text-zinc-500"><Tick on={on === here.length && on > 0} mixed={on > 0 && on < here.length} label={`Tick every book on “${c}”`} onChange={(v) => tick(here.map((b) => b.id), v)} />{c} <span className="font-normal text-zinc-400">{here.length}</span></h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">{here.map((b) => (
            <Link key={b.id} href={`/admin/books/${b.id}`} className="group relative" onClick={(e) => { if (sel.size) { e.preventDefault(); tick([b.id], !sel.has(b.id)); } }}>
              <Tick on={sel.has(b.id)} label={`Tick “${b.title}”`} onChange={(v) => tick([b.id], v)} className={cn("absolute left-2 top-2 z-10 shadow-sm", sel.size ? "" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")} />
              <div className={cn("relative aspect-[3/4] overflow-hidden rounded-[3px_10px_10px_3px] border border-zinc-200 bg-gradient-to-br from-[#7a3208] to-[#3d1500] shadow-sm transition group-hover:-translate-y-1 group-hover:shadow-lg", sel.has(b.id) && "ring-2 ring-[#853500] ring-offset-2")}>
                {b.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={b.cover_url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center text-white"><span className="h-px w-8 bg-[#e8c79a]/70" /><span className="font-serif text-[14px] leading-snug">{b.title}</span><span className="h-px w-8 bg-[#e8c79a]/70" /></div>}
                <span className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 to-transparent" />{b.status !== "published" && <Badge className="absolute right-2 top-2">Draft</Badge>}</div>
              <p className="mt-2 truncate text-[13px] font-medium">{b.title}</p><p className="text-[12px] text-zinc-500">{b.chapters} {b.chapters === 1 ? "chapter" : "chapters"}</p>
            </Link>))}</div>
        </section>); })}
      {nw && <Modal title="New book" onClose={() => setNw(false)}>
        <div className="space-y-4"><Field label="Title"><Input autoFocus value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><Field label="Author"><Input value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} /></Field>
          <Field label="Shelf" hint="Books on the same shelf are shown together, e.g. “Gopal Jiu Publications”, “Translations”, “Magazines”."><Input list="shelves" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /><datalist id="shelves">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field></div>
        <div className="mt-5 flex justify-end gap-2"><Btn onClick={() => setNw(false)}>Cancel</Btn><Btn kind="primary" disabled={!f.title.trim()} onClick={async () => { try { const r = await api<{ id: string }>("/api/admin/books", "POST", f); window.location.href = `/admin/books/${r.id}`; } catch (e: any) { toast(e.message, true); } }}>Create</Btn></div>
      </Modal>}
    </div>
  );
}

/* ------------------------------------------------------------------ one book */
export function BookEditor({ id }: { id: string }) {
  const [book, setBook] = useState<any>(null); const [nodes, setNodes] = useState<N[]>([]); const [cur, setCur] = useState<string | null>(null); const [open, setOpen] = useState<Record<string, boolean>>({});
  const load = useCallback(() => api<{ book: any; nodes: N[] }>(`/api/admin/books/${id}`).then((r) => { setBook(r.book); setNodes(r.nodes); }).catch((e) => toast(e.message, true)), [id]);
  useEffect(() => { load(); }, [load]);
  const kids = (p: string | null) => nodes.filter((n) => n.parent_id === p).sort((a, b) => a.position - b.position);
  const add = async (parent: string | null, kind = "chapter") => { const title = (await askText(kind === "part" ? "Name of the part" : "Chapter title")); if (!title) return; const r = await api<{ id: string }>(`/api/admin/books/${id}/nodes`, "POST", { parent_id: parent, title, kind }); if (parent) setOpen((o) => ({ ...o, [parent]: true })); await load(); setCur(r.id); };
  const move = async (n: N, parent: string | null, position: number) => { await api(`/api/admin/books/${id}/nodes`, "PATCH", { id: n.id, parent_id: parent, position }).catch((e) => toast(e.message, true)); load(); };
  const del = async (n: N) => { if (!(await ask(`Delete “${n.title}” and everything inside it?`))) return; await api(`/api/admin/nodes/${n.id}`, "DELETE"); if (cur === n.id) setCur(null); load(); };
  if (!book) return <div className="p-10 text-zinc-500">Opening…</div>;
  const number = (() => { const m: Record<string, string> = {}; const walk = (p: string | null, pre: string) => kids(p).forEach((n, i) => { m[n.id] = pre ? `${pre}.${i + 1}` : `${i + 1}`; walk(n.id, m[n.id]); }); walk(null, ""); return m; })();

  const Tree = ({ p, depth }: { p: string | null; depth: number }) => <>{kids(p).map((n, i, arr) => { const ch = kids(n.id); const prev = arr[i - 1]; return (
    <div key={n.id}>
      <div className={cn("group flex h-8 items-center gap-1 rounded-md pr-1 text-[13px]", cur === n.id ? "bg-[#f3e4d8] font-medium text-[#6d2b00]" : "hover:bg-zinc-100")} style={{ paddingLeft: 4 + depth * 14 }}>
        <button onClick={() => setOpen((o) => ({ ...o, [n.id]: !o[n.id] }))} className="flex size-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-200"><ChevronRight className={cn("size-3.5 transition", open[n.id] && "rotate-90", !ch.length && "opacity-30")} /></button>
        <button onClick={() => setCur(n.id)} className="flex min-w-0 flex-1 items-center gap-1.5 text-left">{n.kind === "part" ? <Folder className="size-4 shrink-0 text-zinc-500" /> : <FileText className="size-4 shrink-0 text-zinc-400" />}<span className="text-[11.5px] tabular-nums text-zinc-400">{number[n.id]}</span><span className="truncate">{n.title}</span>{!n.has_text && n.kind !== "part" && <span className="size-1.5 shrink-0 rounded-full bg-amber-400" title="No text yet" />}</button>
        <span className="hidden items-center group-hover:flex">
          <button title="Move up" onClick={() => move(n, n.parent_id, i - 1)} className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200"><ArrowUp className="size-3.5" /></button>
          <button title="Move down" onClick={() => move(n, n.parent_id, i + 1)} className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200"><ArrowDown className="size-3.5" /></button>
          {prev && <button title="Put inside the one above" onClick={() => move(n, prev.id, 999)} className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200"><ArrowRight className="size-3.5" /></button>}
          {n.parent_id && <button title="Move out one level" onClick={() => { const par = nodes.find((x) => x.id === n.parent_id)!; move(n, par.parent_id, par.position + 1); }} className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200"><ArrowLeft className="size-3.5" /></button>}
          <button title="Add a chapter inside" onClick={() => add(n.id)} className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200"><Plus className="size-3.5" /></button>
          <button title="Delete" onClick={() => del(n)} className="rounded p-0.5 text-red-500 hover:bg-zinc-200"><Trash2 className="size-3.5" /></button>
        </span>
      </div>
      {open[n.id] && <Tree p={n.id} depth={depth + 1} />}
    </div>); })}</>;

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 h-screen w-[300px] shrink-0 overflow-y-auto border-r border-zinc-200 bg-white p-3">
        <Link href="/admin/books" className="mb-3 flex items-center gap-1.5 px-1 text-[12.5px] text-zinc-500 hover:text-zinc-900"><ArrowLeft className="size-4" />All books</Link>
        <Link href={`/admin/books/import?into=${id}`} className="mb-3 block px-1 text-[12px] text-zinc-500 underline hover:text-zinc-900">Replace this book’s chapters from a file</Link>
        <button onClick={() => setCur(null)} className={cn("mb-3 flex w-full items-center gap-3 rounded-lg border p-2.5 text-left", !cur ? "border-[#853500] bg-[#fdf6f0]" : "border-zinc-200 hover:bg-zinc-50")}>
          <span className="flex h-14 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[2px_6px_6px_2px] bg-zinc-800 text-[16.5px]">{book.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={book.cover_url} alt="" className="h-full w-full object-cover" /> : book.icon || "📖"}</span>
          <span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{book.title}</span><span className="flex items-center gap-1 text-[11.5px] text-zinc-500"><Settings2 className="size-3" />Book details & layout</span></span>
        </button>
        <div className="mb-1 flex items-center justify-between px-1 text-[11.5px] font-medium text-zinc-500"><span>Contents</span><span className="flex gap-1"><button onClick={() => add(null, "part")} className="rounded px-1.5 py-0.5 hover:bg-zinc-100">+ Part</button><button onClick={() => add(null)} className="rounded px-1.5 py-0.5 hover:bg-zinc-100">+ Chapter</button></span></div>
        {nodes.length ? <Tree p={null} depth={0} /> : <p className="px-2 py-3 text-[12.5px] text-zinc-500">No chapters yet. Add a part (like “Volume One”) or a chapter.</p>}
      </aside>
      <main className="min-w-0 flex-1">{cur ? <NodeEditor key={cur} id={cur} book={book} number={number[cur]} onChanged={load} /> : <BookDetails book={book} onSaved={load} />}</main>
    </div>
  );
}

function BookDetails({ book, onSaved }: { book: any; onSaved: () => void }) {
  const [b, setB] = useState(book); const [busy, setBusy] = useState(false); const [pic, setPic] = useState(false);
  const set = (k: string, v: any) => setB((p: any) => ({ ...p, [k]: v }));
  const save = async (extra: any = {}) => { setBusy(true); try { await api(`/api/admin/books/${book.id}`, "PATCH", { ...b, ...extra }); toast("Saved."); onSaved(); if (extra.status) set("status", extra.status); } catch (e: any) { toast(e.message, true); } finally { setBusy(false); } };
  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="mb-6 flex items-center justify-between"><h1 className="text-[20px] font-semibold tracking-tight">Book details</h1><div className="flex gap-2">{b.status === "published" && <a href={`/books/${b.slug}`} target="_blank"><Btn><ExternalLink />View</Btn></a>}<Btn onClick={() => save({ status: b.status === "published" ? "draft" : "published" })}>{b.status === "published" ? "Hide" : "Publish"}</Btn><Btn kind="primary" busy={busy} onClick={() => save()}>Save</Btn></div></div>
      <div className="grid gap-6 sm:grid-cols-[180px_minmax(0,1fr)]">
        <div><button onClick={() => setPic(true)} className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-[3px_10px_10px_3px] border border-dashed border-zinc-300 bg-zinc-50 text-[12.5px] text-zinc-500 hover:border-zinc-400">{b.cover_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={b.cover_url} alt="" className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-1"><ImageIcon className="size-5" />Choose cover</span>}</button>{b.cover_url && <button onClick={() => set("cover_url", "")} className="mt-1 text-[11.5px] text-zinc-500">Remove cover</button>}
          <Field label="Icon (emoji)" className="mt-4"><Input value={b.icon || ""} onChange={(e) => set("icon", e.target.value)} placeholder="📖" /></Field></div>
        <div className="space-y-4">
          <Field label="Title"><Input value={b.title} onChange={(e) => set("title", e.target.value)} /></Field>
          <Field label="Subtitle"><Input value={b.subtitle || ""} onChange={(e) => set("subtitle", e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Author"><Input value={b.author || ""} onChange={(e) => set("author", e.target.value)} /></Field><Field label="Shelf"><Input value={b.category || ""} onChange={(e) => set("category", e.target.value)} placeholder="e.g. Gopal Jiu Publications" /></Field></div>
          <div className="grid gap-4 sm:grid-cols-3"><Field label="Publication"><PublicationSelect value={b.publisher} onChange={(v) => set("publisher", v)} /></Field><Field label="Year"><Input value={b.year || ""} onChange={(e) => set("year", e.target.value)} /></Field><Field label="Language"><Select value={b.language} onChange={(e) => set("language", e.target.value)}>{[["en", "English"], ["or", "Odia"], ["hi", "Hindi"], ["bn", "Bengali"], ["ru", "Russian"], ["es", "Spanish"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field></div>
          <Field label="About the book"><Textarea rows={4} value={b.description || ""} onChange={(e) => set("description", e.target.value)} /></Field>
          <Field label="Web address" hint={`taptajivanam.com/books/${b.slug}`}><Input value={b.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
        </div>
      </div>
      <h2 className="mb-3 mt-8 text-[14px] font-semibold">Layout</h2>
      <div className="grid gap-3 sm:grid-cols-2">{LAYOUTS.map(([k, l, d]) => <button key={k} onClick={() => set("layout", k)} className={cn("rounded-xl border p-4 text-left transition", b.layout === k ? "border-[#853500] bg-[#fdf6f0] ring-1 ring-[#853500]" : "border-zinc-200 hover:bg-zinc-50")}><LayoutSketch k={k} /><p className="mt-3 font-medium">{l}</p><p className="text-[12.5px] text-zinc-500">{d}</p></button>)}</div>
      <div className="mt-10 flex justify-end border-t border-zinc-200 pt-5"><Btn kind="danger" onClick={async () => { if (!(await ask("Delete this whole book and all its chapters?"))) return; await api(`/api/admin/books/${book.id}`, "DELETE"); window.location.href = "/admin/books"; }}><Trash2 />Delete book</Btn></div>
      {pic && <MediaPicker onClose={() => setPic(false)} onPick={(i) => { set("cover_url", i[0].url); setPic(false); }} />}
    </div>
  );
}
function LayoutSketch({ k }: { k: string }) {
  const bar = "rounded-full bg-zinc-200"; return (
    <div className="flex h-20 gap-2 rounded-lg bg-zinc-50 p-2.5">
      {k === "classic" && <><div className="w-1/3 space-y-1.5">{[1, 2, 3, 4].map((i) => <div key={i} className={`h-1.5 ${bar}`} />)}</div><div className="flex-1 space-y-1.5"><div className="h-2.5 w-2/3 rounded bg-zinc-300" />{[1, 2, 3].map((i) => <div key={i} className={`h-1.5 ${bar}`} />)}</div></>}
      {k === "scripture" && <div className="flex flex-1 flex-col items-center justify-center gap-1.5"><div className="h-1.5 w-1/2 rounded-full bg-amber-300" /><div className="h-1.5 w-2/3 rounded-full bg-amber-200" /><div className="mt-1 h-1.5 w-5/6 rounded-full bg-zinc-200" /><div className="h-1.5 w-5/6 rounded-full bg-zinc-200" /></div>}
      {k === "cards" && <div className="grid flex-1 grid-cols-3 gap-1.5">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="rounded bg-zinc-200" />)}</div>}
      {k === "single" && <><div className="w-1/4 space-y-1">{[1, 2, 3, 4, 5].map((i) => <div key={i} className={`h-1 ${bar}`} />)}</div><div className="flex-1 space-y-1">{[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} className={`h-1 ${bar}`} />)}</div></>}
    </div>
  );
}

function NodeEditor({ id, book, number, onChanged }: { id: string; book: any; number?: string; onChanged: () => void }) {
  const [n, setN] = useState<any>(null); const blocks = useRef<any[]>([]); const [title, setTitle] = useState(""); const [state, setState] = useState("Saved"); const t = useRef<any>(null);
  useEffect(() => { api(`/api/admin/nodes/${id}`).then((r) => { setN(r); setTitle(r.title); blocks.current = r.blocks || []; }).catch((e) => toast(e.message, true)); }, [id]);
  const save = useCallback(async (extra: any = {}) => { setState("Saving…"); try { await api(`/api/admin/nodes/${id}`, "PATCH", { title, blocks: blocks.current, ...extra }); setState("Saved"); if (extra.title !== undefined || extra.kind || extra.status) onChanged(); } catch (e: any) { toast(e.message, true); setState("Not saved"); } }, [id, title, onChanged]);
  const later = () => { setState("Editing…"); clearTimeout(t.current); t.current = setTimeout(() => save(), 1200); };
  if (!n) return <p className="p-8 text-zinc-500">Opening…</p>;
  return (
    <div>
      <div className="sticky top-0 z-20 flex h-12 items-center gap-2 border-b border-zinc-200 bg-white/95 px-5 backdrop-blur">
        <span className="truncate text-[12.5px] text-zinc-500">{book.title} <ChevronRight className="inline size-3.5" /> {number} {title}</span><span className="ml-auto text-[12px] text-zinc-400">{state}</span>
        <Select value={n.kind} onChange={(e) => { setN({ ...n, kind: e.target.value }); save({ kind: e.target.value }); }} className="!h-8 !w-36"><option value="part">Part</option><option value="chapter">Chapter</option><option value="section">Section</option></Select>
        <Select value={n.status} onChange={(e) => { setN({ ...n, status: e.target.value }); save({ status: e.target.value }); }} className="!h-8 !w-32"><option value="published">Shown</option><option value="draft">Hidden</option></Select>
      </div>
      <div className="site-canvas mx-auto max-w-[860px] px-6 pb-40 pt-12 sm:px-14">
        <p className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-saffron">{n.kind === "part" ? "Part" : "Chapter"} {number}</p>
        <input value={title} onChange={(e) => { setTitle(e.target.value); later(); }} onBlur={() => title !== n.title && save({ title })} className="mt-1 w-full bg-transparent text-[31.5px] font-bold tracking-[-0.03em] outline-none" />
        <div className="-mx-[54px] mt-4"><NotionEditor initial={blocks.current} pageId="" onChange={(b) => { blocks.current = b; later(); }} /></div>
      </div>
    </div>
  );
}

const SIZES: [string, string][] = [["small", "Small covers"], ["medium", "Medium covers"], ["large", "Large covers"]];
const COLORS = ["#b45309", "#2563eb", "#059669", "#7c3aed", "#db2777", "#0891b2", "#65a30d", "#dc2626", "#525252"];
/** Shelves: their order, colour, a line about each, and how large the covers are shown. */
function ShelvesManager({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<{ name: string; extra: any; n: number }[] | null>(null); const [nw, setNw] = useState("");
  const load = useCallback(async () => {
    const [v, b] = await Promise.all([api<any[]>("/api/admin/vocab?kind=shelf"), api<any[]>("/api/admin/books")]);
    const names = Array.from(new Set([...v.map((r) => r.name), ...b.map((x) => x.category).filter(Boolean)]));
    setRows(names.map((n) => ({ name: n, extra: v.find((r) => r.name === n)?.extra || {}, n: b.filter((x) => x.category === n).length })).sort((a, c) => (a.extra.position ?? 999) - (c.extra.position ?? 999) || a.name.localeCompare(c.name)));
  }, []);
  useEffect(() => { load(); }, [load]);
  const save = async (name: string, extra: any) => { await api("/api/admin/vocab", "POST", { kind: "shelf", name, extra }); };
  const upd = (i: number, k: string, v: any) => setRows((r) => r && r.map((x, j) => (j === i ? { ...x, extra: { ...x.extra, [k]: v } } : x)));
  const saveAll = async () => { if (!rows) return; for (const [i, r] of rows.entries()) await save(r.name, { ...r.extra, position: i }); toast("Shelves saved."); onClose(); };
  const move = (i: number, d: number) => setRows((r) => { if (!r) return r; const x = [...r]; const [y] = x.splice(i, 1); x.splice(i + d, 0, y); return x; });
  return (
    <Modal wide title="Shelves" description="The order of the shelves on the Books page, their colour, a line about each, and how large their covers are shown." onClose={onClose}>
      <div className="space-y-2">{rows?.map((r, i) => (
        <div key={r.name} className="grid items-center gap-2 rounded-lg border border-zinc-200 p-2.5 sm:grid-cols-[auto_1fr_150px_auto]">
          <div className="flex gap-1"><Btn size="icon" kind="soft" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Btn><Btn size="icon" kind="soft" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Btn></div>
          <div className="min-w-0"><Input defaultValue={r.name} onBlur={async (e) => { const t = e.target.value.trim(); if (t && t !== r.name) { await api("/api/admin/vocab", "PATCH", { kind: "shelf", from: r.name, to: t }); load(); } }} /><Input className="mt-1.5" placeholder="A line about this shelf (optional)" value={r.extra.description || ""} onChange={(e) => upd(i, "description", e.target.value)} /></div>
          <Select value={r.extra.size || "small"} onChange={(e) => upd(i, "size", e.target.value)}>{SIZES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
          <div className="flex flex-wrap gap-1">{COLORS.map((c) => <button key={c} onClick={() => upd(i, "color", c)} className={cn("size-5 rounded-full border-2", r.extra.color === c ? "border-zinc-900" : "border-white")} style={{ background: c }} />)}</div>
        </div>))}</div>
      <div className="mt-3 flex gap-2"><Input value={nw} onChange={(e) => setNw(e.target.value)} placeholder="New shelf name" /><Btn onClick={async () => { if (!nw.trim()) return; await save(nw.trim(), { size: "small" }); setNw(""); load(); }}><Plus />Add</Btn></div>
      <div className="mt-4 flex justify-end gap-2"><Btn onClick={onClose}>Cancel</Btn><Btn kind="primary" onClick={saveAll}>Save</Btn></div>
    </Modal>
  );
}
