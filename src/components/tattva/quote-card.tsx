"use client";
import Link from "next/link";
import { useState } from "react";
import { BookOpen, Check, Copy, Headphones, Share2 } from "lucide-react";
import type { QuoteItem } from "@/lib/content/quotes";
import { WORD_ROUTES } from "./quote-text";
import { slugify } from "@/lib/content/text";
import { whereWhen } from "./quote-text";
import c from "./tattva.module.css";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c2621d]";

const hrefOf = (q: QuoteItem) => `${WORD_ROUTES[q.kind || "quote"] || "/teachings/quotes"}/${q.slug}`;
/** Copy a quotation together with its source, or pass its page on. */
export function QuoteActions({ q, light }: { q: QuoteItem; light?: boolean }) {
  const [done, setDone] = useState("");
  const link = () => `${location.origin}${q.slug ? hrefOf(q) : q.url || "/teachings/quotes"}`;
  const say = (s: string) => { setDone(s); setTimeout(() => setDone(""), 1600); };
  const copy = async () => { try { await navigator.clipboard.writeText(`${[q.kind === "verse" ? [q.ref, q.verse, q.translation].filter(Boolean).join("\n\n") : q.kind === "qa" ? q.title : "", q.text && (/^[“"]/.test(q.text) ? q.text : `“${q.text}”`)].filter(Boolean).join("\n\n")}\n\nŚrī Śrīmad Gour Govinda Swāmī\n${[q.source, whereWhen(q)].filter(Boolean).join(", ")}\n${link()}`); say("Copied with its source"); } catch { /* the browser said no */ } };
  const share = async () => { try { if (navigator.share) await navigator.share({ title: "Śrīla Gurudeva", text: `“${q.text}”`, url: link() }); else { await navigator.clipboard.writeText(link()); say("Link copied"); } } catch { /* closed */ } };
  return (
    <span className={`relative flex shrink-0 items-center ${light ? "" : "-mr-2"}`}>
      <span role="status" className={`pointer-events-none absolute bottom-full right-0 mb-1 whitespace-nowrap rounded-full bg-[#2a1c12] px-3 py-1 text-[11.5px] text-white transition ${done ? "opacity-100" : "translate-y-1 opacity-0"}`}>{done}</span>
      <button type="button" onClick={copy} aria-label="Copy with its source" title="Copy with its source" className={`${c.act} ${FOCUS}`}>{done.startsWith("Copied") ? <Check size={15} /> : <Copy size={15} />}</button>
      <button type="button" onClick={share} aria-label="Share" title="Share" className={`${c.act} ${FOCUS}`}><Share2 size={15} /></button>
    </span>);
}
/** Where the words are from: the chapter to read or the lecture to hear. */
export function QuoteSource({ q }: { q: QuoteItem }) {
  const href = q.url || q.audio; const I = q.url ? BookOpen : Headphones; const when = whereWhen(q);
  const body = <><span className="font-medium text-[#5b4636]">{q.source}</span>{when && <span className="block text-[#8d7a69] sm:inline"><span className="hidden sm:inline">, </span>{when}</span>}</>;
  return href ? <Link href={href} className={`group/s flex min-w-0 items-start gap-2 text-[12px] leading-[1.45] ${FOCUS}`}><I size={13} className="mt-[2px] shrink-0 text-[#c2621d]" /><span className="min-w-0 decoration-[#c2621d]/50 underline-offset-4 group-hover/s:underline">{body}</span></Link> : <p className="min-w-0 text-[12px] leading-[1.45]">{body}</p>;
}
export function QuoteCard({ q, hide = [], className = "" }: { q: QuoteItem; hide?: string[]; className?: string }) {
  const tags = q.topics.filter((t) => !hide.includes(t)).slice(0, 3); const n = q.text.length;
  return (
    <figure className={`${c.quote} ${className}`}>
      <blockquote className={`${c.words} ${n < 90 ? "text-[19px] leading-[1.45]" : n < 190 ? "text-[17px] leading-[1.55]" : "text-[16px] leading-[1.6]"}`}><Link href={hrefOf(q)} className={`transition hover:text-[#853500] ${FOCUS}`}>{q.text}</Link></blockquote>
      {tags.length > 0 && <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1">{tags.map((t) => <Link key={t} href={`/tattva/${slugify(t)}`} className={`text-[12px] text-[#a24a0c] decoration-[#c2621d]/50 underline-offset-4 hover:underline ${FOCUS}`}>{t}</Link>)}</p>}
      <figcaption className="mt-3 flex min-h-11 items-center justify-between gap-3 border-t border-[#f3ebdf] pt-2"><QuoteSource q={q} /><QuoteActions q={q} /></figcaption>
    </figure>);
}
