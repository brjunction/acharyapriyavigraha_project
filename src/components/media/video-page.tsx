import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FileText, Play, Search } from "lucide-react";
import { getShelf, getQueue, getSection, getChannels, getTurn, homeOf, searchVideos, turnNow } from "@/lib/video-home";
import { cleanTitle, watchHref } from "@/lib/video-layouts";
import { PagedVideos, ChannelChip } from "./video-home";
import { Tiles } from "./cards";
import { AdvancedVideos } from "./video-advanced";
import { VideosShell } from "./video-shell";
import { SectionView } from "./section-view";
import { Theatre, type Queue } from "./theatre";
import { Share } from "./share";
import { unstable_cache } from "next/cache";
import { advancedVideos, type AdvFilter } from "@/lib/video-advanced";
import { sql } from "@/lib/db";
import { getVideo, findMovedVideo } from "@/lib/cms/library";
import { redirect } from "next/navigation";

const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const when = (v: any) => (v.day ? (([y, m, d]) => `${d} ${MON[m - 1]} ${y}`)(v.day.split("-").map(Number)) : v.year ? String(v.year) : "");
const dur = (s: number) => (!s ? "" : s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.floor(s / 60)} min`);

/** What every visitor sees the same is asked for once in five minutes; an answer that failed is never kept. */
const keep = <A extends unknown[], R>(f: (...a: A) => Promise<R | null>, name: string) => { const c = unstable_cache(async (...a: A) => { const r = await f(...a); if (r === null) throw new Error("nothing to keep"); return r; }, [name], { revalidate: 300 }); return (...a: A) => c(...a).catch(() => null as R | null); };
const queue5 = keep(getQueue, "video-queue"); const turn5 = keep(getTurn, "video-turn");

/** One video: the player with what follows it, its details, the same lecture as audio, and more to watch. */
export async function VideoPage({ slug, list, sec }: { slug: string; list?: string; sec?: string }) {
  const v = await getVideo(slug);
  if (!v) { const moved = await findMovedVideo(slug); if (moved) redirect(`/teachings/videos/${moved}${list ? `?list=${list}` : sec ? `?sec=${sec}` : ""}`); notFound(); }
  const own = list || sec ? { list, sec } : await homeOf(v.youtube_id);
  const [shelf, refs, more, others] = await Promise.all([
    own ? queue5(own) : null,
    list ? (sql`select ref from video_sources where id::text = ${list} and kind = 'playlist'`.catch(() => []) as Promise<any[]>) : [],
    sql`select slug, title, youtube_id, date, year, duration_sec from videos where status = 'published' and youtube_id is not null and id <> ${v.id} and ((${v.year}::int is not null and coalesce(year, extract(year from date)::int) = ${v.year}) or (place is not null and place = ${v.place}) or (series is not null and series = ${v.series})) order by date desc nulls last limit 10`.catch(() => []) as Promise<any[]>,
    own?.sec || own?.list ? turn5({ sec: own.sec, list: own.list, turn: turnNow() }) : null,
  ]);
  const shelfRef = refs[0]?.ref || null; const at = shelf ? shelf.items.findIndex((x) => x.slug === v.slug) : -1; const title = cleanTitle(v.title);
  // the list beside the film: this one, a few before it and the next ones
  const from = Math.max(0, at - 6); const queue: Queue | null = shelf && at >= 0 && shelf.items.length > 1 ? { name: shelf.name, href: shelf.href, param: shelf.param, total: shelf.items.length, at, from, items: shelf.items.slice(from, from + 40).map((x) => ({ slug: x.slug, title: x.title, yt: x.yt, seconds: x.seconds, date: x.date })) } : null;
  const near = more.slice(0, more.length >= 10 ? 10 : 5).map((m) => ({ slug: m.slug, title: cleanTitle(m.title), yt: m.youtube_id, seconds: m.duration_sec || 0, date: m.date ? String(m.date instanceof Date ? m.date.toISOString() : m.date).slice(0, 10) : m.year ? String(m.year) : "" }));
  const also = (others?.items || []).filter((x) => x.slug !== v.slug && !near.some((n) => n.slug === x.slug)).slice(0, 5);
  const facts: [string, string | null, string | null][] = [["Date", when(v) || null, null], ["Place", [v.place, v.country].filter(Boolean).join(", ") || null, v.place ? `/teachings/videos/search?q=${encodeURIComponent(v.place)}` : null], ["Type", v.type || null, null], ["Verse", v.scripture || null, null], ["Channel", v.series || v.channel || null, null], ["Length", dur(v.duration_sec) || null, null]];
  const known = facts.filter(([, x]) => x); const btn = "inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-[13.5px] font-medium text-ink transition hover:border-saffron hover:text-saffron";
  return (
    <div className="acc-saffron mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 sm:pt-4">
      <Theatre v={{ slug: v.slug, title, yt: v.youtube_id, seconds: v.duration_sec || 0, date: v.day || (v.year ? String(v.year) : "") }} queue={queue} />
      <div className="mt-6 grid gap-x-14 gap-y-7 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <h1 className="max-w-[860px] text-[21px] font-semibold leading-[1.25] tracking-[-0.018em] text-balance text-ink sm:text-[27px]">{title}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {v.audio_slug && <Link href={`/teachings/audio/${v.audio_slug}`} className={btn}><FileText size={15} />Read the transcription</Link>}
            <Share className={btn} />
            {v.youtube_id && <a href={`https://www.youtube.com/watch?v=${v.youtube_id}${shelfRef ? `&list=${shelfRef}` : ""}`} target="_blank" rel="noreferrer" className={btn}><ExternalLink size={14} />{shelfRef ? "This playlist on YouTube" : "Watch on YouTube"}</a>}
          </div>
          {v.description && <p className="mt-6 max-w-[760px] whitespace-pre-line break-words text-[14.5px] leading-[1.7] text-ink-2">{v.description}</p>}
        </article>
        {known.length > 0 && <dl className="h-fit divide-y divide-line border-y border-line text-[13.5px]">{known.map(([k, x, h]) => <div key={k} className="flex justify-between gap-6 py-2.5"><dt className="text-ink-3">{k}</dt><dd className="text-right text-ink">{h ? <Link href={h} className="hover:text-saffron">{x}</Link> : x}</dd></div>)}</dl>}
      </div>
      {also.length > 1 && shelf && <section className="mt-12"><h2 className="mb-4 text-[19px] font-semibold tracking-[-0.018em] text-ink sm:text-[21px]">Also in {shelf.name}</h2><Tiles items={also} q={shelf.param} mobileMax={4} /></section>}
      {near.length > 0 && <section className="mt-12"><h2 className="mb-4 text-[19px] font-semibold tracking-[-0.018em] text-ink sm:text-[21px]">From the same time and place</h2><Tiles items={near} mobileMax={6} /></section>}
    </div>
  );
}

/** A channel or playlist: its picture, description and every video, in order. */
export async function ShelfPage({ id }: { id: string }) {
  const s = await getShelf(id); if (!s) notFound();
  return (
    <VideosShell active={s.kind === "channel" ? "channels" : ""}>
    <div className="bg-white">
      <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6">
        <header className="flex flex-wrap items-center gap-5 border-b border-line pb-6">
          {s.avatar && /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.avatar} alt="" className={`shrink-0 object-cover ${s.kind === "channel" ? "size-24 rounded-full" : "aspect-video w-48 rounded-xl"}`} />}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-ink-3">{s.kind === "channel" ? "Channel" : "Playlist"}</p>
            <h1 className="mt-0.5 text-[24px] font-semibold tracking-[-0.02em] text-ink sm:text-[28px]">{s.name}</h1>
            <p className="mt-1 text-[13px] text-ink-3">{s.count.toLocaleString()} videos</p>
            {s.description && <p className="mt-2 line-clamp-3 max-w-3xl whitespace-pre-line text-[13.5px] leading-relaxed text-ink-2">{s.description}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {s.items[0] && <Link href={watchHref(s.items[0], `list=${s.id}`)} className="inline-flex h-11 items-center gap-2 rounded-full bg-saffron px-6 text-[14px] font-semibold text-white hover:brightness-110"><Play size={16} fill="currentColor" />Play all</Link>}
            <a href={s.kind === "channel" ? `https://www.youtube.com/channel/${s.ref}` : `https://www.youtube.com/playlist?list=${s.ref}`} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong bg-white px-5 text-[14px] font-semibold text-ink hover:border-[#ff0000] hover:text-[#cc0000]"><ExternalLink size={15} />Open on YouTube</a>
          </div>
        </header>
        {!s.items.length ? <p className="py-16 text-center text-[14px] text-ink-3">The videos are being fetched.</p> :
          <PagedVideos items={s.items} q={`list=${s.id}`} />}
      </div>
    </div>
    </VideosShell>
  );
}

/** A section's own tab. */
export async function SectionPage({ slug }: { slug: string }) {
  const s = await getSection(slug); if (!s) notFound();
  return <VideosShell active={s.parent?.slug || slug}><SectionView s={s} /></VideosShell>;
}

/** Every channel with videos of Śrīla Gurudeva. */
export async function ChannelsPage() {
  const cs = await getChannels();
  return (
    <VideosShell active="channels">
      <div className="acc-saffron mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6">
        <header className="mb-7 pt-2"><h1 className="text-[25px] font-semibold leading-tight tracking-[-0.024em] text-ink sm:text-[32px]">Channels</h1><p className="mt-1.5 text-[14px] text-ink-2">The YouTube channels with videos of Śrīla Gurudeva.</p></header>
        {!cs.length ? <p className="py-16 text-center text-[14px] text-ink-3">Channels are being added.</p> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{cs.map((c) => <ChannelChip key={c.id} c={c} />)}</div>}
      </div>
    </VideosShell>
  );
}

/** Search every video by its title, description, place and verse. */
export async function SearchVideosPage({ q }: { q?: string }) {
  const res = q ? await searchVideos(q) : [];
  return (
    <VideosShell active="search">
      <div className="acc-saffron mx-auto max-w-[1400px] px-4 pb-16 pt-6 sm:px-6">
        <form className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-line-strong bg-white p-1 pl-4 focus-within:border-saffron">
          <Search size={18} className="shrink-0 text-ink-3" />
          <input name="q" defaultValue={q || ""} autoFocus={!q} placeholder="Search every video — a word, place or verse" aria-label="Search videos" className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-3" />
          <button className="h-11 shrink-0 rounded-full bg-saffron px-6 text-[14px] font-semibold text-white hover:brightness-110">Search</button>
        </form>
        {q && <p className="mb-5 mt-6 text-[14px] text-ink-2"><b className="font-semibold text-ink">{res.length}{res.length === 200 ? "+" : ""}</b> videos for “{q}”</p>}
        {q && !res.length ? <p className="py-16 text-center text-[14px] text-ink-3">Nothing found. Try another word.</p> : <Tiles items={res} />}
      </div>
    </VideosShell>
  );
}

/** Advanced search: every filter at once. */
export async function AdvancedVideosPage({ f }: { f: AdvFilter }) {
  const r = await advancedVideos(f);
  return <VideosShell active="advanced"><AdvancedVideos f={f} r={r} /></VideosShell>;
}
