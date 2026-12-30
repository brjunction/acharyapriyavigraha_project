"use client";
/* Writing an article. The page is the text; what belongs to it stands quietly at the side.
   A draft saves itself. A live article changes on the website only when “Update” is pressed; until then the changes are kept
   in this browser too, so nothing is lost if the power or the connection goes. */
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, CloudOff, ExternalLink, EyeOff, FileUp, Image as ImageIcon, Loader2, MoreHorizontal, PanelRight, Trash2 } from "lucide-react";
import { AiAssist } from "../ai-assist";
import { ORIGIN_AUTHOR } from "@/lib/content/article-origin";
import { slugify } from "@/lib/content/text";
import { Btn, Card, Field, Input, MenuButton, Select, Textarea, api, ask, cn, stay, toast } from "../ui";
import { MediaPicker } from "../media-picker";
import { fileToBlocks } from "../docx";
import { ArticleSource, Choose } from "./article-source";
import type { Data, Ready } from "./articles";
import type { Editor } from "../notion/schema";

const NotionEditor = dynamic(() => import("../notion/editor"), { ssr: false, loading: () => <p className="px-[54px] py-4 text-[13px] text-zinc-400">Opening the text…</p> });
const KEY = (id: string) => `tj_article_${id}`; const clock = (d: number) => new Date(d).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
type Kept = { at: number; a: any; body: any[] };
const kept = (id: string): Kept | null => { try { return JSON.parse(localStorage.getItem(KEY(id)) || "null"); } catch { return null; } };
const drop = (id: string) => { try { localStorage.removeItem(KEY(id)); } catch {} };
const hasWords = (b: any): boolean => (Array.isArray(b) ? b.some(hasWords) : !!b && (typeof b.text === "string" ? !!b.text.trim() : ["image", "video", "youtube", "gallery", "widget", "verse"].includes(b.type) || hasWords(b.content) || hasWords(b.children)));

export function ArticleEditor({ id, lists: given, onClose, issue, ready }: { id: string; lists: Data | null; onClose: () => void; issue?: string | null; ready?: Ready | null }) {
  const [lists, setLists] = useState(given); useEffect(() => { if (!lists) api<Data>("/api/admin/articles?per=1").then(setLists).catch(() => {}); }, [lists]);
  const [a, setA] = useState<any>(id === "new" && !ready ? { status: "draft", topics: [], body: [], issue_id: issue || null, origin: issue ? "devotees" : "taptajivanam", author: issue ? "" : ORIGIN_AUTHOR.taptajivanam, made: {} } : null);
  useEffect(() => { if (id !== "new") { const t = setTimeout(() => stay(`edit=${id}`)); return () => clearTimeout(t); } }, [id]);
  const [issues, setIssues] = useState<any[]>([]); useEffect(() => { api<any[]>("/api/admin/issues").then(setIssues).catch(() => {}); }, []);
  const [pic, setPic] = useState(false); const [side, setSide] = useState(true); const [rev, setRev] = useState(0); const [offer, setOffer] = useState<Kept | null>(null); const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ k: "" | "dirty" | "saving" | "saved" | "kept" | "error"; at?: number; why?: string }>({ k: "" });
  const cur = useRef(id); const now = useRef<any>(a); now.current = a; const ed = useRef<Editor | null>(null); const start = useRef<any[]>([]); const changes = useRef(0); const saving = useRef<Promise<boolean> | null>(null); const timer = useRef<any>(null); const alive = useRef(true); const why = useRef("");
  const text = () => (ed.current ? (ed.current.document as any[]) : start.current);
  const storeKey = ready ? `ready_${ready.slug}` : id === "new" && issue ? `new_${issue}` : id;

  const take = useCallback((r: any) => { const x = { ...r, date: r.date?.slice?.(0, 10) || "" }; start.current = x.body || []; setA(x); return x; }, []);
  useEffect(() => {
    alive.current = true; const k = kept(storeKey);
    const look = (r: any) => { if (k && (!r?.updated_at || k.at > +new Date(r.updated_at) + 2000)) setOffer(k); else if (k) drop(storeKey); };
    if (ready) api(`/api/admin/articles/ready?slug=${encodeURIComponent(ready.slug)}`).then((r) => { take(r); look(null); }).catch((e) => toast(e.message, true));
    else if (id !== "new") api(`/api/admin/articles/${id}`).then((r) => look(take(r))).catch((e) => { toast(e.message, true); onClose(); });
    else look(null);
    return () => { alive.current = false; clearTimeout(timer.current); };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Saves everything as it is this moment. Returns whether it worked. */
  const send = async (over: Record<string, any> = {}): Promise<boolean> => {
    while (saving.current) await saving.current;
    const seen = changes.current; const x = now.current; const body = text(); setState({ k: "saving" });
    const go = (async () => {
      try {
        const payload = { ...x, ...over, title: x.title?.trim() || "Untitled article", body };
        if (cur.current === "new") { const r = await api<{ id: string; slug: string }>("/api/admin/articles", "POST", payload); cur.current = r.id; setA((p: any) => ({ ...p, ...over, id: r.id, slug: r.slug })); stay(`edit=${r.id}`); }
        else { await api(`/api/admin/articles/${cur.current}`, "PATCH", payload); if (over.slug) { const r = await api(`/api/admin/articles/${cur.current}`); setA((p: any) => ({ ...p, ...over, slug: r.slug })); } else if (Object.keys(over).length) setA((p: any) => ({ ...p, ...over })); }
        if (changes.current === seen) { drop(storeKey); drop(cur.current); setState({ k: "saved", at: Date.now() }); } else setState({ k: "dirty" });
        return true;
      } catch (e: any) { keep(); why.current = e.message; setState({ k: "error", why: e.message }); return false; }
    })();
    saving.current = go; const ok = await go; saving.current = null; return ok;
  };
  const keep = () => { try { localStorage.setItem(KEY(cur.current === "new" ? storeKey : cur.current), JSON.stringify({ at: Date.now(), a: { ...now.current, body: undefined }, body: text() })); return true; } catch { return false; } };
  const auto = async () => {
    if (!alive.current) return; const x = now.current; if (!x) return;
    if (x.status === "published") { if (keep()) setState({ k: "kept", at: Date.now() }); return; }
    if (cur.current === "new" && !x.title?.trim() && !hasWords(text())) return;
    if (saving.current) { later(); return; } keep(); await send(); if (changes.current && alive.current && now.current) { /* typed on while saving */ }
  };
  const later = () => { clearTimeout(timer.current); timer.current = setTimeout(auto, 2200); };
  const touched = () => { changes.current++; setState((s) => (s.k === "dirty" || s.k === "saving" ? s : { k: "dirty" })); later(); };
  const set = (k: string, v: any) => { setA((p: any) => ({ ...p, [k]: v })); touched(); };
  const open = state.k === "dirty" || state.k === "kept" || state.k === "error" || state.k === "saving";

  const live = a?.status === "published";
  const publish = async () => {
    clearTimeout(timer.current); if (!a.title?.trim()) { toast("Please give the article a title first.", true); document.getElementById("article-title")?.focus(); return; }
    // the address is made from the final title, not from the first letters typed while the draft was saving itself
    const s = slugify(a.title); const early = !live && a.slug && s !== a.slug && (/^untitled/.test(a.slug) || (s.startsWith(a.slug) && a.slug.length < s.length));
    const ok = await send({ status: "published", ...(early ? { slug: s } : {}) });
    if (ok) toast(live ? "The website is updated." : "Published. It is now on the website."); else toast(why.current || "This could not be saved. Your text is kept here.", true);
  };
  const saveNow = async () => { clearTimeout(timer.current); if (live) return publish(); if (await send()) toast("Draft saved."); };
  const hide = async () => { clearTimeout(timer.current); if (await send({ status: "draft" })) toast("Hidden from the website. It is a draft again."); };
  const leave = async () => {
    clearTimeout(timer.current);
    if (open && !live && (a.title?.trim() || hasWords(text()))) { if (!(await send()) && !(await ask("This could not be saved. Leave anyway? The text is kept in this browser."))) return; }
    else if (open && live) { if (!(await ask("Leave without updating the website? Your changes stay in this browser and will be offered when you open the article again.", "Leave"))) return; keep(); }
    onClose();
  };
  const restore = () => { if (!offer) return; start.current = offer.body || []; ed.current = null; setA((p: any) => ({ ...p, ...offer.a, body: offer.body, status: p?.status || "draft", id: p?.id, slug: p?.slug || offer.a.slug })); setRev((r) => r + 1); setOffer(null); touched(); };
  const word = async (f: File) => {
    try {
      let bl = await fileToBlocks(f); const before = text(); const empty = !hasWords(before); const h = bl[0];
      if (empty && !a.title?.trim() && h?.type === "heading" && Array.isArray(h.content)) { const t = h.content.map((c: any) => c.text || "").join("").trim(); if (t) { set("title", t); bl = bl.slice(1); } }
      start.current = empty ? bl : [...before, ...bl]; ed.current = null; setRev((r) => r + 1); touched(); toast(`${f.name} is in. Read it through; headings, bold and pictures were kept.`);
    } catch (e: any) { toast(e.message || "This file could not be read.", true); }
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); saveNow(); } }; const bye = (e: BeforeUnloadEvent) => { if (open && a) { keep(); e.preventDefault(); } }; window.addEventListener("keydown", k); window.addEventListener("beforeunload", bye); return () => { window.removeEventListener("keydown", k); window.removeEventListener("beforeunload", bye); }; });

  if (!a) return <p className="p-6 text-[13px] text-zinc-500">Opening…</p>;
  const said = state.k === "saving" ? <><Loader2 className="size-3.5 animate-spin" />Saving…</> : state.k === "error" ? <><CloudOff className="size-3.5 text-red-600" /><span className="truncate text-red-700">{state.why} Your text is kept here.</span></> : state.k === "kept" ? <>Changes not on the website yet</> : state.k === "dirty" ? <>{live ? "Changes not on the website yet" : "Writing…"}</> : state.k === "saved" ? <><Check className="size-3.5 text-emerald-600" />{live ? "The website is up to date" : `Draft saved, ${clock(state.at!)}`}</> : live ? <>On the website</> : cur.current === "new" ? <>New article, saves itself</> : <>Draft, not on the website</>;
  return (
    <div className="-mx-4 -my-6 sm:-mx-8 sm:-my-8">
      <div className="sticky top-[52px] z-[25] flex h-12 items-center gap-1.5 border-b border-zinc-200 bg-white px-3 sm:gap-2 sm:px-6 lg:top-0">
        <button onClick={leave} className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-zinc-700 hover:bg-zinc-100"><ArrowLeft className="size-4" /><span className="max-sm:hidden">Articles</span></button>
        <span aria-live="polite" className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-[12.5px] text-zinc-500">{said}</span>
        <button onClick={() => setSide(!side)} aria-pressed={side} title={side ? "Hide the details, only write" : "Show the details"} className={cn("hidden size-8 items-center justify-center rounded-lg hover:bg-zinc-100 lg:flex", side ? "text-zinc-800" : "text-zinc-400")}><PanelRight className="size-[17px]" /></button>
        <MenuButton size="icon" label={<MoreHorizontal />} items={[{ label: "Bring in a Word file", hint: "Headings, bold, lists and pictures are kept", icon: FileUp, on: () => file.current?.click() }, ...(live && a.slug ? [{ label: "See it on the website", icon: ExternalLink, on: () => { window.open(`/teachings/articles/${a.slug}`, "_blank"); } }, { label: "Hide from the website", hint: "It becomes a draft again", icon: EyeOff, on: hide }] : []), ...(cur.current !== "new" ? [{ label: "Delete the article", icon: Trash2, danger: true, on: async () => { if (!(await ask("Delete this article? You can bring it back from Recently deleted for 60 days."))) return; clearTimeout(timer.current); alive.current = false; try { await api(`/api/admin/articles/${cur.current}`, "DELETE"); drop(storeKey); drop(cur.current); toast("Deleted. It waits in Recently deleted."); onClose(); } catch (e: any) { toast(e.message, true); } } }] : [])]} />
        <Btn size="sm" kind="primary" busy={state.k === "saving" && live} disabled={live && !open} onClick={publish}>{live ? "Update" : "Publish"}</Btn>
      </div>
      <input ref={file} type="file" accept=".docx,.doc,.txt,.md" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) word(f); e.target.value = ""; }} />
      {offer && <div role="status" className="flex flex-wrap items-center gap-3 border-b border-[#efd9c8] bg-[#fdf6f0] px-4 py-2.5 text-[13px] sm:px-8"><span className="flex-1">Unsaved writing from {new Date(offer.at).toLocaleString(undefined, { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })} is still here{offer.a?.title ? `: “${offer.a.title}”` : ""}.</span><Btn size="sm" kind="primary" onClick={restore}>Continue with it</Btn><Btn size="sm" onClick={() => { drop(storeKey); setOffer(null); }}>Throw it away</Btn></div>}
      <div className={cn("mx-auto grid gap-x-9 gap-y-8 px-4 pb-24 pt-7 sm:px-8", side ? "max-w-[1200px] lg:grid-cols-[minmax(0,1fr)_280px]" : "max-w-[860px]")}>
        <div className="min-w-0">
          {a.cover && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.cover} alt="" className="mb-6 max-h-[320px] max-w-full rounded-xl" />}
          <textarea id="article-title" autoFocus={id === "new" && !ready} value={a.title || ""} onChange={(e) => set("title", e.target.value.replace(/\n/g, " "))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); const b = ed.current?.document[0]; if (b) { ed.current!.setTextCursorPosition(b, "start"); ed.current!.focus(); } } }} rows={1} placeholder="Title" aria-label="Title" className="w-full resize-none bg-transparent text-[29px] font-bold leading-tight tracking-[-0.025em] outline-none [field-sizing:content] placeholder:text-zinc-300" />
          <input value={a.subtitle || ""} onChange={(e) => set("subtitle", e.target.value)} placeholder="A line under the title, if you like" aria-label="Line under the title" className="mt-1 w-full bg-transparent text-[16px] text-zinc-500 outline-none placeholder:text-zinc-300" />
          <div className="site-canvas -mx-[54px] mt-4 min-h-[56vh]"><NotionEditor key={rev} initial={start.current} pageId="" onReady={(e) => { ed.current = e; }} onDirty={touched} count barClass="top-[100px] lg:top-12" /></div>
        </div>
        {side && <aside className="space-y-4 lg:self-start">
          <ArticleSource a={a} set={set} column={lists?.column !== false} />
          <Card className="space-y-4 p-4">
            <Field label="Author"><Choose word="an author" value={a.author} onChange={(v) => set("author", v)} opts={lists?.authors || []} placeholder="Who wrote it" /></Field>
            <Field label="Subject" hint="What it is about. Visitors filter by it."><Choose word="a subject" value={a.section} onChange={(v) => set("section", v)} opts={lists?.sections || []} placeholder="Choose a subject" /></Field>
            <Field label="Cover picture"><div className="flex flex-wrap gap-2"><Btn size="sm" onClick={() => setPic(true)}><ImageIcon />{a.cover ? "Change" : "Choose a picture"}</Btn>{a.cover && <Btn size="sm" onClick={() => set("cover", null)}>Remove</Btn>}</div></Field>
            <Field label="Short summary" hint="Shown in lists and in search results."><Textarea rows={3} value={a.summary || ""} onChange={(e) => set("summary", e.target.value)} /></Field>
            <details className="group border-t border-zinc-100 pt-3" open={!!(a.issue_id || a.series)}><summary className="cursor-pointer list-none text-[12.5px] font-medium text-zinc-600 hover:text-zinc-950">More: series, date, magazine, topics</summary><div className="mt-4 space-y-4">
              <div className="grid grid-cols-[1fr_72px] gap-2"><Field label="Series"><Choose word="a series" value={a.series} onChange={(v) => set("series", v)} opts={lists?.series || []} placeholder="If part of one" /></Field><Field label="Part"><Input type="number" min={1} value={a.series_part ?? ""} onChange={(e) => set("series_part", e.target.value)} /></Field></div>
              <Field label="Date"><Input type="date" value={a.date || ""} onChange={(e) => set("date", e.target.value)} /></Field>
              <Field label="Topics" hint="Separate with commas."><TopicsLine value={a.topics || []} onChange={(v) => set("topics", v)} /></Field>
              <Field label="Published in a magazine" hint="The article then appears in the contents of that issue."><Select value={a.issue_id || ""} onChange={(e) => set("issue_id", e.target.value || null)}><option value="">Not in a magazine</option>{Array.from(new Set(issues.map((i) => i.magazine))).map((mg) => <optgroup key={mg} label={mg}>{issues.filter((i) => i.magazine === mg).map((i) => <option key={i.id} value={i.id}>{i.label}{i.date ? ` (${i.date.slice(0, 7)})` : ""}</option>)}</optgroup>)}</Select></Field>
              <Field label="First published in"><Input value={a.source || ""} onChange={(e) => set("source", e.target.value)} placeholder="e.g. Gopāl Jiu magazine, 2004" /><Input className="mt-2" value={a.source_url || ""} onChange={(e) => set("source_url", e.target.value)} placeholder="Link to it, if there is one" /></Field>
              <Field label="Cover from a link"><Input value={a.cover || ""} onChange={(e) => set("cover", e.target.value)} placeholder="https://…" /></Field></div></details>
          </Card>
          <Card className="p-4"><AiAssist blocks={text} context={[a.title, a.author].filter(Boolean).join(" · ")} onReplace={(bl) => { start.current = bl; ed.current = null; setRev((r) => r + 1); touched(); }} /></Card>
        </aside>}
      </div>
      {pic && <MediaPicker onClose={() => setPic(false)} onPick={(i) => { set("cover", i[0].url); setPic(false); }} />}
    </div>
  );
}
/** Keeps the comma one is typing; the list itself is made from it. */
function TopicsLine({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [t, setT] = useState(value.join(", "));
  return <Input value={t} onChange={(e) => { setT(e.target.value); onChange(e.target.value.split(",").map((x) => x.trim()).filter(Boolean)); }} placeholder="e.g. guru-tattva, surrender" />;
}
