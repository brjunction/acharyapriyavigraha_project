/* His Teachings: what can be heard, seen and read, behind pictures; the collections of his words as a ruled index.
   Every page comes from the menu, so whatever is added there in the Studio appears here as well. */
import Link from "next/link";
import { ArrowRight, Play, Search } from "lucide-react";
import type { NavGroup } from "@/lib/nav";
import { picSet } from "@/lib/pic";
import type { Words } from "@/lib/content/his-words";
import { Door, Shot, Group, Rows, hub as s } from "./door";

const G = "/photos/gallery/large";
const TITLE: Record<string, string> = { "Hear & watch": "Hear and watch", Compilations: "His words, collected" };
export type Counts = { books: number; lectures: number; videos: number; songs: number };

const BARS = [38, 62, 45, 80, 54, 96, 70, 42, 64, 88, 50, 34, 72, 58, 90, 46, 66, 40, 78, 52, 84, 60, 36, 68];

export function TeachingsHub({ groups, counts, covers, words }: { groups: NavGroup[]; counts: Counts; covers: string[]; words?: Words }) {
  const say = (n: number, one: string, many: string) => (n ? `${n.toLocaleString()} ${n === 1 ? one : many}` : undefined);
  const art: Record<string, { count?: string; tone?: string; body: React.ReactNode }> = {
    "/teachings/audio": { count: say(counts.lectures, "lecture", "lectures"), body: <Shot src={`${G}/119.webp`} at="50% 10%" eager /> },
    "/teachings/videos": { count: say(counts.videos, "video", "videos"), body: <><Shot src={`${G}/222.webp`} at="58% 20%" eager /><span className="absolute bottom-4 left-4 flex size-11 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm"><Play size={17} fill="currentColor" className="ml-0.5" /></span></> },
    "/teachings/kirtans": { count: say(counts.songs, "song", "songs"), body: <Shot src={`${G}/120.webp`} at="80% 50%" eager /> },
    "/teachings/radio": { tone: "radial-gradient(90% 70% at 60% 25%,#5b2f45,#25101f)", body: <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <span className="zoom absolute inset-0"><img src="/photos/radio-studio-sm.webp" alt="" className="absolute bottom-0 left-[54%] h-[84%] w-auto max-w-none -translate-x-1/2" /></span>
      <span className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#1d0b17] to-transparent" />
      <span className={s.bars} aria-hidden>{BARS.map((h, i) => <span key={i} style={{ height: `${h}%`, animationDelay: `${-i * 0.13}s` }} />)}</span></> },
    "/teachings/books": { count: say(counts.books, "book", "books"), tone: "radial-gradient(90% 90% at 50% 10%,#7c3206,#3d1400)", body: <Fan src={covers} /> },
    "/teachings/magazines": { tone: "linear-gradient(150deg,#f6e8cd,#e6c898)", body: <Fan src={["9f6dd853", "19010b83", "638f8883"].map((x) => `/issues/${x}/1.webp`)} paper /> },
    "/teachings/articles": { body: <Shot src="/photos/gurudeva-library.webp" at="50% 62%" /> },
  };
  return (
    <div className="bg-white">
      <section className="relative overflow-hidden border-b border-[#efe4cf] bg-[#fbf5ea]">
        <div aria-hidden className={`${s.portrait} hidden md:block`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${G}/165.webp`} alt="" className="h-full w-full object-cover object-[50%_3%]" />
        </div>
        <div className="relative mx-auto max-w-[1240px] px-5 py-11 sm:px-8 md:py-[76px]">
          <div className="rise md:max-w-[440px]">
            <h1 className="text-[30px] leading-[1.12] text-ink sm:text-[40px]">His Teachings</h1>
            <p className="mt-3 text-[15px] leading-[1.7] text-ink-2">Hear, read and remember. Every excerpt linked to its exact source.</p>
            <form action="/search" role="search" className="relative mt-7 max-w-[420px]">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
              <input name="q" aria-label="Search his teachings" placeholder="A word, a verse, a place, a year" className="h-12 w-full rounded-full border border-[#e2d3b6] bg-white pl-11 pr-14 text-[14.5px] shadow-[0_16px_34px_-26px_rgba(80,35,5,.55)] transition placeholder:text-ink-3 focus:border-saffron/60" />
              <button aria-label="Search" className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-saffron text-white transition hover:bg-saffron-deep"><ArrowRight size={16} /></button>
            </form>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 sm:pb-24">
        {groups.map((g) => {
          const doors = g.links.filter((l) => art[l.href]); const rows = g.links.filter((l) => !art[l.href]).map((l) => ({ href: l.href, label: l.label, desc: l.desc, icon: l.icon }));
          const four = doors.length > 3; const index = !doors.length && words;
          return (
            <Group key={g.title} title={TITLE[g.title] || g.title}>
              {doors.length > 0 && <div className={`grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-9 ${four ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
                {doors.map((l, i) => <Door key={l.href} href={l.href} name={l.label} desc={l.desc} count={art[l.href].count} tone={art[l.href].tone} className={!four && i === 0 ? "col-span-2 lg:col-span-1" : ""} ratio={four ? "aspect-[4/5]" : i === 0 ? "aspect-[3/2] lg:aspect-[4/3]" : "aspect-square lg:aspect-[4/3]"}>{art[l.href].body}</Door>)}
              </div>}
              {rows.length > 0 && (index ? (
                <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                  <figure className="self-center">
                    <blockquote className="font-[family-name:var(--font-reading-serif)] text-[21px] leading-[1.5] text-ink sm:text-[24px]">{words.text}</blockquote>
                    <figcaption className="mt-4 text-[13px] text-ink-3">{words.href ? <Link href={words.href} className="underline-offset-4 hover:text-saffron hover:underline">{[words.source, words.note].filter(Boolean).join(", ")}</Link> : [words.source, words.note].filter(Boolean).join(", ")}</figcaption>
                  </figure>
                  <Rows items={rows} />
                </div>) : <Rows items={rows} className={doors.length ? "mt-8" : ""} />)}
            </Group>);
        })}
      </div>
    </div>
  );
}

/** Three covers standing together, the first in front. */
function Fan({ src, paper }: { src: string[]; paper?: boolean }) {
  const three = src.slice(0, 3); const place = ["left-1/2 z-10 -translate-x-1/2 h-[74%]", "left-[27%] -translate-x-1/2 -rotate-[5deg] h-[64%]", "left-[73%] -translate-x-1/2 rotate-[5deg] h-[64%]"];
  return <span className="zoom absolute inset-0">{three.map((x, i) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={x} {...picSet(x, "200px")} alt="" loading="lazy" className={`absolute top-1/2 w-auto max-w-none -translate-y-1/2 ${paper ? "rounded-[2px]" : "rounded-[3px_6px_6px_3px]"} shadow-[0_22px_34px_-14px_rgba(30,10,0,.7)] ${place[i]}`} />))}</span>;
}
