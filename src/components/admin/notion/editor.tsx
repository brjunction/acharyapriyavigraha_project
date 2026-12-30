"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { setTitle } from "./page-titles";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { filterSuggestionItems, insertOrUpdateBlockForSlashMenu } from "@blocknote/core";
import { BlockNoteView } from "@blocknote/mantine";
import { Plugin } from "prosemirror-state";
import { createExtension } from "@blocknote/core";
import { FormattingToolbar, FormattingToolbarController, SuggestionMenuController, getDefaultReactSlashMenuItems, useCreateBlockNote, useSelectedBlocks, type DefaultReactSuggestionItem } from "@blocknote/react";
import { FileText, Database, Sparkles, Quote, ScrollText, Youtube, LayoutGrid, MousePointerClick, Minus, ListTree, BookOpen, Milestone, BookMarked, PanelLeft, LayoutTemplate, MessageCircleQuestion, BarChart3, Flag, Headphones } from "lucide-react";
import { schema, type Editor } from "./schema";
import { icons } from "lucide-react";
import { WIDGETS } from "@/lib/cms/widget-defs";
import { WEBFOLIO } from "@/lib/webfolio-on";
import { Toolbar, type InsertItem } from "./toolbar";
import { uploadPicture } from "../upload-picture";
import { api, cn } from "../ui";
import { en } from "@blocknote/core/locales";

const upload = async (file: File) => (await uploadPicture(file)).url;

function customItems(editor: Editor, pageId: string): DefaultReactSuggestionItem[] {
  const G = "Taptajīvanam";
  const ins = (b: any) => insertOrUpdateBlockForSlashMenu(editor, b);
  return [
    { title: "Page", subtext: "A new page inside this one", aliases: ["page", "subpage", "child"], group: "Pages", icon: <FileText size={18} />,
      onItemClick: async () => {
        const cur = editor.getTextCursorPosition().block as any; const inLine = /ListItem$/.test(cur.type) || (Array.isArray(cur.content) && cur.content.length > 0);
        const title = "Untitled";
        const r = await api<{ id: string; path: string }>("/api/admin/pages", "POST", { parent_id: pageId || null, template: "blank", title });
        setTitle(r.id, { title, path: r.path });
        if (inLine) editor.insertInlineContent([{ type: "pageLink", props: { pageId: r.id, title, path: r.path } } as any, " "]); else ins({ type: "subpage", props: { pageId: r.id } });
        window.dispatchEvent(new Event("tj:pages-changed"));
      } },
    { title: "Database", subtext: "A table of records, shown as table, list, gallery or board", aliases: ["db", "table view", "board", "gallery"], group: "Pages", icon: <Database size={18} />, onItemClick: () => ins({ type: "database" }) },
    { title: "Table of contents", subtext: "Headings of this page, or chapters of a book", aliases: ["toc", "contents"], group: "Pages", icon: <ListTree size={18} />, onItemClick: () => ins({ type: "toc" }) },
    { title: "Timeline", subtext: "Events by year, with a line and markers", aliases: ["timeline", "history", "years"], group: G, icon: <Milestone size={18} />, onItemClick: () => ins({ type: "timeline" }) },
    { title: "Verse with translation", subtext: "Original, transliteration, translation and explanation", aliases: ["verse", "sloka", "shloka", "translation"], group: G, icon: <BookMarked size={18} />, onItemClick: () => ins({ type: "verse" }) },
    { title: "Picture beside text", subtext: "A picture on one side, writing on the other", aliases: ["image text", "side", "media"], group: G, icon: <PanelLeft size={18} />, onItemClick: () => ins({ type: "imageText" }) },
    { title: "Link cards", subtext: "Cards with pictures that open other pages", aliases: ["cards", "links", "grid"], group: G, icon: <LayoutTemplate size={18} />, onItemClick: () => ins({ type: "linkCards" }) },
    { title: "Questions & answers", subtext: "Questions that open to show the answer", aliases: ["faq", "question", "answer", "accordion"], group: G, icon: <MessageCircleQuestion size={18} />, onItemClick: () => ins({ type: "faq" }) },
    { title: "Numbers", subtext: "A row of big numbers with labels", aliases: ["stats", "numbers", "counter"], group: G, icon: <BarChart3 size={18} />, onItemClick: () => ins({ type: "stats" }) },
    { title: "Banner", subtext: "A wide coloured band with a title and a button", aliases: ["banner", "hero", "cta"], group: G, icon: <Flag size={18} />, onItemClick: () => ins({ type: "banner" }) },
    { title: "Callout", subtext: "A coloured box with an icon", aliases: ["note", "info", "box"], group: G, icon: <Sparkles size={18} />, onItemClick: () => ins({ type: "callout" }) },
    { title: "Śloka / verse", subtext: "A verse, centred, with its source", aliases: ["sloka", "verse", "sanskrit"], group: G, icon: <ScrollText size={18} />, onItemClick: () => ins({ type: "sloka" }) },
    { title: "Quote card", subtext: "A quotation with its source, in a card", aliases: ["quote", "pull"], group: G, icon: <Quote size={18} />, onItemClick: () => ins({ type: "pullQuote" }) },
    { title: "YouTube", subtext: "Embed a YouTube video or short", aliases: ["youtube", "video", "embed"], group: G, icon: <Youtube size={18} />, onItemClick: () => ins({ type: "youtube" }) },
    { title: "Gallery", subtext: "A grid of pictures", aliases: ["photos", "images", "grid"], group: G, icon: <LayoutGrid size={18} />, onItemClick: () => ins({ type: "gallery" }) },
    { title: "Button", subtext: "A button that links somewhere", aliases: ["link", "cta"], group: G, icon: <MousePointerClick size={18} />, onItemClick: () => ins({ type: "button" }) },
    { title: "Ornament divider", subtext: "A decorative line between sections", aliases: ["divider", "ornament", "line"], group: G, icon: <Minus size={18} />, onItemClick: () => ins({ type: "ornament" }) },
    ...WIDGETS.map((w) => { const I = (icons as any)[w.icon] || icons.Sparkles; return { title: w.title, subtext: w.hint, aliases: w.aliases || [], group: w.group, icon: <I size={18} />, onItemClick: () => ins({ type: "widget", props: { kind: w.kind, data: JSON.stringify(w.data) } }) }; }),
  ];
}

let pageCache: { at: number; list: { id: string; title: string; path: string; icon?: string }[] } | null = null;
/** “@” — link to any page from inside a line, or make a new one. */
let articleCache: { at: number; list: any[] } | null = null;
async function mentionItems(editor: Editor, pageId: string, q: string): Promise<DefaultReactSuggestionItem[]> {
  if (!pageCache || Date.now() - pageCache.at > 30000) pageCache = { at: Date.now(), list: await api<any[]>("/api/admin/pages").catch(() => []) };
  const f = q.toLowerCase(); const hits = pageCache.list.filter((p) => p.title.toLowerCase().includes(f)).slice(0, 12);
  const items: DefaultReactSuggestionItem[] = hits.map((p) => ({ title: p.title, subtext: p.path, group: "Link to a page", icon: <FileText size={16} />, onItemClick: () => editor.insertInlineContent([{ type: "pageLink", props: { pageId: p.id, title: p.title, path: p.path, icon: p.icon || "" } } as any, " "]) }));
  if (!articleCache || Date.now() - articleCache.at > 30000) articleCache = { at: Date.now(), list: await api<{ rows: any[] }>("/api/admin/articles").then((r) => r.rows || []).catch(() => []) };
  articleCache.list.filter((a) => a.title.toLowerCase().includes(f)).slice(0, 6).forEach((a) => items.push({ title: a.title, subtext: a.author || "Article", group: "Link to an article", icon: <FileText size={16} />, onItemClick: () => editor.insertInlineContent([{ type: "pageLink", props: { pageId: "", title: a.title, path: `/teachings/articles/${a.slug}`, icon: "" } } as any, " "]) }));
  if (q.trim()) items.push({ title: `New page “${q.trim()}”`, subtext: "Make a page inside this one and link to it here", group: "New", icon: <FileText size={16} />, onItemClick: async () => { const r = await api<{ id: string; path: string }>("/api/admin/pages", "POST", { parent_id: pageId || null, template: "blank", title: q.trim() }); pageCache = null; setTitle(r.id, { title: q.trim(), path: r.path }); editor.insertInlineContent([{ type: "pageLink", props: { pageId: r.id, title: q.trim(), path: r.path } } as any, " "]); window.dispatchEvent(new Event("tj:pages-changed")); } });
  return items;
}

/** Typing or clicking in a custom block's own form (verse, portrait card, Edit panels…) belongs to that form. The text editor is told to leave those events alone, so it can no longer grab the focus or close the panel. */
const FORM = "input, textarea, select, button, label, summary, [data-form]";
const mine = (e: Event) => { const t = e.target as HTMLElement | null; return !!t?.closest?.(FORM) && !!t.closest('[contenteditable="false"]'); };
const formIsolation = createExtension({
  key: "formIsolation",
  prosemirrorPlugins: [new Plugin({ props: { handleDOMEvents: Object.fromEntries(["mousedown", "mouseup", "click", "dblclick", "touchstart", "keydown", "keypress", "keyup", "beforeinput", "input", "paste", "cut", "copy", "focus", "blur", "drop", "dragstart"].map((n) => [n, (_v: any, e: Event) => mine(e)])) } })],
});

/** The little bar over a chosen picture, video or file (size, caption, replace, delete). For text, the bar at the top does everything. */
const MediaBar = (p: any) => { const b = useSelectedBlocks()[0] as any; return b && ["image", "video", "file", "audio"].includes(b.type) ? <FormattingToolbar {...p} /> : null; };
const words = { ...en, placeholders: { ...en.placeholders, default: "Write here. Press / to add a picture, a verse, a quotation…", emptyDocument: "Write here, or paste from Word or Google Docs", heading: "Heading" } };
/** Pages and own tables belong to the WebFolio; while it is hidden they are not offered. */
const allowed = (i: { title: string }) => WEBFOLIO || !["Page", "Database", "Pages inside"].includes(i.title);

/** barClass places the writing bar where it stays visible while scrolling, e.g. "top-12" under a 48 px bar. barClass={null} hides it.
    count shows the number of words under the text. */
export default function NotionEditor({ initial, pageId, onChange, editable = true, onReady, onDirty, barClass = "top-0", count = false }: { initial: any[]; pageId: string; onChange?: (blocks: any[]) => void; editable?: boolean; onReady?: (e: Editor) => void; onDirty?: () => void; barClass?: string | null; count?: boolean }) {
  const editor = useCreateBlockNote({ schema, initialContent: initial?.length ? initial : undefined, uploadFile: upload, dictionary: words, extensions: [formIsolation], tabBehavior: "prefer-indent" }) as Editor;
  const ready = useRef(false); useEffect(() => { if (!ready.current) { ready.current = true; onReady?.(editor); } }, [editor, onReady]);
  const [n, setN] = useState(0); const t = useRef<any>(null);
  const tally = useCallback(() => { clearTimeout(t.current); t.current = setTimeout(() => { const d = editor.prosemirrorState.doc; setN(d.textBetween(0, d.content.size, " ", " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length); }, 500); }, [editor]);
  useEffect(() => { if (count) tally(); return () => clearTimeout(t.current); }, [count, tally]);
  return (
    // onDirty: only "something changed" — the document is read when it is saved, so long texts stay smooth while typing
    <div>
      {editable && barClass !== null && <Toolbar editor={editor} className={cn("mx-[54px] mb-5", barClass)} inserts={() => customItems(editor, pageId).filter(allowed) as InsertItem[]} />}
      <BlockNoteView editor={editor} editable={editable} theme="light" slashMenu={false} formattingToolbar={false} className="tj-editor" onChange={() => { if (count) tally(); if (onDirty) onDirty(); else onChange?.(editor.document as any[]); }}>
        <FormattingToolbarController formattingToolbar={MediaBar} />
        <SuggestionMenuController triggerCharacter="/" getItems={async (q) => filterSuggestionItems([...getDefaultReactSlashMenuItems(editor), ...customItems(editor, pageId)].filter(allowed), q)} />
        <SuggestionMenuController triggerCharacter="@" getItems={async (q) => mentionItems(editor, pageId, q)} />
      </BlockNoteView>
      {count && <p className="mx-[54px] mt-6 text-[12px] text-zinc-400">{n.toLocaleString("en")} {n === 1 ? "word" : "words"}{n > 200 ? `, about ${Math.max(1, Math.round(n / 200))} minutes to read` : ""}</p>}
    </div>
  );
}
