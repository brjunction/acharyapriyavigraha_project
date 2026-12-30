import Link from "next/link";
import { sql } from "@/lib/db";
import { getUser, can } from "@/lib/auth";
import { ADMIN_GROUPS, ADD } from "@/lib/admin-nav";
import { COLLECTIONS } from "@/lib/archive/config";
import { ArrowRight, ExternalLink, ChevronRight, CheckCircle2, Headphones, Music, Clapperboard, FileText, BookOpen, NotebookPen, History, Archive } from "lucide-react";

const ICON: Record<string, any> = { audio: Headphones, song: Music, video: Clapperboard, article: FileText, book: BookOpen, diary: NotebookPen, event: History, archive: Archive };
const safe = async <T,>(s: Promise<T>, or: T): Promise<T> => { try { return await s; } catch { return or; } };

async function load() {
  const [arch, tot, recent] = await Promise.all([
    safe(sql`select collection, count(*)::int n from archive_items group by 1` as Promise<any[]>, []),
    safe(sql`select a.*, (select count(*) from videos)::int videos, (select count(*) from books)::int books, (select count(*) from books where status <> 'published')::int d_books,
        (select count(*) from articles)::int articles, (select count(*) from articles where status <> 'published')::int d_articles, (select count(*) from magazines)::int magazines, (select count(*) from excerpts)::int compilations,
        (select count(*) from diary_entries)::int diary, (select count(*) from life_events)::int timeline, (select count(*) from calendar_events)::int calendar, (select count(*) from media)::int media, (select count(*) from users)::int users,
        (select count(*) from announcements where active)::int notices, (select count(*) from suggestions where status = 'new')::int suggestions
      from (select count(*) filter (where kind not in ('kirtan','bhajan'))::int audio, count(*) filter (where kind in ('kirtan','bhajan'))::int kirtans, count(*) filter (where audio_url is null)::int no_audio, count(*) filter (where status <> 'published')::int d_audio, count(*) filter (where date is null and date_note is null and kind not in ('kirtan','bhajan'))::int no_date from audios) a` as Promise<any[]>, []),
    safe(sql`select * from (
        (select case when kind in ('kirtan','bhajan') then 'song' else 'audio' end k, id::text, title, status, updated_at, null x from audios order by updated_at desc limit 6)
        union all (select 'video', id::text, title, status, updated_at, null from videos order by updated_at desc limit 3)
        union all (select 'article', id::text, title, status, updated_at, null from articles order by updated_at desc limit 6)
        union all (select 'book', id::text, title, status, updated_at, null from books order by updated_at desc limit 6)
        union all (select 'diary', id::text, coalesce(title, date::text, 'Diary page'), status, updated_at, null from diary_entries order by updated_at desc limit 6)
        union all (select 'event', id::text, title, status, updated_at, null from life_events order by updated_at desc limit 6)
        union all (select 'archive', id::text, title, status, updated_at, collection from archive_items order by updated_at desc limit 6)) t order by updated_at desc limit 6` as Promise<any[]>, []),
  ]);
  const t = tot[0] || {}; const n: Record<string, number> = {}; for (const r of arch) n[`/admin/archive/${r.collection}`] = r.n;
  for (const k of ["audio", "kirtans", "videos", "books", "articles", "magazines", "compilations", "diary", "timeline", "calendar", "media", "users"]) if (t[k] != null) n[`/admin/${k}`] = Number(t[k]);
  return { t, n, recent };
}
const hrefOf = (r: any) => (r.k === "song" ? `/admin/kirtans?edit=${r.id}` : r.k === "book" ? `/admin/books/${r.id}` : r.k === "archive" ? `/admin/archive/${r.x}?edit=${r.id}` : `/admin/${({ audio: "audio", video: "videos", article: "articles", diary: "diary", event: "timeline" } as any)[r.k]}?edit=${r.id}`);
const kindOf = (r: any) => (r.k === "archive" ? COLLECTIONS[r.x]?.label || "Archive" : ({ audio: "Audio lecture", song: "Kīrtana or bhajana", video: "Video", article: "Article", book: "Book", diary: "Diary page", event: "Life timeline" } as any)[r.k]);
const ago = (d: string) => { const m = Math.round((Date.now() - +new Date(d)) / 60000); return m < 2 ? "just now" : m < 60 ? `${m} minutes ago` : m < 120 ? "an hour ago" : m < 1440 ? `${Math.round(m / 60)} hours ago` : m < 2880 ? "yesterday" : m < 43200 ? `${Math.round(m / 1440)} days ago` : new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); };

/** The Studio home: what to add, what was worked on last, what needs a look, and every section with its count. */
export default async function Home() {
  const [user, { t, n, recent }] = await Promise.all([getUser(), load()]); const admin = can(user, "admin"); const name = (user?.name || "").split(" ")[0];
  const s = (k: number, one: string, many: string) => `${k.toLocaleString("en")} ${k === 1 ? one : many}`;
  const look: [string, string][] = ([
    [t.suggestions, s(t.suggestions, "new suggestion from a visitor", "new suggestions from visitors"), "/admin/suggestions"],
    [t.d_articles, s(t.d_articles, "article is a draft", "articles are drafts"), "/admin/articles?status=draft"],
    [t.d_books, s(t.d_books, "book is hidden", "books are hidden"), "/admin/books"],
    [t.no_audio, s(t.no_audio, "recording has no MP3 yet", "recordings have no MP3 yet"), "/admin/audio?need=audio"],
    [t.d_audio, s(t.d_audio, "recording is hidden", "recordings are hidden"), "/admin/audio?status=draft"],
    [t.no_date, s(t.no_date, "lecture has no date", "lectures have no date"), "/admin/audio?need=date"],
  ] as [number, string, string][]).filter(([k, , h]) => k > 0 && (h !== "/admin/suggestions" || can(user, "editor"))).map(([, a, b]) => [a, b]);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[24px] font-semibold tracking-[-0.025em] text-zinc-950">Hare Kṛṣṇa{name ? `, ${name}` : ""}</h1><p className="mt-1 text-[13.5px] text-zinc-500">{can(user, "contributor") ? "What would you like to do today?" : "You can look at everything here. To change something, ask an admin for a role that may write."}</p></div>
        <a href="/" target="_blank" className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 text-[13px] font-medium text-zinc-800 shadow-xs transition hover:bg-zinc-50">Open the website<ExternalLink className="size-3.5 text-zinc-400" /></a>
      </div>
      {can(user, "contributor") && <div className="mt-6 grid grid-cols-2 gap-2.5 md:grid-cols-4">{ADD.map((a) => (
        <Link key={a.label} href={a.href} className="group flex flex-col rounded-2xl border border-[#efe6de] bg-[#fdfaf7] p-4 transition hover:border-[#dfc4b0] hover:bg-[#faf1ea]"><a.icon className="size-5 text-[#853500]" strokeWidth={1.6} /><span className="mt-3 text-[13.5px] font-medium leading-snug text-zinc-950">{a.label}</span><span className="mt-0.5 text-[12px] leading-snug text-zinc-500">{a.hint}</span></Link>))}</div>}

      <div className="mt-10 grid gap-x-10 gap-y-9 lg:grid-cols-[1.35fr_1fr]">
        <section><h2 className="text-[15px] font-semibold tracking-[-0.01em]">Continue where you left off</h2>
          <div className="mt-2 divide-y divide-zinc-100 border-y border-zinc-100">{recent.map((r) => { const I = ICON[r.k] || FileText; return (
            <Link key={r.k + r.id} href={hrefOf(r)} className="group flex items-center gap-3 py-2.5"><I className="size-[17px] shrink-0 text-zinc-400 group-hover:text-[#853500]" strokeWidth={1.75} /><span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium text-zinc-900 group-hover:text-[#853500]">{r.title || "Untitled"}</span><span className="block truncate text-[12px] text-zinc-500">{kindOf(r)}, {ago(r.updated_at)}{r.status !== "published" ? ", hidden" : ""}</span></span><ChevronRight className="size-4 text-zinc-300" /></Link>); })}{!recent.length && <p className="py-6 text-[13px] text-zinc-500">What you add will be listed here.</p>}</div></section>
        <section><h2 className="text-[15px] font-semibold tracking-[-0.01em]">Needs a look</h2>
          {look.length ? <div className="mt-2 divide-y divide-zinc-100 border-y border-zinc-100">{look.map(([a, b]) => <Link key={a} href={b} className="group flex items-center gap-3 py-3 text-[13.5px] text-zinc-800 hover:text-[#853500]"><span className="flex-1">{a}</span><ArrowRight className="size-4 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-[#853500]" /></Link>)}</div> : <p className="mt-3 flex items-center gap-2 text-[13px] text-zinc-500"><CheckCircle2 className="size-4 text-emerald-600" />Everything is in order.</p>}</section>
      </div>

      <h2 className="mt-11 text-[15px] font-semibold tracking-[-0.01em]">Everything on the website</h2>
      <div className="mt-4 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{ADMIN_GROUPS.filter((g) => g.key !== "settings" || admin).map((g) => (
        <section key={g.key}><h3 className="border-b border-zinc-200 pb-2 text-[12.5px] font-medium text-zinc-500">{g.label}</h3>
          <div className="mt-1">{g.links.map(({ href, label, icon: I }) => <Link key={href} href={href} className="group -mx-2 flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-[13px] text-zinc-800 transition hover:bg-[#faf1ea] hover:text-[#6d2b00]"><I className="size-4 text-zinc-400 group-hover:text-[#853500]" strokeWidth={1.75} /><span className="flex-1 truncate">{label}</span>{n[href] != null && <span className="text-[12px] tabular-nums text-zinc-400">{n[href].toLocaleString("en")}</span>}</Link>)}</div></section>))}</div>
    </div>
  );
}
