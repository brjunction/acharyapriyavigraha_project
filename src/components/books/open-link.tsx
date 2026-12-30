"use client";
import Link from "next/link";
import { useEffect } from "react";
import type { FirstPage } from "@/lib/content/issue-pages";
import { useRouter } from "next/navigation";
import { lastOf, onPhone } from "@/lib/reader-pref";
import { rememberPlace } from "@/lib/reader-exit";
import { rise } from "@/lib/opening";

const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
/** Opens a book in the reader of this kind of screen: at a chapter if one is given, otherwise where it was last read.
    `href` is that chapter (or the first one) in the scrolling reader; phones open it in Pāṭha. The cover rises at once. */
export function OpenBook({ slug, chapter, href, cover, fresh, children, className, title, label }: { slug: string; chapter?: string; href: string; cover?: string | null; fresh?: boolean; children: React.ReactNode; className?: string; title?: string; label?: string }) {
  const router = useRouter();
  const to = () => { const l = chapter || fresh ? null : lastOf(slug); return onPhone() ? `/books/${slug}/read${chapter ? `?c=${chapter}` : fresh ? "?c=start" : ""}` : l?.href && !l.href.endsWith("/read") ? l.href : href; };
  return <Link href={href} prefetch={false} title={title} aria-label={label} className={className} onMouseEnter={() => router.prefetch(to())} onTouchStart={() => router.prefetch(to())}
    onClick={(e) => { if (!plain(e)) return; e.preventDefault(); rememberPlace(); if (fresh) try { localStorage.removeItem(`tj_at_${href}`); } catch {} rise(e.currentTarget, "book", cover); router.push(to()); }}>{children}</Link>;
}
const had = new Set<string>();
/** Fetches the first page in the size in which the reader will show it. */
function firstAhead(f: FirstPage) { if (had.has(f.src)) return; had.add(f.src); const i = new Image(); i.sizes = `${Math.round(Math.min(window.innerWidth - 16, (window.innerHeight - 130) * 0.743))}px`; i.srcset = f.srcSet; i.src = f.src; }
/** A link to a magazine issue: its cover rises at once, and closing the issue comes back here. */
export function OpenIssue({ href, cover, first, soon, children, className, title }: { href: string; cover?: string | null; first?: FirstPage | null; soon?: boolean; children: React.ReactNode; className?: string; title?: string }) {
  const ahead = () => { if (first) firstAhead(first); };
  useEffect(() => { if (!soon || !first || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return; const t = setTimeout(ahead, 1200); return () => clearTimeout(t); }, []); // eslint-disable-line
  return <Link href={href} title={title} className={className} onPointerEnter={ahead} onTouchStart={ahead} onClick={(e) => { if (!plain(e)) return; ahead(); rememberPlace(); rise(e.currentTarget, "issue", cover); }}>{children}</Link>;
}
