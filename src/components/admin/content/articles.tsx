"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Plus, Search, Trash2, ExternalLink, ArrowLeft, Image as ImageIcon, UserRound, Layers, FolderOpen, X, ListTodo, Headphones, ChevronRight } from "lucide-react";
import { AiAssist } from "../ai-assist";
import { ShelfPic } from "@/components/articles/marks";
import { MADE, ORIGINS, ORIGIN_AUTHOR, ORIGIN_NAME, lacksSource, toMade, type Origin } from "@/lib/content/article-origin";
import { Btn, Badge, Card, Field, Input, Select, Textarea, PageHeader, Empty, Modal, api, toast, cn } from "../ui";
import { MediaPicker } from "../media-picker";
import { ArticleSource, Choose } from "./article-source";
import { useTicks, TickBar, DraftsButton, Tick } from "./bulk";

const NotionEditor = dynamic(() => import("../notion/editor"), { ssr: false });
type Row = { id: string; slug: string; title: string; subtitle: string | null; author: string | null; series: string | null; series_part: number | null; section: string | null; origin: string; made: any; source: string | null; date: string | null; status: string; cover: string | null; blocks: number };
type F = { name: string; n: number };
type Ready = { slug: string; title: string; series: string | null; section: string | null; cover: string | null; origin: string };
type Data = { rows: Row[]; total: number; per: number; authors: F[]; series: F[]; sections: F[]; origins: F[]; made: F[]; needs: Record<string, number>; column: boolean; ready: Ready[] };
const NEEDS: [string, string][] = [["source", "No source named"], ["text", "No text yet"], ["summary", "No summary"], ["section", "No subject"]];

/** One group of the list on the left. Long groups show the first ones and a small search. */
function Facet({ title, icon: I, items, value, onPick }: { title: string; icon: any; items: (F & { label?: string })[]; value?: string; onPick: (v: string) => void }) {
  const [q, setQ] = useState(""); const [all, setAll] = useState(false); const fold = (x: string) => x.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (!items.length) return null; const hit = q ? items.filter((x) => fold(x.label || x.name).includes(fold(q))) : items; const list = all || q ? hit : hit.slice(0, 7);
  return <div className="mb-5"><p className="mb-1 flex items-center gap-1.5 px-2 text-[12px] font-medium text-zinc-500"><I className="size-3.5" />{title}</p>
    {all && items.length > 14 && <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find…" className="mb-1 !h-8" />}
    <div className={all ? "max-h-[320px] overflow-y-auto" : ""}>{list.map((x) => <button key={x.name} onClick={() => onPick(x.name)} aria-pressed={value === x.name} className={cn("flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-zinc-100", value === x.name && "bg-zinc-900 text-white hover:bg-zinc-800")}><span className="truncate">{x.label || x.name}</span><span className="text-[11.5px] tabular-nums opacity-60">{x.n}</span></button>)}</div>
    {items.length > 7 && <button onClick={() => { setAll(!all); setQ(""); }} className="px-2 py-1 text-[12px] text-zinc-500 hover:text-zinc-900">{all ? "Show fewer" : `Show all ${items.length}`}</button>}
  </div>;
}

export function ArticlesPanel() {
  const [data, setData] = useState<Data | null>(null); const [f, setF] = useState<Record<string, string>>({}); const [q, setQ] = useState(""); const [page, setPage] = useState(1); const t = useRef<any>(null);
  const [edit, setEdit] = useState<string | null>(null); const [issueFor, setIssueFor] = useState<string | null>(null); const [authorsOpen, setAuthorsOpen] = useState(false); const [ready, setReady] = useState<Ready | null>(null); const [showReady, setShowReady] = useState(false);
  useEffect(() => { const u = new URLSearchParams(location.search); if (u.get("edit")) setEdit(u.get("edit")); else if (u.get("new")) { setIssueFor(u.get("issue")); setEdit("new"); } }, []);
  const load = useCallback(() => { const u = new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v))); u.set("page", String(page)); u.set("per", "100"); api<Data>(`/api/admin/articles?${u}`).then(setData).catch((e) => toast(e.message, true)); }, [f, page]);
  useEffect(() => { load(); }, [load]);
  const put = (o: Record<string, string>) => { setPage(1); setF((p) => ({ ...p, ...o })); };
  const pick = (k: string) => (v: string) => put({ [k]: f[k] === v ? "" : v });
  const tk = useTicks(); const [busy, setBusy] = useState(false);
  const setMany = async (k: string, v: string) => { setBusy(true); try { const r = await api<{ n: number }>("/api/admin/articles", "PATCH", { ids: tk.ids, set: { [k]: v } }); toast(`${r.n} ${r.n === 1 ? "article" : "articles"} changed.`); tk.clear(); load(); } catch (e: any) { toast(e.message, true); } finally { setBusy(false); } };
  if (edit) return <ArticleEditor id={edit} lists={data} issue={issueFor} ready={ready} onClose={() => { setEdit(null); setIssueFor(null); setReady(null); history.replaceState(null, "", location.pathname); load(); }} />;
  const label = (k: string, v: string) => (k === "origin" ? ORIGIN_NAME[v as Origin] || v : k === "made" ? MADE.find((m) => m[0] === v)?.[1] || v : k === "need" ? NEEDS.find((n) => n[0] === v)?.[1] || v : v);
  const active = Object.entries(f).filter(([k, v]) => v && !["q", "status", "sort"].includes(k)); const pages = data ? Math.ceil(data.total / data.per) : 1;
  const num = (l: F[] | undefined, k: string) => l?.find((x) => x.name === k)?.n || 0; const unfinished = NEEDS.filter(([k]) => data?.needs?.[k]);
  return (
    <div>
      <PageHeader icon={FileText} title="Articles" description="Each article says whose words it holds and what it is made from, so that anyone can find it on the website.">
        <a href="/teachings/articles" target="_blank"><Btn><ExternalLink />View on website</Btn></a><Btn onClick={() => setAuthorsOpen(true)}><UserRound />Authors</Btn><Btn kind="primary" onClick={() => setEdit("new")}><Plus />New article</Btn>
      </PageHeader>
      {data && !data.column && <p role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">The database is not ready to keep lectures and books as sources. Everything else is saved. Until it is, name the source under “First published in”.</p>}
      {/* whose words */}
      <div className="mb-6 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">{ORIGINS.map(([k, l]) => <button key={k} onClick={() => pick("origin")(k)} aria-pressed={f.origin === k} className={cn("flex items-center gap-3 rounded-xl border bg-white p-3 text-left shadow-xs transition", f.origin === k ? "border-zinc-900 ring-1 ring-zinc-900" : "border-zinc-200 hover:border-zinc-300")}><ShelfPic origin={k} size={38} /><span className="min-w-0"><span className="block truncate text-[13.5px] font-medium">{l}</span><span className="block text-[12px] text-zinc-500">{num(data?.origins, k)} {num(data?.origins, k) === 1 ? "article" : "articles"}</span></span></button>)}</div>
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-32px)] lg:self-start lg:overflow-y-auto">
          {unfinished.length > 0 && <Facet title="To complete" icon={ListTodo} value={f.need} onPick={pick("need")} items={unfinished.map(([k, l]) => ({ name: k, label: l, n: data!.needs[k] }))} />}
          <Facet title="Made from" icon={Headphones} value={f.made} onPick={pick("made")} items={MADE.filter(([k]) => num(data?.made, k)).map(([k, l]) => ({ name: k, label: l, n: num(data?.made, k) }))} />
          <Facet title="Subjects" icon={FolderOpen} value={f.section} onPick={pick("section")} items={data?.sections || []} />
          <Facet title="Series" icon={Layers} value={f.series} onPick={pick("series")} items={data?.series || []} />
          <Facet title="Authors" icon={UserRound} value={f.author} onPick={pick("author")} items={data?.authors || []} />
        </aside>
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1"><Search className="absolute left-2.5 top-2.5 size-4 text-zinc-400" /><Input value={q} onChange={(e) => { setQ(e.target.value); clearTimeout(t.current); t.current = setTimeout(() => put({ q: e.target.value }), 300); }} placeholder="Search titles and text (no diacritics needed)" className="pl-8" /></div>
            {data && data.rows.length > 0 && (() => { const on = data.rows.filter((r) => tk.has(r.id)).length; return <Tick on={on === data.rows.length} mixed={on > 0 && on < data.rows.length} label="Tick every article shown" onChange={(v) => tk.tick(data.rows.map((r) => r.id), v)} />; })()}
            <Select value={f.status || ""} onChange={(e) => put({ status: e.target.value })} className="!w-auto"><option value="">Live and hidden</option><option value="published">Live</option><option value="draft">Hidden</option></Select>
            <Select aria-label="Order" value={f.sort || ""} onChange={(e) => put({ sort: e.target.value })} className="!w-auto"><option value="">Newly added</option><option value="updated">Last changed</option><option value="series">By series</option><option value="title">A to Z</option></Select>
          </div>
          {!active.length && !f.q && !f.status && !!data?.needs?.hidden && <div className="mb-3 flex flex-wrap items-center gap-2"><DraftsButton kind="articles" n={data.needs.hidden} word="articles" onDone={load} /></div>}
          <TickBar kind="articles" word={["article", "articles"]} ids={tk.ids} total={data?.rows.length || 0} onAll={() => tk.tick((data?.rows || []).map((r) => r.id), true)} onClear={tk.clear} onDone={load}>
            <Select aria-label="Whose words" disabled={busy} value="" onChange={(e) => e.target.value && setMany("origin", e.target.value)} className="!h-8 !w-auto"><option value="">Whose words…</option>{ORIGINS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            {!!data?.sections.length && <Select aria-label="Subject" disabled={busy} value="" onChange={(e) => e.target.value && setMany("section", e.target.value)} className="!h-8 !w-auto"><option value="">Subject…</option>{data.sections.map((x) => <option key={x.name}>{x.name}</option>)}</Select>}
            {!!data?.series.length && <Select aria-label="Series" disabled={busy} value="" onChange={(e) => e.target.value && setMany("series", e.target.value)} className="!h-8 !w-auto"><option value="">Series…</option>{data.series.map((x) => <option key={x.name}>{x.name}</option>)}</Select>}
          </TickBar>
          {active.length > 0 && <div className="mb-3 flex flex-wrap items-center gap-1.5"><span className="mr-1 text-[12.5px] text-zinc-500">{data?.total || 0} found</span>{active.map(([k, v]) => <Badge key={k} tone="outline">{label(k, v)}<button aria-label={`Remove ${label(k, v)}`} onClick={() => put({ [k]: "" })}><X /></button></Badge>)}</div>}
          {data && !data.rows.length ? <Empty icon={FileText} title={active.length || f.q || f.status ? "Nothing matches" : "No articles written here yet"} text={active.length || f.q || f.status ? "Try another filter or word." : "Write the first one. You will be asked whose words it holds and what it is made from."}><Btn kind="primary" onClick={() => setEdit("new")}><Plus />New article</Btn></Empty> :
            <Card className="divide-y divide-zinc-100">{data?.rows.map((r) => { const m = toMade(r.made); return (
              <div key={r.id} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setEdit(r.id)} onClick={() => (tk.ids.length ? tk.tick([r.id], !tk.has(r.id)) : setEdit(r.id))} className={cn("flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-zinc-50", tk.has(r.id) && "bg-zinc-50")}>
                <Tick on={tk.has(r.id)} label={`Tick ${r.title}`} onChange={(v) => tk.tick([r.id], v)} />
                {r.cover ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.cover} alt="" className="size-10 shrink-0 rounded-md object-cover object-top" /> : <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-400"><FileText className="size-4" /></span>}
                <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium">{r.title}</span><span className="block truncate text-[12px] text-zinc-500">{[r.origin === "gurudeva" ? null : r.author || ORIGIN_NAME[r.origin as Origin], m.sources[0] && `From ${m.sources[0].title}${m.sources.length > 1 ? ` and ${m.sources.length - 1} more` : ""}`, r.series && `${r.series}${r.series_part ? `, part ${r.series_part}` : ""}`, r.section].filter(Boolean).join(" · ") || "No details yet"}</span></span>
                {r.origin === "gurudeva" && <Badge className="max-sm:hidden !bg-[#f7ece4] !text-[#853500]">His own words</Badge>}{lacksSource(r) && <Badge tone="amber">No source</Badge>}{!r.blocks && <Badge tone="outline">Empty</Badge>}{r.status !== "published" && <Badge>Hidden</Badge>}
              </div>); })}</Card>}
          {pages > 1 && <div className="mt-4 flex items-center justify-center gap-3 text-[13px] text-zinc-500"><Btn size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Btn>Page {page} of {pages}<Btn size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Btn></div>}
          {!!data?.ready.length && !active.length && !f.q && !f.status && <div className="mt-8"><button onClick={() => setShowReady(!showReady)} aria-expanded={showReady} className="flex items-center gap-1.5 text-[13px] font-medium text-zinc-700 hover:text-zinc-950"><ChevronRight className={cn("size-4 transition", showReady && "rotate-90")} />{data.ready.length} articles that came with the website</button>
            {showReady && <><p className="mb-3 mt-1 pl-[22px] text-[12.5px] text-zinc-500">They are already live. Open one to change it; your version then takes its place at the same address.</p><Card className="divide-y divide-zinc-100">{data.ready.map((r) => <button key={r.slug} onClick={() => { setReady(r); setEdit("new"); }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-zinc-50">{r.cover ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.cover} alt="" loading="lazy" className="size-9 shrink-0 rounded-md object-cover object-top" /> : <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-400"><FileText className="size-4" /></span>}<span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium">{r.title}</span><span className="block truncate text-[12px] text-zinc-500">{[ORIGIN_NAME[r.origin as Origin], r.series, r.section].filter(Boolean).join(" · ")}</span></span></button>)}</Card></>}</div>}
        </div>
      </div>
      {authorsOpen && <AuthorsManager onClose={() => { setAuthorsOpen(false); load(); }} />}
    </div>
  );
}

/** Authors: a photo, a role and a few lines about each, shown on the website beside their articles. */
function AuthorsManager({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<{ name: string; extra: any; used?: number }[] | null>(null); const [sel, setSel] = useState<string | null>(null); const [x, setX] = useState<any>(null); const [pic, setPic] = useState(false); const [nw, setNw] = useState("");
  const load = useCallback(async () => {
    const [v, a] = await Promise.all([api<any[]>("/api/admin/vocab?kind=author"), api<Data>("/api/admin/articles")]);
    const names = new Set([...v.map((r) => r.name), ...a.authors.map((r) => r.name)]);
    setRows([...names].sort().map((n) => ({ name: n, extra: v.find((r) => r.name === n)?.extra || {}, used: a.authors.find((r) => r.name === n)?.n || 0 })));
  }, []);
  useEffect(() => { load(); }, [load]);
  const open = (n: string) => { const r = rows?.find((y) => y.name === n); setSel(n); setX({ name: n, ...(r?.extra || {}) }); };
  const save = async () => { if (!x || !sel) return; if (x.name.trim() && x.name.trim() !== sel) await api("/api/admin/vocab", "PATCH", { kind: "author", from: sel, to: x.name.trim() }); await api("/api/admin/vocab", "POST", { kind: "author", name: x.name.trim(), extra: { photo: x.photo || null, role: x.role || null, bio: x.bio || null, position: x.position === "" || x.position == null ? null : Number(x.position) } }); toast("Saved."); setSel(x.name.trim()); load(); };
  return (
    <Modal wide title="Authors" description="Give each author a photo, a role (e.g. Śrīla Gurudeva, Śrīla Guru Mahārāja, disciple) and a few lines. Lower numbers are shown first." onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <div>
          <div className="flex gap-1.5"><Input value={nw} onChange={(e) => setNw(e.target.value)} placeholder="New author" /><Btn size="icon" onClick={async () => { if (!nw.trim()) return; await api("/api/admin/vocab", "POST", { kind: "author", name: nw.trim(), extra: {} }); setNw(""); await load(); open(nw.trim()); }}><Plus /></Btn></div>
          <div className="mt-2 max-h-[52vh] overflow-y-auto">{rows?.map((r) => <button key={r.name} onClick={() => open(r.name)} className={cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-zinc-100", sel === r.name && "bg-zinc-100 font-medium")}>{r.extra?.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.extra.photo} alt="" className="size-6 rounded-full object-cover" /> : <span className="flex size-6 items-center justify-center rounded-full bg-zinc-200 text-[10px]">{r.name[0]}</span>}<span className="flex-1 truncate">{r.name}</span><span className="text-[11.5px] text-zinc-400">{r.used}</span></button>)}</div>
        </div>
        {x ? <div className="space-y-3">
          <div className="flex items-center gap-3">{x.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={x.photo} alt="" className="size-16 rounded-full object-cover" /> : <span className="flex size-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-400"><UserRound className="size-6" /></span>}<Btn size="sm" onClick={() => setPic(true)}><ImageIcon />{x.photo ? "Change photo" : "Add photo"}</Btn>{x.photo && <Btn size="sm" onClick={() => setX({ ...x, photo: null })}>Remove</Btn>}</div>
          <Field label="Name" hint="Renaming changes it on every article."><Input value={x.name} onChange={(e) => setX({ ...x, name: e.target.value })} /></Field>
          <div className="grid grid-cols-[1fr_90px] gap-2"><Field label="Role"><Input value={x.role || ""} onChange={(e) => setX({ ...x, role: e.target.value })} placeholder="e.g. Disciple of Śrīla Gurudeva" /></Field><Field label="Order"><Input type="number" value={x.position ?? ""} onChange={(e) => setX({ ...x, position: e.target.value })} /></Field></div>
          <Field label="About"><Textarea rows={4} value={x.bio || ""} onChange={(e) => setX({ ...x, bio: e.target.value })} /></Field>
          <div className="flex justify-end"><Btn kind="primary" onClick={save}>Save</Btn></div>
        </div> : <p className="flex items-center justify-center text-[13px] text-zinc-500">Choose an author on the left.</p>}
      </div>
      {pic && <MediaPicker onClose={() => setPic(false)} onPick={(i) => { setX({ ...x, photo: i[0].url }); setPic(false); }} />}
    </Modal>
  );
}

function ArticleEditor({ id, lists: given, onClose, issue, ready }: { id: string; lists: Data | null; onClose: () => void; issue?: string | null; ready?: Ready | null }) {
  const [lists, setLists] = useState(given); useEffect(() => { if (!lists) api<Data>("/api/admin/articles?per=1").then(setLists).catch(() => {}); }, [lists]);
  const [a, setA] = useState<any>(id === "new" && !ready ? { status: "published", topics: [], body: [], issue_id: issue || null, origin: issue ? "devotees" : "taptajivanam", author: issue ? "" : ORIGIN_AUTHOR.taptajivanam, made: {} } : null);
  const [issues, setIssues] = useState<any[]>([]); useEffect(() => { api<any[]>("/api/admin/issues").then(setIssues).catch(() => {}); }, []); const [cur, setCur] = useState(id);
  const [busy, setBusy] = useState(false); const [pic, setPic] = useState(false); const [dirty, setDirty] = useState(false); const body = useRef<any[] | null>(null); const [rev, setRev] = useState(0);
  useEffect(() => { if (ready) { api(`/api/admin/articles/ready?slug=${encodeURIComponent(ready.slug)}`).then(setA).catch((e) => toast(e.message, true)); return; } if (id !== "new") api(`/api/admin/articles/${id}`).then((r) => setA({ ...r, date: r.date?.slice(0, 10) || "" })).catch((e) => toast(e.message, true)); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k: string, v: any) => { setA((p: any) => ({ ...p, [k]: v })); setDirty(true); };
  const save = async () => {
    if (!a.title?.trim()) return toast("Please give a title.", true); setBusy(true);
    const payload = { ...a, body: body.current || a.body || [] };
    try { if (cur === "new") { const r = await api<{ id: string; slug: string }>("/api/admin/articles", "POST", payload); setCur(r.id); setA((p: any) => ({ ...p, slug: r.slug })); } else await api(`/api/admin/articles/${cur}`, "PATCH", payload); toast("Saved."); setDirty(false); }
    catch (e: any) { toast(e.message, true); } finally { setBusy(false); }
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(); } }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  if (!a) return <p className="p-6 text-zinc-500">Opening…</p>;
  return (
    <div className="-mx-4 -my-8 sm:-mx-8">
      <div className="sticky top-0 z-20 flex h-12 items-center gap-2 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur sm:px-8">
        <Btn size="sm" kind="ghost" onClick={() => { if (!dirty || confirm("Leave without saving?")) onClose(); }}><ArrowLeft />Articles</Btn>
        <span className="flex-1 truncate text-[12.5px] text-zinc-500">{dirty ? "Unsaved changes" : cur === "new" ? "New article" : "Saved"}</span>
        <Select value={a.status} onChange={(e) => set("status", e.target.value)} className="!h-8 !w-auto"><option value="published">Live</option><option value="draft">Hidden</option></Select>
        {a.slug && a.status === "published" && <a href={`/teachings/articles/${a.slug}`} target="_blank"><Btn size="sm"><ExternalLink />View</Btn></a>}
        <Btn size="sm" kind="primary" busy={busy} onClick={save}>Save</Btn>
      </div>
      <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {a.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.cover} alt="" className="mb-6 max-h-[320px] max-w-full rounded-xl" />}
          <textarea value={a.title || ""} onChange={(e) => set("title", e.target.value)} rows={1} placeholder="Title" className="w-full resize-none bg-transparent text-[30px] font-bold leading-tight tracking-tight outline-none [field-sizing:content] placeholder:text-zinc-300" />
          <input value={a.subtitle || ""} onChange={(e) => set("subtitle", e.target.value)} placeholder="Subtitle (optional)" className="mt-1 w-full bg-transparent text-[16px] text-zinc-500 outline-none placeholder:text-zinc-300" />
          <div className="site-canvas -mx-[54px] mt-6 min-h-[50vh]"><NotionEditor key={rev} initial={body.current || a.body || []} pageId="" onChange={(b) => { body.current = b; setDirty(true); }} /></div>
        </div>
        <aside className="space-y-4 lg:self-start">
          <ArticleSource a={a} set={set} column={lists?.column !== false} />
          <Card className="space-y-4 p-4">
            <Field label="Author"><Choose word="an author" value={a.author} onChange={(v) => set("author", v)} opts={lists?.authors || []} placeholder="Who wrote it" /></Field>
            <Field label="Subject" hint="What it is about. Visitors filter by it."><Choose word="a subject" value={a.section} onChange={(v) => set("section", v)} opts={lists?.sections || []} placeholder="Choose a subject" /></Field>
            <div className="grid grid-cols-[1fr_72px] gap-2"><Field label="Series"><Choose word="a series" value={a.series} onChange={(v) => set("series", v)} opts={lists?.series || []} placeholder="If part of one" /></Field><Field label="Part"><Input type="number" min={1} value={a.series_part ?? ""} onChange={(e) => set("series_part", e.target.value)} /></Field></div>
            <Field label="Published in a magazine" hint="Choose the issue; the article then appears in that issue's contents."><Select value={a.issue_id || ""} onChange={(e) => set("issue_id", e.target.value || null)}><option value="">Not in a magazine</option>{Array.from(new Set(issues.map((i) => i.magazine))).map((mg) => <optgroup key={mg} label={mg}>{issues.filter((i) => i.magazine === mg).map((i) => <option key={i.id} value={i.id}>{i.label}{i.date ? ` (${i.date.slice(0, 7)})` : ""}</option>)}</optgroup>)}</Select></Field>
            <Field label="Date"><Input type="date" value={a.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
            <Field label="Cover picture"><div className="flex flex-wrap gap-2"><Btn size="sm" onClick={() => setPic(true)}><ImageIcon />{a.cover ? "Change" : "Choose"}</Btn>{a.cover && <Btn size="sm" onClick={() => set("cover", null)}>Remove</Btn>}</div>
              <Input className="mt-2" value={a.cover || ""} onChange={(e) => set("cover", e.target.value)} placeholder="…or paste a picture link" /></Field>
            <Field label="Summary" hint="Shown in lists and search results."><Textarea rows={3} value={a.summary || ""} onChange={(e) => set("summary", e.target.value)} /></Field>
            <Field label="Topics" hint="Separate with commas."><Input value={(a.topics || []).join(", ")} onChange={(e) => set("topics", e.target.value.split(",").map((x: string) => x.trimStart()))} /></Field>
            <Field label="First published in (optional)"><Input value={a.source || ""} onChange={(e) => set("source", e.target.value)} placeholder="e.g. Gopāl Jiu magazine, 2004" /><Input className="mt-2" value={a.source_url || ""} onChange={(e) => set("source_url", e.target.value)} placeholder="https://…" /></Field>
          </Card>
          <Card className="p-4"><AiAssist blocks={() => body.current || a.body || []} context={[a.title, a.author].filter(Boolean).join(" · ")} onReplace={(bl) => { body.current = bl; setDirty(true); setRev((r) => r + 1); }} /></Card>
          {cur !== "new" && <Btn size="sm" kind="danger" onClick={async () => { if (!confirm("Delete this article?")) return; await api(`/api/admin/articles/${cur}`, "DELETE"); onClose(); }}><Trash2 />Delete article</Btn>}
        </aside>
      </div>
      {pic && <MediaPicker onClose={() => setPic(false)} onPick={(i) => { set("cover", i[0].url); setPic(false); }} />}
    </div>
  );
}
