/* Small pieces shared by the Tattva pages. */
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { childrenOf, namesBelow, type Topic } from "@/lib/content/topics";
import { Finder, type FindTopic } from "./finder";

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2621d]";
export const W = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";
/** What the search field knows from the start; with more subjects than this the rest are asked for while typing. */
export const findable = (all: Topic[]): FindTopic[] => (all.length > 400 ? all.filter((t) => !t.parent).slice(0, 400) : all).map((t) => ({ name: t.name, slug: t.slug, parent: t.parent, n: t.deep, also: t.aliases.join(" ") }));

/** From the top subject down to this one. */
export function pathTo(all: Topic[], t: Topic) { const out: Topic[] = []; let p = t.parent; while (p && out.length < 8) { const x = all.find((y) => y.name === p); if (!x || out.includes(x)) break; out.unshift(x); p = x.parent; } return out; }

/** The subjects at the side of a page: only the branch being read is open, so it stays short with any number of topics. */
export function TopicNav({ all, at }: { all: Topic[]; at?: Topic }) {
  const open = new Set(at ? [at.name, ...pathTo(all, at).map((x) => x.name)] : []);
  const list = (parent: string | null, d: number): React.ReactNode => <ul className={d ? "mb-2 ml-[7px] border-l border-[#ecd9be]" : ""}>{childrenOf(all, parent).map((t) => { const on = t.name === at?.name; return (
    <li key={t.slug}>
      <Link href={`/tattva/${t.slug}`} aria-current={on ? "page" : undefined} className={`flex items-baseline gap-2 py-[5px] text-[13px] leading-snug transition ${d ? `-ml-px border-l pl-3.5 ${on ? "border-[#c2621d]" : "border-transparent"}` : ""} ${on ? "font-semibold text-[#853500]" : open.has(t.name) ? "font-medium text-[#1a1a1a]" : "text-[#5f5148] hover:text-[#853500]"} ${FOCUS}`}>{t.name}{t.deep > 0 && <span className="ml-auto text-[11.5px] font-normal tabular-nums text-[#a39182]">{t.deep.toLocaleString()}</span>}</Link>
      {open.has(t.name) && childrenOf(all, t.name).length > 0 && list(t.name, d + 1)}
    </li>); })}</ul>;
  return (
    <aside className="hidden lg:block"><nav aria-label="Subjects" className="sticky top-[82px] max-h-[calc(100dvh-106px)] overflow-y-auto pb-6 pr-2 [scrollbar-width:thin]">
      <div className="mb-4 pl-px pr-1 pt-px"><Finder topics={findable(all)} placeholder="Find a subject" /></div>
      {list(null, 0)}
      <Link href="/tattva#a-z" className={`mt-3 block border-t border-[#efe4d5] pt-3 text-[13px] font-medium text-[#853500] hover:underline ${FOCUS}`}>All {all.length.toLocaleString()} subjects, A–Z</Link>
    </nav></aside>);
}

/** 1 … 4 5 6 … 90 */
export function Pages({ page, pages, href, label }: { page: number; pages: number; href: (p: number) => string; label: string }) {
  if (pages < 2) return null;
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const b = `flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-[13px] tabular-nums transition ${FOCUS}`;
  return (
    <nav aria-label={label} className="mt-9 flex items-center justify-center gap-1">
      {page > 1 && <Link rel="prev" href={href(page - 1)} aria-label="Previous page" className={`${b} text-[#853500] hover:bg-[#fbf0e2]`}><ChevronLeft size={17} /></Link>}
      {near.map((p, i) => <span key={p} className="flex items-center gap-1">{i > 0 && p - near[i - 1] > 1 && <span className="px-1 text-[#a39182]">…</span>}<Link href={href(p)} aria-current={p === page ? "page" : undefined} className={`${b} ${p === page ? "bg-[#853500] font-semibold text-white" : "text-[#5f5148] hover:bg-[#fbf0e2] hover:text-[#853500]"}`}>{p.toLocaleString()}</Link></span>)}
      {page < pages && <Link rel="next" href={href(page + 1)} aria-label="Next page" className={`${b} text-[#853500] hover:bg-[#fbf0e2]`}><ChevronRight size={17} /></Link>}
    </nav>);
}
export const scopeOf = (all: Topic[], t: Topic) => [t.name, ...namesBelow(all, t.name)];
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
