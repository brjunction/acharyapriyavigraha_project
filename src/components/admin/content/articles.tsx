"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Plus, Search, ExternalLink, Image as ImageIcon, UserRound, Layers, FolderOpen, X, ListTodo, Headphones, ChevronRight } from "lucide-react";
import { ShelfPic } from "@/components/articles/marks";
import { MADE, ORIGINS, ORIGIN_NAME, lacksSource, toMade, type Origin } from "@/lib/content/article-origin";
import { stay, SearchBox, Loading, useLink, Btn, Badge, Card, Field, Input, Select, Textarea, PageHeader, Empty, Modal, api, toast, cn } from "../ui";
import { MediaPicker } from "../media-picker";
import { ArticleEditor } from "./article-editor";
import { useTicks, TickBar, DraftsButton, Tick } from "./bulk";

type Row = { id: string; slug: string; title: string; subtitle: string | null; author: string | null; series: string | null; series_part: number | null; section: string | null; origin: string; made: any; source: string | null; date: string | null; status: string; cover: string | null; blocks: number };
export type F = { name: string; n: number };
export type Ready = { slug: string; title: string; series: string | null; section: string | null; cover: string | null; origin: string };
export type Data = { rows: Row[]; total: number; per: number; authors: F[]; series: F[]; sections: F[]; origins: F[]; made: F[]; needs: Record<string, number>; column: boolean; ready: Ready[] };
const NEEDS: [string, string][] = [["source", "No source named"], ["text", "No text yet"], ["summary", "No summary"], ["section", "No subject"]];

/** One group of the list on the left. Long groups show the first ones and a small search. */
function Facet({ title, icon: I, items, value, onPick }: { title: string; icon: any; items: (F & { label?: string })[]; value?: string; onPick: (v: string) => void }) {
  const [q, setQ] = useState(""); const [all, setAll] = useState(false); const fold = (x: string) => x.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (!items.length) return null; const hit = q ? items.filter((x) => fold(x.label || x.name).includes(fold(q))) : items; const list = all || q ? hit : hit.slice(0, 7);
  return <div className="mb-5"><p className="mb-1 flex items-center gap-1.5 px-2 text-[12px] font-medium text-zinc-500"><I className="size-3.5" />{title}</p>
    {all && items.length > 14 && <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find…" className="mb-1 !h-8" />}
    <div className={all ? "max-h-[320px] overflow-y-auto" : ""}>{list.map((x) => <button key={x.name} onClick={() => onPick(x.name)} aria-pressed={value === x.name} className={cn("flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-zinc-100", value === x.name && "bg-[#f3e4d8] font-medium text-[#6d2b00] hover:bg-[#f3e4d8]")}><span className="truncate">{x.label || x.name}</span><span className="text-[11.5px] tabular-nums opacity-60">{x.n}</span></button>)}</div>
    {items.length > 7 && <button onClick={() => { setAll(!all); setQ(""); }} className="px-2 py-1 text-[12px] text-zinc-500 hover:text-zinc-900">{all ? "Show fewer" : `Show all ${items.length}`}</button>}
  </div>;
}

export function ArticlesPanel() {
  const [data, setData] = useState<Data | null>(null); const [f, setF] = useState<Record<string, string>>({}); const [q, setQ] = useState(""); const [page, setPage] = useState(1); const t = useRef<any>(null);
  const [edit, setEdit] = useState<string | null>(null); const [issueFor, setIssueFor] = useState<string | null>(null); const [authorsOpen, setAuthorsOpen] = useState(false); const [ready, setReady] = useState<Ready | null>(null); const [showReady, setShowReady] = useState(false);
  useLink((_, u) => { if (u.get("edit")) setEdit(u.get("edit")); else if (u.get("status") || u.get("need")) setF({ status: u.get("status") || "", need: u.get("need") || "" }); else if (u.get("new")) { setIssueFor(u.get("issue")); setEdit("new"); } });
  const load = useCallback(() => { const u = new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v))); u.set("page", String(page)); u.set("per", "100"); api<Data>(`/api/admin/articles?${u}`).then(setData).catch((e) => toast(e.message, true)); }, [f, page]);
  useEffect(() => { load(); }, [load]);
  const put = (o: Record<string, string>) => { setPage(1); setF((p) => ({ ...p, ...o })); };
  const pick = (k: string) => (v: string) => put({ [k]: f[k] === v ? "" : v });
  const tk = useTicks(); const [busy, setBusy] = useState(false);
  const setMany = async (k: string, v: string) => { setBusy(true); try { const r = await api<{ n: number }>("/api/admin/articles", "PATCH", { ids: tk.ids, set: { [k]: v } }); toast(`${r.n} ${r.n === 1 ? "article" : "articles"} changed.`); tk.clear(); load(); } catch (e: any) { toast(e.message, true); } finally { setBusy(false); } };
  if (edit) return <ArticleEditor id={edit} lists={data} issue={issueFor} ready={ready} onClose={() => { stay(); setEdit(null); setIssueFor(null); setReady(null); load(); }} />;
  const label = (k: string, v: string) => (k === "origin" ? ORIGIN_NAME[v as Origin] || v : k === "made" ? MADE.find((m) => m[0] === v)?.[1] || v : k === "need" ? NEEDS.find((n) => n[0] === v)?.[1] || v : v);
  const active = Object.entries(f).filter(([k, v]) => v && !["q", "status", "sort"].includes(k)); const pages = data ? Math.ceil(data.total / data.per) : 1;
  const num = (l: F[] | undefined, k: string) => l?.find((x) => x.name === k)?.n || 0; const unfinished = NEEDS.filter(([k]) => data?.needs?.[k]);
  return (
    <div>
      <PageHeader icon={FileText} title="Articles" description="Write, arrange and publish. Each article shows whose words it holds.">
        <a href="/teachings/articles" target="_blank"><Btn><ExternalLink />View on website</Btn></a><Btn onClick={() => setAuthorsOpen(true)}><UserRound />Authors</Btn><Btn kind="primary" onClick={() => setEdit("new")}><Plus />New article</Btn>
      </PageHeader>
      {data && !data.column && <p role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">The database is not ready to keep lectures and books as sources. Everything else is saved. Until it is, name the source under “First published in”.</p>}
      {/* whose words */}
      <div className="mb-6 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">{ORIGINS.map(([k, l]) => <button key={k} onClick={() => pick("origin")(k)} aria-pressed={f.origin === k} className={cn("flex items-center gap-3 rounded-xl border bg-white p-3 text-left shadow-xs transition", f.origin === k ? "border-[#853500] bg-[#fdf6f0] ring-1 ring-[#853500]" : "border-zinc-200 hover:border-zinc-300")}><ShelfPic origin={k} size={38} /><span className="min-w-0"><span className="block truncate text-[13.5px] font-medium">{l}</span><span className="block text-[12px] text-zinc-500">{num(data?.origins, k)} {num(data?.origins, k) === 1 ? "article" : "articles"}</span></span></button>)}</div>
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
            <SearchBox value={q} onChange={(v) => { setQ(v); clearTimeout(t.current); t.current = setTimeout(() => put({ q: v }), 250); }} placeholder="Search titles and text" className="min-w-[200px] flex-1" />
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
            <Card className="divide-y divide-zinc-100">{data ? <div className="flex items-center gap-3 px-4 py-2 text-[12px] text-zinc-500">{data && data.rows.length > 0 && (() => { const on = data.rows.filter((r) => tk.has(r.id)).length; return <Tick on={on === data.rows.length} mixed={on > 0 && on < data.rows.length} label="Tick every article shown" onChange={(v) => tk.tick(data.rows.map((r) => r.id), v)} />; })()}{data.total.toLocaleString("en")} {data.total === 1 ? "article" : "articles"}</div> : <Loading />}{data?.rows.map((r) => { const m = toMade(r.made); return (
              <div key={r.id} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setEdit(r.id)} onClick={() => (tk.ids.length ? tk.tick([r.id], !tk.has(r.id)) : setEdit(r.id))} className={cn("flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-[#fdfaf7]", tk.has(r.id) && "bg-[#fdf6f0]")}>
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
