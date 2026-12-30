/* Studio → Audio → Many at once, from links.
   POST { read: "text" }   → every recording found behind the pasted links, with what its name tells, and whether it is already here.
       Understood: direct MP3 links (one per line; “Title | link” gives the title too), a folder of audio.iskcondesiretree.com, an Archive.org collection or file.
   POST { add: { rows, set } } → adds the chosen ones (up to 60 in one call). Only the link is stored. */
import { sql } from "@/lib/db";
import { guard, json, fail } from "@/lib/api";
import { itemMeta, parseName, refreshItemDirect } from "@/lib/archive";
import { archiveDownload, archiveRef } from "@/lib/archive-url";
import { fileTitle, nextCode } from "@/lib/content/audio-names";
import { clean, rememberVocab, searchText, slugBase, uniqueSlug } from "@/lib/content/audios";
import { freshSite } from "@/lib/fresh";

export const maxDuration = 60;
const DT = "https://audio.iskcondesiretree.com/"; const un = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
const enc = (p: string) => p.split("/").map((x) => encodeURIComponent(un(x))).join("/");
type Found = { url: string; name: string; title?: string; length?: string; size?: string };

/** One folder of ISKCON Desire Tree: its MP3 files and its folders. */
async function folder(path: string) {
  const r = await fetch(`${DT}index.php?q=f&f=${encodeURIComponent(path)}`, { signal: AbortSignal.timeout(12000), headers: { "user-agent": "Mozilla/5.0 (compatible; website)" } }); if (!r.ok) throw new Error("no answer");
  const html = (await r.text()).replace(/&amp;/g, "&"); const files = new Map<string, Found>(), dirs = new Set<string>();
  for (const m of html.matchAll(/href\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi)) {
    const h = m[1] || m[2] || m[3];
    if (/\.mp3(?:$|\?)/i.test(h)) { const u = new URL(h.replace(/ /g, "%20"), DT); if (u.origin === new URL(DT).origin && !u.pathname.endsWith(".php")) { const url = DT + enc(u.pathname.slice(1)); files.set(url, { url, name: un(u.pathname.split("/").pop()!) }); } }
    const d = /[?&]q=f&f=([^&]+)/.exec(h); if (d) { const p = un(d[1].replace(/\+/g, " ")); if (p.startsWith(path.replace(/\/$/, "") + "/") && p !== path) dirs.add(p); }
  }
  return { files: [...files.values()], dirs: [...dirs] };
}
async function allOf(path: string, left: { n: number }): Promise<Found[]> {
  if (left.n-- <= 0) return []; const f = await folder(path); const out = [...f.files];
  for (let i = 0; i < f.dirs.length; i += 5) out.push(...(await Promise.all(f.dirs.slice(i, i + 5).map((d) => allOf(d, left).catch(() => [])))).flat());
  return out;
}

export async function POST(req: Request) {
  const g = await guard("editor"); if ("res" in g) return g.res; const b = await req.json();
  if (typeof b.read === "string") {
    const lines = b.read.split(/\n+/).map((x: string) => x.trim()).filter(Boolean).slice(0, 1000); const found: Found[] = []; const notes: string[] = []; const left = { n: 40 };
    for (const line of lines) {
      for (const raw of line.match(/https?:\/\/\S+/g) || []) {
        const url = raw.replace(/[),.;]+$/, ""); const own = line.replace(raw, "").replace(/^[\s|\t–—:-]+|[\s|\t–—:-]+$/g, "").trim(); let u: URL; try { u = new URL(url); } catch { notes.push(`Not a link: ${url}`); continue; }
        try {
          if (/(^|\.)archive\.org$/.test(u.hostname)) {
            const ref = archiveRef(url);
            if (ref && /\.mp3$/i.test(ref.file)) { const m = await itemMeta(ref.item); const f = m?.files.find((x) => x.name === ref.file); found.push({ url: archiveDownload(ref.item, ref.file), name: ref.file.split("/").pop()!, title: own, length: f?.length, size: f?.size }); continue; }
            const item = /\/(?:details|download|metadata)\/([^/?#]+)/.exec(u.pathname)?.[1]; if (!item) { notes.push(`This Archive.org link does not name a collection: ${url}`); continue; }
            const it = un(item); const m = await itemMeta(it, true); if (!m) { notes.push(`Archive.org did not answer for “${it}”. Please try again in a minute.`); continue; }
            const names = new Set(m.files.map((f) => f.name)); const mp3 = m.files.filter((f) => /\.mp3$/i.test(f.name) && !(f.source === "derivative" && f.original && names.has(f.original) && /\.mp3$/i.test(f.original)));
            if (!mp3.length) notes.push(`No MP3 files in “${m.title || it}”.`); for (const f of mp3) found.push({ url: archiveDownload(it, f.name), name: f.name.split("/").pop()!, length: f.length, size: f.size }); continue;
          }
          if (/\.(mp3|m4a|ogg|aac)$/i.test(u.pathname)) { found.push({ url: u.hostname === "audio.iskcondesiretree.com" ? DT + enc(u.pathname.slice(1)) : url, name: un(u.pathname.split("/").pop()!), title: own }); continue; }
          if (u.hostname === "audio.iskcondesiretree.com") {
            const p = u.searchParams.get("f") || un(u.pathname).replace(/\/index\.php$/, ""); if (!p || p === "/") { notes.push("Please open the folder you want on ISKCON Desire Tree first, and paste that link."); continue; }
            const f = await allOf(p.replace(/\/$/, ""), left); if (!f.length) notes.push(`No MP3 files in that folder: ${p.split("/").pop()}`); if (left.n <= 0) notes.push("That folder is very large; only its first 40 folders were read. Paste its inner folders one by one for the rest."); found.push(...f); continue;
          }
          if (/youtu\.?be/.test(u.hostname)) { notes.push("YouTube links belong in Videos, not here."); continue; }
          if (/drive\.google|dropbox|1drv|onedrive/.test(u.hostname)) { notes.push(`Google Drive, Dropbox and OneDrive links do not play on a website: ${url}. Put the file on Archive.org, or upload it.`); continue; }
          notes.push(`This does not lead to an MP3 file: ${url}`);
        } catch { notes.push(`No answer from ${u.hostname}. Please try again.`); }
      }
      if (!/https?:\/\//.test(line)) notes.push(`No link in this line: ${line.slice(0, 80)}`);
    }
    const one = [...new Map(found.map((f) => [f.url, f])).values()].slice(0, 2000);
    const have = new Map((await sql`select audio_url, title from audios where audio_url = any(${one.map((x) => x.url)})`).map((r) => [r.audio_url as string, r.title as string]));
    return json({ rows: one.map((f) => ({ ...parseName(f.name, f.length, f.size), ...(f.title ? { title: f.title } : {}), url: f.url, exists: have.has(f.url), as: have.get(f.url) || null })), notes: [...new Set(notes)].slice(0, 30) });
  }
  if (b.add) {
    const set = b.add.set || {}; const out: { url: string; ok: boolean; note?: string }[] = []; const items = new Set<string>(); const lists = { topics: [] as string[] };
    for (const r of (Array.isArray(b.add.rows) ? b.add.rows : []).slice(0, 60)) {
      try {
        if ((await sql`select 1 from audios where audio_url = ${r.url}`).length) { out.push({ url: r.url, ok: false, note: "Already on the website" }); continue; }
        const a = clean({ kind: set.kind || "lecture", type: set.type || null, title: r.title || r.name, date: r.date || null, date_note: r.date_note || null, place: r.place || set.place || null, country: r.country || null, scripture: r.scripture || null, canto: r.canto ?? null, chapter: r.chapter ?? null, verse: r.verse || null, language: set.language || null, series: set.series || null, duration_sec: r.duration_sec || null, audio_url: r.url, singer: set.singer || null, status: set.status === "draft" ? "draft" : "published", transcript_status: "none" });
        a.title = String(a.title).slice(0, 300); a.file_title = String(r.name || "").replace(/\.[a-z0-9]+$/i, "").slice(0, 150) || fileTitle(a); a.code = await nextCode(a);
        const slug = await uniqueSlug(slugBase(a)); const cols = Object.keys(a);
        await sql.query(`insert into audios (slug, search, ${cols.join(", ")}) values ($1, $2, ${cols.map((_, i) => `$${i + 3}`).join(", ")})`, [slug, searchText(a), ...cols.map((k) => a[k])]);
        if (a.place) await rememberVocab({ ...lists, place: a.place }); const ref = archiveRef(r.url); if (ref) items.add(ref.item); out.push({ url: r.url, ok: true });
      } catch (e: any) { out.push({ url: r.url, ok: false, note: String(e?.message || e).slice(0, 160) }); }
    }
    if (out.some((o) => o.ok)) { await rememberVocab({ ...lists, series: set.series, language: set.language, singer: set.singer }); for (const i of items) await refreshItemDirect(i).catch(() => 0); freshSite(); }
    return json({ results: out });
  }
  return fail("Nothing to do.");
}
