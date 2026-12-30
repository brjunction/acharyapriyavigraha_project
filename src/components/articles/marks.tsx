import Link from "next/link";
import { BookOpen, Headphones, PenLine, Quote } from "lucide-react";
import { ORIGIN_PIC, type Origin } from "@/lib/content/article-origin";
import type { ACard, ASource } from "@/lib/content/articles-public";

/** The picture of a shelf, square with soft corners so that no head is ever cut. */
export function ShelfPic({ origin, size = 44 }: { origin: Origin; size?: number }) {
  const src = ORIGIN_PIC[origin]; const st = { width: size, height: size, borderRadius: Math.round(size * 0.24) };
  return src ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt="" className="shrink-0 bg-band object-cover object-top" style={st} /> : <span className="flex shrink-0 items-center justify-center bg-band text-ink-2" style={st}><PenLine size={size * 0.42} strokeWidth={1.7} /></span>;
}
/** The mark that sets his own words apart from everything written about him. */
export const HisWords = ({ className = "" }: { className?: string }) => <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-saffron-soft px-2.5 py-0.5 text-[12px] font-medium text-saffron ${className}`}><Quote size={11} className="fill-current" strokeWidth={0} />His own words</span>;

export const SourceIcon = ({ kind, size = 13 }: { kind: ASource["kind"]; size?: number }) => (kind === "book" ? <BookOpen size={size} className="shrink-0" /> : <Headphones size={size} className="shrink-0" />);
/** One short line: what the article is made from, leading there. */
export function FromLine({ a }: { a: Pick<ACard, "from"> }) {
  const s = a.from[0]; if (!s) return null; const more = a.from.length - 1;
  const inner = <><SourceIcon kind={s.kind} /><span className="truncate">From the {s.kind} <span className="font-medium">{s.title}</span>{more > 0 ? ` and ${more} more` : ""}</span></>;
  const c = "inline-flex min-w-0 max-w-full items-center gap-1.5 text-[12.5px] text-ink-2";
  return s.href ? <Link href={s.href} className={`${c} underline-offset-2 hover:text-ink hover:underline`}>{inner}</Link> : <span className={c}>{inner}</span>;
}
