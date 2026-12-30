import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import { getBook, hrefOf } from "@/lib/content/books-public";
import type { ACard, ASource } from "@/lib/content/articles-public";
import { madeFrom } from "@/lib/content/articles-find";
import { HisWords, SourceIcon } from "./marks";

/** A chapter named as the source opens at that chapter. */
async function chapter(s: ASource): Promise<{ href: string | null; place: string | null }> {
  if (s.kind !== "book" || !s.node || !s.href) return { href: s.href, place: s.place };
  const r = await getBook(s.key); const n = r?.nodes.find((x) => x.id === s.node);
  return r && n ? { href: hrefOf(s.key, r.nodes, n), place: s.place || n.title } : { href: s.href, place: s.place };
}
const LINE: Record<string, string> = {
  taptajivanam: "Told by the devotees of this archive, in their own words. These are not Śrīla Gurudeva’s words.",
  devotees: "The writer’s own words, not Śrīla Gurudeva’s.",
  "guru-maharaja": "The words of Śrīla Haladhara Swāmī Guru Mahārāja.",
};
/** Under the title: whose words these are, and the lecture or book they come from. */
export async function Provenance({ a }: { a: Pick<ACard, "origin" | "from" | "compiler" | "made"> }) {
  const his = a.origin === "gurudeva"; const at = await Promise.all(a.from.map(chapter));
  const one = a.from.length === 1; const kinds = new Set(a.from.map((s) => s.kind));
  const what = kinds.size > 1 ? "lectures and books" : kinds.has("book") ? (one ? "book" : "books") : one ? "lecture" : "lectures";
  return (
    <section aria-label="Where this article comes from" className={`mt-5 rounded-xl border p-4 sm:p-5 ${his ? "border-saffron/20 bg-saffron-tint" : "border-line"}`}>
      {his ? <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><HisWords className="!text-[12.5px]" /><p className="text-[13.5px] text-ink-2">{a.from.length ? `Compiled from ${one ? "this" : "these"} ${what}` : "Compiled from his words"}{a.compiler ? ` by ${a.compiler}` : ""}.</p></div>
        : <p className="text-[13.5px] leading-relaxed text-ink-2">{LINE[a.origin] || LINE.devotees}{a.from.length > 0 && ` Made from ${one ? "this" : "these"} ${what}${a.compiler ? ` by ${a.compiler}` : ""}.`}</p>}
      {a.from.length > 0 && <ul className="mt-3 divide-y divide-line border-t border-line">{a.from.map((s, i) => { const inner = <>
        {s.cover ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.cover} alt="" className="h-12 w-9 shrink-0 rounded-sm object-cover" /> : <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-page text-saffron ring-1 ring-line"><SourceIcon kind={s.kind} size={16} /></span>}
        <span className="min-w-0 flex-1"><span className="block text-[14px] font-medium leading-snug text-ink group-hover:underline">{s.title}</span>{(at[i].place || (s.note && !(his && s.kind === "book"))) && <span className="mt-0.5 block text-[12.5px] text-ink-3">{[at[i].place, his && s.kind === "book" ? null : s.note].filter(Boolean).join(" · ")}</span>}</span>
        {at[i].href && <span className="flex shrink-0 items-center gap-0.5 text-[12.5px] text-ink-2">{s.kind === "book" ? "Read" : "Listen"}<ChevronRight size={14} /></span>}</>; const c = "group flex items-center gap-3";
        return <li key={i} className="py-3 last:pb-0">{at[i].href ? <Link href={at[i].href!} className={c}>{inner}</Link> : <div className={c}>{inner}</div>}</li>; })}</ul>}
    </section>
  );
}
/** On a lecture's or a book's own page: the articles made from it. Nothing is shown while there are none. */
export async function ArticlesFrom({ kind, slug, className = "" }: { kind: "lecture" | "book"; slug: string; className?: string }) {
  const list = await madeFrom(kind, slug); if (!list.length) return null;
  return <section className={className}><div className="flex items-baseline justify-between gap-4 border-b border-line pb-2"><h2 className="text-[15px] font-semibold text-ink">Articles from this {kind}</h2>{list.length > 3 && <Link href={`/teachings/articles?source=${encodeURIComponent(`${kind}:${slug}`)}`} className="shrink-0 text-[13px] text-ink-2 underline-offset-4 hover:text-ink hover:underline">See them all</Link>}</div>
    <ul className="divide-y divide-line">{list.slice(0, 6).map((a) => <li key={a.slug}><Link href={`/teachings/articles/${a.slug}`} className="group flex gap-3 py-3.5"><FileText size={16} className="mt-0.5 shrink-0 text-ink-3" /><span className="min-w-0"><span className="block text-[14.5px] font-medium leading-snug text-ink underline-offset-2 group-hover:underline">{a.title}</span>{a.summary && <span className="mt-0.5 line-clamp-1 block text-[13px] text-ink-2">{a.summary}</span>}<span className="mt-1 block text-[12px] text-ink-3">{a.origin === "gurudeva" ? <span className="text-saffron">His own words</span> : a.author} · {a.minutes} min read</span></span></Link></li>)}</ul></section>;
}
